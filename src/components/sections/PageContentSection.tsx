import { sanitizeHtml } from "@/lib/sanitize";

interface Props {
  title: string | null;
  content: string | null;
}

export function PageContentSection({ title, content }: Props) {
  return (
    <section className="py-16 md:py-24">
      <div className="container-app">
        {title && <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>}
        {content && (
          <div
            className="prose prose-lg max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        )}
      </div>
    </section>
  );
}
