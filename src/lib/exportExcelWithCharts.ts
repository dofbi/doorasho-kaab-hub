import ExcelJS from "exceljs";
import { toPng } from "html-to-image";
import { subDays, format, startOfDay } from "date-fns";

type Row = (string | number)[];

interface ChartCapture {
  id: string;
  title: string;
}

export interface FullDashboardWithChartsInput {
  incidents: {
    id: string;
    tracking_code: string;
    title: string;
    status: string;
    incident_type: string;
    priority: string | null;
    region: string | null;
    location: string;
    created_at: string;
  }[];
  trendDays?: number;
  status: { status: string; count: number }[];
  type: { type: string; count: number }[];
  priority: { priority: string; count: number }[];
  region: { region: string; count: number }[];
  filtersSummary: Record<string, string | number | null | undefined>;
  reportTitle: string;
  logoUrl?: string | null;
  charts?: ChartCapture[]; // dom element ids to capture for "Chart View" sheet
}

function styleHeader(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1F2937" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FF111827" } },
    };
  });
  row.height = 22;
}

function autoSizeColumns(ws: ExcelJS.Worksheet) {
  ws.columns.forEach((col) => {
    let max = 10;
    col.eachCell?.({ includeEmpty: false }, (cell) => {
      const v = cell.value == null ? "" : String(cell.value);
      if (v.length > max) max = v.length;
    });
    col.width = Math.min(Math.max(max + 2, 12), 42);
  });
}

function addTableSheet(
  wb: ExcelJS.Workbook,
  name: string,
  headers: string[],
  rows: Row[]
) {
  const ws = wb.addWorksheet(name, {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true },
  });
  ws.addRow(headers);
  styleHeader(ws.getRow(1));
  rows.forEach((r) => ws.addRow(r));

  if (rows.length) {
    ws.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: headers.length },
    };
  }
  autoSizeColumns(ws);
  return ws;
}

