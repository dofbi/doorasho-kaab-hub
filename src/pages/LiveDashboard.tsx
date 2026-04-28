import { useEffect, useMemo, useState, Suspense, lazy } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Users, Vote, TrendingUp, MapPin, Loader2, Download } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/admin/dashboard/AnimatedCounter";
import { supabase } from "@/integrations/supabase/client";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { calcTurnout, turnoutChipClass, turnoutTextClass } from "@/lib/turnoutColor";

const PollingStationMap = lazy(() =>
  import("@/components/voter-guide/PollingStationMap").then((m) => ({
    default: m.PollingStationMap,
  }))
);

interface DashboardStation {
  id: string;
  name: string;
  address: string;
  region: string | null;
  federal_state: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  phone: string | null;
  capacity: string | null;
  registered: number | null;
  voted: number | null;
}

interface ActivityEntry {
  id: string;
  stationId: string;
  stationName: string;
  oldVoted: number;
  newVoted: number;
  at: number;
}

const QUERY_KEY = ["live-dashboard-stations"] as const;

function relativeTime(ms: number) {
  const sec = Math.floor((Date.now() - ms) / 1000);
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

export default function LiveDashboard() {
  useDocumentMeta({
    title: "Live Election Dashboard",
    description:
      "Real-time turnout, registered voters, and votes cast across all polling stations.",
  });

  const queryClient = useQueryClient();
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [, forceTick] = useState(0);

  // Re-render every 15s so "Last updated" stays fresh
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);

  const { data: stations, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polling_stations")
        .select(
          "id, name, address, region, federal_state, city, latitude, longitude, hours, phone, capacity, registered, voted"
        )
        .eq("is_active", true)
        .order("name", { ascending: true });
      if (error) throw error;
      return data as DashboardStation[];
    },
  });

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("polling-stations-realtime-dashboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "polling_stations" },
        (payload) => {
          setLastUpdated(Date.now());

          queryClient.setQueryData<DashboardStation[]>(QUERY_KEY, (prev = []) => {
            const list = prev ?? [];
            if (payload.eventType === "DELETE") {
              const oldId = (payload.old as { id?: string } | null)?.id;
              if (!oldId) return list;
              return list.filter((s) => s.id !== oldId);
            }
            const next = payload.new as Record<string, unknown> & {
              id: string;
              is_active?: boolean | null;
            };
            if (!next?.id) return list;
            const filtered = list.filter((s) => s.id !== next.id);
            if (next.is_active === false) return filtered;
            const projected: DashboardStation = {
              id: next.id as string,
              name: (next.name as string) ?? "",
              address: (next.address as string) ?? "",
              region: (next.region as string | null) ?? null,
              federal_state: (next.federal_state as string | null) ?? null,
              city: (next.city as string | null) ?? null,
              latitude: (next.latitude as number | null) ?? null,
              longitude: (next.longitude as number | null) ?? null,
              hours: (next.hours as string | null) ?? null,
              phone: (next.phone as string | null) ?? null,
              capacity: (next.capacity as string | null) ?? null,
              registered: (next.registered as number | null) ?? null,
              voted: (next.voted as number | null) ?? null,
            };
            return [...filtered, projected].sort((a, b) =>
              a.name.localeCompare(b.name)
            );
          });

          if (payload.eventType === "UPDATE") {
            const oldRow = payload.old as Partial<DashboardStation> | null;
            const newRow = payload.new as Partial<DashboardStation> | null;
            if (newRow?.id && (oldRow?.voted ?? 0) !== (newRow?.voted ?? 0)) {
              setActivity((prev) =>
                [
                  {
                    id: `${newRow.id}-${Date.now()}`,
                    stationId: newRow.id as string,
                    stationName: (newRow.name as string) ?? "Polling station",
                    oldVoted: (oldRow?.voted as number) ?? 0,
                    newVoted: (newRow?.voted as number) ?? 0,
                    at: Date.now(),
                  },
                  ...prev,
                ].slice(0, 10)
              );
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const stats = useMemo(() => {
    const list = stations ?? [];
    const totalRegistered = list.reduce((a, s) => a + (s.registered ?? 0), 0);
    const totalVotes = list.reduce((a, s) => a + (s.voted ?? 0), 0);
    const overallTurnout =
      totalRegistered > 0 ? Math.round((totalVotes / totalRegistered) * 100) : 0;
    return {
      totalStations: list.length,
      totalRegistered,
      totalVotes,
      overallTurnout,
    };
  }, [stations]);

  const topStations = useMemo(() => {
    const list = stations ?? [];
    return list
      .map((s) => ({ ...s, turnout: calcTurnout(s.registered, s.voted) }))
      .filter((s) => s.turnout !== null)
      .sort((a, b) => (b.turnout ?? 0) - (a.turnout ?? 0))
      .slice(0, 10);
  }, [stations]);

  const handleExportCSV = () => {
    const list = stations ?? [];
    const headers = [
      "Name",
      "Address",
      "Region",
      "Federal State",
      "City",
      "Latitude",
      "Longitude",
      "Registered",
      "Voted",
      "Turnout (%)",
      "Last Update",
    ];
    const escape = (val: unknown) => {
      const s = val === null || val === undefined ? "" : String(val);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lastUpdateIso = new Date(lastUpdated).toISOString();
    const rows = list.map((s) => {
      const turnout = calcTurnout(s.registered, s.voted);
      return [
        s.name,
        s.address,
        s.region ?? "",
        s.federal_state ?? "",
        s.city ?? "",
        s.latitude ?? "",
        s.longitude ?? "",
        s.registered ?? 0,
        s.voted ?? 0,
        turnout ?? "",
        lastUpdateIso,
      ]
        .map(escape)
        .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `live-stations-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <section className="container-app py-8 lg:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Activity className="h-6 w-6" />
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
                Live Election Dashboard
              </h1>
            </div>
            <p className="text-muted-foreground">
              Real-time turnout across all active polling stations.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 text-xs font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                LIVE
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleExportCSV}
                disabled={!stations || stations.length === 0}
              >
                <Download className="h-4 w-4 mr-1.5" />
                Export CSV
              </Button>
            </div>
            <span className="text-xs text-muted-foreground">
              Last updated {relativeTime(lastUpdated)}
            </span>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Total Stations
              </span>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold text-foreground">
              <AnimatedCounter value={stats.totalStations} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Registered
              </span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-bold text-primary">
              <AnimatedCounter value={stats.totalRegistered} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Votes Cast
              </span>
              <Vote className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600">
              <AnimatedCounter value={stats.totalVotes} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Overall Turnout
              </span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div
              className={`text-3xl font-bold ${turnoutTextClass(
                stats.totalRegistered > 0 ? stats.overallTurnout : null
              )}`}
            >
              {stats.totalRegistered > 0 ? `${stats.overallTurnout}%` : "—"}
            </div>
          </Card>
        </div>

        {/* Map + activity feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2 p-2 overflow-hidden">
            <div style={{ height: 520 }} className="w-full">
              {isLoading ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  Loading live map…
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  }
                >
                  <PollingStationMap
                    stations={(stations ?? []) as DashboardStation[]}
                    defaultZoom={6}
                  />
                </Suspense>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Live Activity
            </h2>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Waiting for live updates… moderator changes appear here in real time.
              </p>
            ) : (
              <ul className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {activity.map((a) => (
                  <li
                    key={a.id}
                    className="text-sm border-l-2 border-primary/40 pl-3 py-1"
                  >
                    <p className="font-medium text-foreground line-clamp-1">
                      {a.stationName}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Voted {a.oldVoted.toLocaleString()} →{" "}
                      <span className="text-green-600 font-semibold">
                        {a.newVoted.toLocaleString()}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                      {relativeTime(a.at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Top stations */}
        <Card className="p-5">
          <h2 className="text-base font-semibold text-foreground mb-4">
            Top stations by turnout
          </h2>
          {topStations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No turnout data available yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b border-border">
                    <th className="py-2 pr-4">#</th>
                    <th className="py-2 pr-4">Station</th>
                    <th className="py-2 pr-4 hidden md:table-cell">Region</th>
                    <th className="py-2 pr-4 text-right">Registered</th>
                    <th className="py-2 pr-4 text-right">Voted</th>
                    <th className="py-2 text-right">Turnout</th>
                  </tr>
                </thead>
                <tbody>
                  {topStations.map((s, i) => (
                    <tr
                      key={s.id}
                      className="border-b border-border/50 last:border-0"
                    >
                      <td className="py-2 pr-4 text-muted-foreground">{i + 1}</td>
                      <td className="py-2 pr-4 font-medium text-foreground">
                        {s.name}
                      </td>
                      <td className="py-2 pr-4 text-muted-foreground hidden md:table-cell">
                        {s.region ?? s.federal_state ?? "—"}
                      </td>
                      <td className="py-2 pr-4 text-right tabular-nums">
                        {(s.registered ?? 0).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4 text-right tabular-nums">
                        {(s.voted ?? 0).toLocaleString()}
                      </td>
                      <td className="py-2 text-right">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${turnoutChipClass(
                            s.turnout
                          )}`}
                        >
                          {s.turnout}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </Layout>
  );
}
