import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MapPin, Phone, MessageCircle, ShieldCheck } from "lucide-react";
import { useEffect, useState, lazy, Suspense } from "react";
import { SidebarLayout } from "@/components/SidebarLayout";
import { db, auth } from "../lib/firebase";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const MapCanvas = lazy(() => import("@/components/MapCanvas"));

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Live pickup — SurplusSetu" },
      { name: "description", content: "Track your surplus food pickup live." },
      { property: "og:title", content: "Live pickup — SurplusSetu" },
      { property: "og:description", content: "Real-time ETA and contact for your pickup." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => {
    return {
      postId: search.postId as string | undefined,
    };
  },
  component: Track,
});

function Track() {
  const navigate = useNavigate();
  const { postId } = useSearch({ from: "/track" });
  const [eta, setEta] = useState(18);
  const [post, setPost] = useState<any>(null);
  const [ngo, setNgo] = useState<any>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) navigate({ to: "/" });
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    if (!postId || !db) return;

    const unsubscribe = onSnapshot(doc(db, "posts", postId), async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPost(data);

        // If matched or accepted, fetch NGO details
        if ((data.status === "matched" || data.status === "accepted") && data.matchedNgoId) {
          const ngoSnap = await getDoc(doc(db, "users", data.matchedNgoId));
          if (ngoSnap.exists()) {
            setNgo(ngoSnap.data());
          }
        }
      }
    });

    return () => unsubscribe();
  }, [postId]);

  useEffect(() => {
    if (post?.status === "accepted") {
      const t = setInterval(() => setEta((v) => (v > 1 ? v - 1 : v)), 3000);
      return () => clearInterval(t);
    }
  }, [post?.status]);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          to="/confirmation"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>

        <div className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
            <Suspense fallback={
              <div className="relative h-72 overflow-hidden sm:h-96 flex items-center justify-center bg-muted/20">
                <span className="text-sm text-muted-foreground animate-pulse">Loading map...</span>
              </div>
            }>
              {typeof window !== 'undefined' && <MapCanvas post={post} ngo={ngo} />}
            </Suspense>
            <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
              <Metric label="ETA" value={`${eta} min`} />
              <Metric label="Distance" value="1.2 km" />
              <Metric label="Status" value="En route" accent />
            </div>
          </div>

          <div className="space-y-4">
            {ngo ? (
              <>
                <div className="rounded-3xl border border-border/70 bg-card p-5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-2xl text-primary-foreground">
                      🍲
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-semibold">
                        {ngo.name || "Verified NGO"}
                        <ShieldCheck className="h-3.5 w-3.5 text-[color:var(--fresh)]" />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Contact: {ngo.phone}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a
                    href="tel:+911234567890"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <button className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-3 py-2.5 text-xs font-semibold hover:bg-secondary">
                    <MessageCircle className="h-3.5 w-3.5" /> Chat
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-3xl border border-border/70 bg-card p-5 text-center text-sm text-muted-foreground">
                Finding the nearest verified NGO...
              </div>
            )}

            <div className="rounded-3xl border border-border/70 bg-card p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pickup progress
              </div>
              <ol className="mt-3 space-y-3 text-sm">
                <Stage label="Posted" done time="Now" />
                <Stage label="Matched with NGO" done={post?.status === "matched" || post?.status === "accepted"} active={post?.status === "open"} time={post?.status === "open" ? "searching..." : "done"} />
                <Stage label="NGO Accepted" done={post?.status === "accepted"} active={post?.status === "matched"} time={post?.status === "matched" ? "waiting..." : "done"} />
                <Stage label="Driver dispatched" done={false} active={post?.status === "accepted"} time={post?.status === "accepted" ? "soon" : "-"} />
                <Stage label="Picked up" time="pending" />
              </ol>
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="p-4">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div
        className={`mt-1 font-display text-xl font-semibold ${
          accent ? "text-[color:var(--fresh)]" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function Stage({ label, time, done, active }: { label: string; time: string; done?: boolean; active?: boolean }) {
  return (
    <li className="flex items-center gap-3">
      <span
        className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
          done
            ? "bg-[color:var(--fresh)] text-white"
            : active
              ? "bg-[color:var(--amber-warm)] text-[color:var(--forest)]"
              : "bg-secondary text-muted-foreground"
        }`}
      >
        {done ? "✓" : "•"}
      </span>
      <div className="flex flex-1 items-center justify-between">
        <span className={active ? "font-semibold" : ""}>{label}</span>
        <span className="text-xs text-muted-foreground">{time}</span>
      </div>
    </li>
  );
}


