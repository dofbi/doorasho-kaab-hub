import * as XLSX from "xlsx";
import { subDays, format, startOfDay } from "date-fns";

type Row = Record<string, unknown>;

const HEADER_STYLE_HINT = true; // styling support is limited in community xlsx; we set widths/freeze/autofilter

function sheetFromRows(rows: Row[], headerOrder?: string[]) {
  if (!rows.length) {
    const ws = XLSX.utils.aoa_to_sheet([["No data"]]);
    return ws;
  }
  const headers = headerOrder ?? Object.keys(rows[0]);
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });

  // Auto column widths
  const colWidths = headers.map((h) => {
    const maxLen = Math.max(
      h.length,
      ...rows.map((r) => {
        const v = r[h];
        return v == null ? 0 : String(v).length;
      })
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
  });
  ws["!cols"] = colWidths;

  // Freeze top row
  ws["!freeze"] = { xSplit: 0, ySplit: 1 } as never;
  (ws as any)["!autofilter"] = { ref: ws["!ref"]! };

  return ws;
}

function downloadWorkbook(wb: XLSX.WorkBook, filename: string) {
  XLSX.writeFile(wb, filename, { bookType: "xlsx", compression: true });
}

export function timestampedFilename(prefix: string, ext = "xlsx") {
  const stamp = format(new Date(), "yyyy-MM-dd");
  return `${prefix}-${stamp}.${ext}`;
}

// ---------- Single chart exports ----------

export function exportTrendExcel(
  incidents: { created_at: string }[],
  days = 30,
  filename = timestampedFilename("incident-trend")
) {
  const today = startOfDay(new Date());
  const buckets: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = format(subDays(today, i), "yyyy-MM-dd");
    buckets[d] = 0;
  }
  incidents.forEach((i) => {
    const d = format(new Date(i.created_at), "yyyy-MM-dd");
    if (d in buckets) buckets[d]++;
  });
  const rows = Object.entries(buckets).map(([Date, Count]) => ({ Date, Count }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows, ["Date", "Count"]), "Incident Trend");
  downloadWorkbook(wb, filename);
}

export function exportStatusExcel(
  data: { status: string; count: number }[],
  filename = timestampedFilename("status-distribution")
) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const rows = data.map((d) => ({
    Status: d.status,
    Total: d.count,
    Percentage: `${((d.count / total) * 100).toFixed(1)}%`,
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows, ["Status", "Total", "Percentage"]), "Status Distribution");
  downloadWorkbook(wb, filename);
}

export function exportTypeExcel(
  data: { type: string; count: number }[],
  filename = timestampedFilename("incidents-by-type")
) {
  const rows = data.map((d) => ({ Type: d.type.replace(/_/g, " "), Total: d.count }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows, ["Type", "Total"]), "Incidents by Type");
  downloadWorkbook(wb, filename);
}

export function exportPriorityExcel(
  data: { priority: string; count: number }[],
  filename = timestampedFilename("incidents-by-priority")
) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const rows = data.map((d) => ({
    Priority: d.priority,
    Total: d.count,
    Percentage: `${((d.count / total) * 100).toFixed(1)}%`,
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows, ["Priority", "Total", "Percentage"]), "Incidents by Priority");
  downloadWorkbook(wb, filename);
}

export function exportRegionExcel(
  data: { region: string; count: number }[],
  filename = timestampedFilename("incidents-by-region")
) {
  const rows = data.map((d) => ({ Region: d.region, Total: d.count }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows, ["Region", "Total"]), "Incidents by Region");
  downloadWorkbook(wb, filename);
}

// ---------- Full dashboard export ----------

export interface FullDashboardExportInput {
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
  reportTitle?: string;
}

export function exportFullDashboardExcel(
  input: FullDashboardExportInput,
  filename = timestampedFilename("dashboard-report")
) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary
  const totalIncidents = input.incidents.length;
  const summaryRows: Row[] = [
    { Metric: "Report", Value: input.reportTitle ?? "Incident Dashboard Report" },
    { Metric: "Generated", Value: new Date().toLocaleString() },
    { Metric: "Total Incidents", Value: totalIncidents },
    {
      Metric: "Active Cases",
      Value: input.status
        .filter((s) => !["resolved", "closed"].includes(s.status))
        .reduce((a, s) => a + s.count, 0),
    },
    {
      Metric: "Resolved",
      Value: input.status.find((s) => s.status === "resolved")?.count ?? 0,
    },
    {
      Metric: "Pending (Submitted)",
      Value: input.status.find((s) => s.status === "submitted")?.count ?? 0,
    },
    { Metric: "", Value: "" },
    { Metric: "— Filters used —", Value: "" },
    ...Object.entries(input.filtersSummary).map(([Metric, Value]) => ({
      Metric,
      Value: Value == null || Value === "" ? "—" : String(Value),
    })),
  ];
  XLSX.utils.book_append_sheet(wb, sheetFromRows(summaryRows, ["Metric", "Value"]), "Summary");

  // Sheet 2: Incident Trend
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
  const trendRows = Object.entries(buckets).map(([Date, Count]) => ({ Date, Count }));
  XLSX.utils.book_append_sheet(wb, sheetFromRows(trendRows, ["Date", "Count"]), "Incident Trend");

  // Sheet 3: Status Distribution
  const statusTotal = input.status.reduce((s, d) => s + d.count, 0) || 1;
  const statusRows = input.status.map((d) => ({
    Status: d.status,
    Total: d.count,
    Percentage: `${((d.count / statusTotal) * 100).toFixed(1)}%`,
  }));
  XLSX.utils.book_append_sheet(wb, sheetFromRows(statusRows, ["Status", "Total", "Percentage"]), "Status Distribution");

  // Sheet 4: Incidents by Type
  const typeRows = input.type.map((d) => ({ Type: d.type.replace(/_/g, " "), Total: d.count }));
  XLSX.utils.book_append_sheet(wb, sheetFromRows(typeRows, ["Type", "Total"]), "Incidents by Type");

  // Sheet 5: Incidents by Priority
  const prTotal = input.priority.reduce((s, d) => s + d.count, 0) || 1;
  const priorityRows = input.priority.map((d) => ({
    Priority: d.priority,
    Total: d.count,
    Percentage: `${((d.count / prTotal) * 100).toFixed(1)}%`,
  }));
  XLSX.utils.book_append_sheet(wb, sheetFromRows(priorityRows, ["Priority", "Total", "Percentage"]), "Incidents by Priority");

  // Sheet 6: Incidents by Region
  const regionRows = input.region.map((d) => ({ Region: d.region, Total: d.count }));
  XLSX.utils.book_append_sheet(wb, sheetFromRows(regionRows, ["Region", "Total"]), "Incidents by Region");

  // Sheet 7: All Incidents (filtered raw)
  const incidentRows = input.incidents.map((i) => ({
    "Tracking Code": i.tracking_code,
    Title: i.title,
    Status: i.status,
    Type: i.incident_type.replace(/_/g, " "),
    Priority: i.priority ?? "",
    Region: i.region ?? "",
    Location: i.location,
    "Created At": format(new Date(i.created_at), "yyyy-MM-dd HH:mm"),
  }));
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromRows(incidentRows, ["Tracking Code", "Title", "Status", "Type", "Priority", "Region", "Location", "Created At"]),
    "Incidents"
  );

  downloadWorkbook(wb, filename);
}

void HEADER_STYLE_HINT;
