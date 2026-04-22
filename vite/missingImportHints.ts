import fs from "fs";
import path from "path";
import type { Plugin } from "vite";

const SOURCE_FILE_PATTERN = /\.(m?[jt]sx?)$/;
const SKIPPED_SOURCES = ["virtual:", "data:", "http://", "https://", "node:", "\0"];

const KNOWN_PACKAGE_REPLACEMENTS: Record<string, string> = {
  "@radix-ui/react-visually-hidden": "Use the existing UI primitives with Tailwind's `sr-only` class on the accessible label/title instead of adding this package.",
};

const KNOWN_INTERNAL_REPLACEMENTS: Record<string, string> = {
  "@/components/ui/use-toast": "Use `@/hooks/use-toast` in this project.",
};

function isSourceFile(id: string) {
  return SOURCE_FILE_PATTERN.test(id) && !id.includes("/node_modules/");
}

function shouldSkipSource(source: string) {
  return SKIPPED_SOURCES.some((prefix) => source.startsWith(prefix));
}

function extractImportSources(code: string) {
  const sources = new Set<string>();
  const pattern = /\b(?:import|export)\s+(?:type\s+)?(?:[^"'`]*?\s+from\s+)?["'`]([^"'`]+)["'`]|import\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code)) !== null) {
    const source = match[1] ?? match[2];
    if (source) sources.add(source);
  }

  return [...sources];
}

function readInstalledPackages(root: string) {
  const pkgJsonPath = path.join(root, "package.json");
  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));

  return new Set<string>([
    ...Object.keys(pkgJson.dependencies ?? {}),
    ...Object.keys(pkgJson.devDependencies ?? {}),
  ]);
}

function toProjectImport(root: string, filePath: string) {
  const relativeToSrc = path.relative(path.join(root, "src"), filePath).replace(/\\/g, "/");
  const withoutExtension = relativeToSrc.replace(/\.(m?[jt]sx?)$/, "");
  return `@/${withoutExtension}`;
}

function findCandidateFiles(root: string, source: string) {
  const targetBaseName = path.basename(source).replace(/\.(m?[jt]sx?)$/, "");
  const srcRoot = path.join(root, "src");
  const candidates: string[] = [];

  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
        if (candidates.length >= 3) return;
        continue;
      }

      if (!SOURCE_FILE_PATTERN.test(entry.name)) continue;

      const entryBaseName = entry.name.replace(/\.(m?[jt]sx?)$/, "");
      if (entryBaseName === targetBaseName) {
        candidates.push(toProjectImport(root, fullPath));
        if (candidates.length >= 3) return;
      }
    }
  }

  if (fs.existsSync(srcRoot)) walk(srcRoot);

  return candidates;
}

function buildSuggestion(source: string, root: string, installedPackages: Set<string>) {
  if (KNOWN_INTERNAL_REPLACEMENTS[source]) {
    return KNOWN_INTERNAL_REPLACEMENTS[source];
  }

  if (KNOWN_PACKAGE_REPLACEMENTS[source]) {
    return KNOWN_PACKAGE_REPLACEMENTS[source];
  }

  const isProjectImport = source.startsWith("@/") || source.startsWith(".") || source.startsWith("/");
  if (isProjectImport) {
    const candidates = findCandidateFiles(root, source);

    if (candidates.length > 0) {
      return `Did you mean ${candidates.map((candidate) => `\`${candidate}\``).join(", ")}?`;
    }

    return "Check the path alias, file name casing, and whether the file exports the symbol you expect.";
  }

  if (!installedPackages.has(source)) {
    return `This package is not in package.json. Install it with \`npm i ${source}\`, or replace the import with an existing project component if one already covers the same job.`;
  }

  return "The package name exists in package.json, so verify the imported entry point/export path is valid for that library version.";
}

function formatMissingImportMessage(source: string, importer: string, root: string, installedPackages: Set<string>) {
  const relativeImporter = path.relative(root, importer).replace(/\\/g, "/");
  const suggestion = buildSuggestion(source, root, installedPackages);

  return [
    `Missing import: \`${source}\` could not be resolved from \`${relativeImporter}\`.`,
    suggestion,
  ].join("\n");
}

export function missingImportHints(): Plugin {
  let root = process.cwd();
  let installedPackages = new Set<string>();

  return {
    name: "missing-import-hints",
    enforce: "pre",
    configResolved(config) {
      root = config.root;
      installedPackages = readInstalledPackages(root);
    },
    async transform(code, id) {
      if (!isSourceFile(id)) return null;

      const importSources = extractImportSources(code);

      for (const source of importSources) {
        if (shouldSkipSource(source)) continue;

        const resolution = await this.resolve(source, id, { skipSelf: true });
        if (resolution) continue;

        this.error(formatMissingImportMessage(source, id, root, installedPackages));
      }

      return null;
    },
  };
}