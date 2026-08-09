import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";
import { Trophy } from "lucide-react";
import { SidebarLayout } from "@/components/SidebarLayout";
import {
  cityImpact,
  impactStats,
  leaderboard,
  weeklyTrend,
} from "@/lib/mock-data";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Impact dashboard — SurplusSetu" },
      {
        name: "description",
        content:
          "See meals rescued, cities served, top NGO and host contributors on SurplusSetu.",
      },
      { property: "og:title", content: "Impact dashboard — SurplusSetu" },
      {
        property: "og:description",
        content: "Live impact numbers, city heatmap and leaderboard.",
      },
    ],
  }),
  component: Impact,
});

function Impact() {
  return (
    <SidebarLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-[color:var(--amber-warm)]">
          Impact · Live
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-5xl">
          Together, we're closing the loop on food waste.
        </h1>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            { label: "Meals saved", value: impactStats.mealsSaved.toLocaleString() },
            { label: "Kg from landfill", value: impactStats.kgDiverted.toLocaleString() },
            { label: "CO₂e avoided (kg)", value: "128,410" },
            { label: "Cities live", value: String(impactStats.activeCities) },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border/70 bg-card p-5"
            >
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {s.label}
              </div>
              <div className="mt-2 font-display text-3xl font-semibold text-primary">
                {s.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <ChartCard title="Weekly trend" subtitle="Meals rescued per day">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={weeklyTrend} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--forest)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--forest)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="meals"
                  stroke="var(--forest)"
                  strokeWidth={2}
                  fill="url(#g1)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="City-wise meals" subtitle="Top contributors">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={cityImpact} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="city" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Bar dataKey="meals" fill="var(--amber-warm)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl border border-border/70 bg-card p-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[color:var(--amber-warm)]" />
              <h3 className="font-display text-lg font-semibold">Leaderboard</h3>
            </div>
            <div className="mt-4 space-y-2">
              {leaderboard.map((row, i) => (
                <div
                  key={row.name}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{row.name}</div>
                    <div className="text-xs text-muted-foreground">{row.type}</div>
                  </div>
                  <div className="text-sm font-semibold text-primary">
                    {row.meals.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <CityHeatmap />
        </div>
      </div>
    </SidebarLayout>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6">
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function CityHeatmap() {
  const max = Math.max(...cityImpact.map((c) => c.meals));
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6">
      <h3 className="font-display text-lg font-semibold">City heatmap</h3>
      <p className="text-xs text-muted-foreground">Donation density by city</p>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {cityImpact.map((c) => {
          const intensity = c.meals / max;
          return (
            <div
              key={c.city}
              className="aspect-square rounded-2xl p-3 text-white"
              style={{
                background: `linear-gradient(135deg, oklch(0.33 0.07 155 / ${0.35 + intensity * 0.6}), oklch(0.55 0.09 155 / ${0.25 + intensity * 0.5}))`,
              }}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
                {c.city}
              </div>
              <div className="mt-1 font-display text-lg font-semibold">
                {(c.meals / 1000).toFixed(1)}k
              </div>
              <div className="text-[10px] opacity-80">meals</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
