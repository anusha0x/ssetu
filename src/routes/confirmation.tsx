import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, ChevronLeft, MapPin, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";
import { SidebarLayout } from "@/components/SidebarLayout";
import { ngos } from "@/lib/mock-data";

export const Route = createFileRoute("/confirmation")({
  head: () => ({
    meta: [
      { title: "Matched NGOs — SurplusSetu" },
      { name: "description", content: "See NGOs nearby ranked by distance and urgency." },
      { property: "og:title", content: "Matched NGOs — SurplusSetu" },
      { property: "og:description", content: "Verified NGOs matched to your surplus." },
    ],
  }),
  component: Confirmation,
});

function Confirmation() {
  const navigate = useNavigate();
  const [acceptedId, setAcceptedId] = useState<string | null>(null);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          to="/post"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> Edit listing
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-3xl border border-[color:var(--fresh)]/25 bg-[color:var(--fresh)]/8 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--fresh)]" />
            <div>
              <div className="font-semibold">Listing posted — pings sent to 3 NGOs</div>
              <div className="mt-1 text-sm text-muted-foreground">
                180 meals · Bandra West · 42 min to spoilage. First accept wins.
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mt-8">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Matched NGOs nearby
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ranked by distance, capacity and past reliability.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          {ngos.map((n, i) => {
            const accepted = acceptedId === n.id;
            const otherAccepted = acceptedId && acceptedId !== n.id;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border p-4 transition sm:flex sm:flex-wrap sm:justify-between ${
                  accepted
                    ? "border-primary bg-primary/5"
                    : otherAccepted
                      ? "border-border/60 bg-card opacity-50"
                      : "border-border/70 bg-card"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[color:var(--amber-soft)] text-2xl">
                    {n.logo}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      {n.name}
                      {n.verified && (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[color:var(--fresh)]" />
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {n.distanceKm} km
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-[color:var(--amber-warm)] text-[color:var(--amber-warm)]" />
                        {n.rating} · {n.pickupsCompleted} pickups
                      </span>
                      <span>Reg {n.regNo}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground sm:inline">
                    {n.capacityMeals} capacity
                  </span>
                  {accepted ? (
                    <button
                      onClick={() => navigate({ to: "/track", search: { postId: 'demo' } })}
                      className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                    >
                      Track pickup →
                    </button>
                  ) : otherAccepted ? (
                    <span className="text-xs text-muted-foreground">Passed</span>
                  ) : (
                    <button
                      onClick={() => setAcceptedId(n.id)}
                      className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                    >
                      Waiting…
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {!acceptedId && (
          <button
            onClick={() => setAcceptedId(ngos[0].id)}
            className="mt-6 w-full rounded-2xl border border-dashed border-border py-3 text-xs text-muted-foreground hover:bg-secondary"
          >
            Simulate: NGO accepts →
          </button>
        )}
      </div>
    </SidebarLayout>
  );
}