async function fetchAsBuffer(url: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

async function captureChart(id: string): Promise<string | null> {
  const el = document.getElementById(id);
  if (!el) return null;
  try {
    return await toPng(el, {
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      cacheBust: true,
    });
  } catch (e) {
    console.error("Chart capture failed", id, e);
    return null;
  }
}

function dataUrlToBase64(dataUrl: string): string {
  const idx = dataUrl.indexOf(",");
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

export async function exportFullDashboardExcelWithCharts(
  input: FullDashboardWithChartsInput,
  filename?: string
) {
  const stamp = format(new Date(), "yyyy-MM-dd");
  const finalName = filename ?? `dashboard-report-${stamp}.xlsx`;

  const wb = new ExcelJS.Workbook();
  wb.creator = input.reportTitle;
  wb.created = new Date();

  // ---------- Sheet 1: Summary ----------
  const summary = wb.addWorksheet("Summary", {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true },
  });

  // Optional logo
  if (input.logoUrl) {
    const buf = await fetchAsBuffer(input.logoUrl);
    if (buf) {
      const ext = input.logoUrl.toLowerCase().endsWith(".jpg") || input.logoUrl.toLowerCase().endsWith(".jpeg")
        ? "jpeg"
        : "png";
      const imgId = wb.addImage({ buffer: buf as ExcelJS.Buffer, extension: ext });
      summary.addImage(imgId, {
        tl: { col: 0, row: 0 },
        ext: { width: 140, height: 50 },
      });
      // leave space for logo
      summary.getRow(1).height = 40;
      summary.getRow(2).height = 18;
    }
  }

  summary.mergeCells("C1:E1");
  summary.getCell("C1").value = input.reportTitle;
  summary.getCell("C1").font = { bold: true, size: 16 };
  summary.getCell("C2").value = `Generated: ${new Date().toLocaleString()}`;
  summary.getCell("C2").font = { italic: true, color: { argb: "FF6B7280" } };

  const startRow = 4;
  summary.getCell(`A${startRow}`).value = "Metric";
  summary.getCell(`B${startRow}`).value = "Value";
  styleHeader(summary.getRow(startRow));

  const totalIncidents = input.incidents.length;
  const activeCases = input.status
    .filter((s) => !["resolved", "closed"].includes(s.status))
    .reduce((a, s) => a + s.count, 0);
  const resolved = input.status.find((s) => s.status === "resolved")?.count ?? 0;
  const pending = input.status.find((s) => s.status === "submitted")?.count ?? 0;

  const summaryRows: Row[] = [
    ["Total Incidents", totalIncidents],
    ["Active Cases", activeCases],
    ["Resolved", resolved],
    ["Pending (Submitted)", pending],
    ["", ""],
    ["— Filters used —", ""],
    ...Object.entries(input.filtersSummary).map(
      ([k, v]) => [k, v == null || v === "" ? "—" : String(v)] as Row
    ),
  ];
  summaryRows.forEach((r) => summary.addRow(r));
  summary.getColumn(1).width = 28;
  summary.getColumn(2).width = 30;

  // ---------- Sheet 2: Incident Trend ----------
  const days = input.trendDays ?? 30;
  const today = startOfDay(new Date());
  const buckets: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    buckets[format(subDays(today, i), "yyyy-MM-dd")] = 0;
  }
  input.incidents.forEach((i) => {
    const d = format(new Date(i.created_at), "yyyy-MM-dd");
    if (d in buckets) buckets[d]++;
  });
  addTableSheet(
    wb,
    "Incident Trend",
    ["Date", "Count"],
    Object.entries(buckets).map(([d, c]) => [d, c])
  );

  // ---------- Sheet 3: Status Distribution ----------
  const statusTotal = input.status.reduce((s, d) => s + d.count, 0) || 1;
  addTableSheet(
    wb,
    "Status Distribution",
    ["Status", "Total", "Percentage"],
    input.status.map((d) => [
      d.status,
      d.count,
      `${((d.count / statusTotal) * 100).toFixed(1)}%`,
    ])
  );

  // ---------- Sheet 4: Incidents by Type ----------
  addTableSheet(
    wb,
    "Incidents by Type",
    ["Type", "Total"],
    input.type.map((d) => [d.type.replace(/_/g, " "), d.count])
  );

  // ---------- Sheet 5: Incidents by Priority ----------
  const prTotal = input.priority.reduce((s, d) => s + d.count, 0) || 1;
  addTableSheet(
    wb,
    "Incidents by Priority",
    ["Priority", "Total", "Percentage"],
    input.priority.map((d) => [
      d.priority,
      d.count,
      `${((d.count / prTotal) * 100).toFixed(1)}%`,
    ])
  );

  // Region table (bonus)
  if (input.region.length) {
    addTableSheet(
      wb,
      "Incidents by Region",
      ["Region", "Total"],
      input.region.map((d) => [d.region, d.count])
    );
  }

  // Raw incidents
  addTableSheet(
    wb,
    "Incidents",
    ["Tracking Code", "Title", "Status", "Type", "Priority", "Region", "Location", "Created At"],
    input.incidents.map((i) => [
      i.tracking_code,
      i.title,
      i.status,
      i.incident_type.replace(/_/g, " "),
      i.priority ?? "",
      i.region ?? "",
      i.location,
      format(new Date(i.created_at), "yyyy-MM-dd HH:mm"),
    ])
  );

  // ---------- Sheet 6: Chart View (embedded images) ----------
  if (input.charts && input.charts.length) {
    const chartSheet = wb.addWorksheet("Chart View", {
      pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true },
    });
    chartSheet.getCell("A1").value = `${input.reportTitle} — Chart View`;
    chartSheet.getCell("A1").font = { bold: true, size: 14 };
    chartSheet.getCell("A2").value = `Generated: ${new Date().toLocaleString()}`;
    chartSheet.getCell("A2").font = { italic: true, color: { argb: "FF6B7280" } };

    let currentRow = 4;
    for (const chart of input.charts) {
      chartSheet.getCell(`A${currentRow}`).value = chart.title;
      chartSheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
      currentRow += 1;

      const dataUrl = await captureChart(chart.id);
      if (dataUrl) {
        const base64 = dataUrlToBase64(dataUrl);
        const imgId = wb.addImage({ base64, extension: "png" });
        chartSheet.addImage(imgId, {
          tl: { col: 0, row: currentRow - 1 },
          ext: { width: 720, height: 360 },
        });
        // reserve ~18 rows of vertical space for the image + spacing
        currentRow += 20;
      } else {
        chartSheet.getCell(`A${currentRow}`).value = "(chart unavailable)";
        currentRow += 2;
      }
    }
    chartSheet.getColumn(1).width = 40;
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = finalName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
