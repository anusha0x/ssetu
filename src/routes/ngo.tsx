import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { MapPin, Users, Check, X, Star, TrendingUp, Utensils } from "lucide-react";
import { SidebarLayout } from "@/components/SidebarLayout";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { auth, db } from "../lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc, arrayUnion } from "firebase/firestore";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";

export const Route = createFileRoute("/ngo")({
  head: () => ({
    meta: [
      { title: "NGO dashboard — SurplusSetu" },
      {
        name: "description",
        content:
          "Incoming surplus food requests, ranked by urgency. Accept or decline in one tap.",
      },
      { property: "og:title", content: "NGO dashboard — SurplusSetu" },
      { property: "og:description", content: "Live incoming pickup requests for your NGO." },
    ],
  }),
  component: NgoDash,
});

function NgoDash() {
  const navigate = useNavigate();
  const [listings, setListings] = useState<any[]>([]);
  const [capacity, setCapacity] = useState(240);
  const [taken, setTaken] = useState(0);
  const [ngoName, setNgoName] = useState("Loading...");

  useEffect(() => {
    if (!auth || !db) return;
    
    let unsubscribeSnapshot: () => void;

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        navigate({ to: "/" });
        return;
      }

      // Fetch official NGO details from Firestore
      try {
        const docSnap = await getDoc(doc(db, "users", u.uid));
        if (docSnap.exists()) {
          setNgoName(docSnap.data().displayName || u.displayName || "Your NGO");
        }
      } catch (err) {
        setNgoName(u.displayName || "Your NGO");
      }

      // Listen for open posts and posts matched/accepted by this NGO
      const q = query(
        collection(db, "posts"), 
        where("status", "in", ["open", "matched", "accepted"])
      );
      
      unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        const livePosts = snapshot.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter((post: any) => {
            if (post.status === "open") {
              const declinedBy = post.declinedBy || [];
              if (declinedBy.includes(u.uid)) return false;
              return true;
            }
            return post.status === "matched" || post.matchedNgoId === u.uid;
          });
        setListings(livePosts);
      });
    });

    return () => {
      unsubAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [navigate]);

  const openAndMatched = [...listings].filter(l => l.status !== "accepted").sort((a, b) => a.expiresInMin - b.expiresInMin);
  const acceptedListings = [...listings].filter(l => l.status === "accepted");

  async function accept(id: string) {
    if (!db) return;
    try {
      await updateDoc(doc(db, "posts", id), { 
        status: "accepted", 
        matchedNgoId: auth?.currentUser?.uid 
      });
      const l = listings.find((x) => x.id === id);
      if (l) setTaken((t) => t + l.quantityMeals);
    } catch (error) {
      console.error("Failed to accept", error);
    }
  }

  async function decline(id: string) {
    if (!db) return;
    try {
      await updateDoc(doc(db, "posts", id), { 
        status: "open", 
        matchedNgoId: null,
        declinedBy: arrayUnion(auth?.currentUser?.uid)
      });
      // In a real app, cloud function would re-run to find next NGO
    } catch (error) {
      console.error("Failed to decline", error);
    }
  }

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[color:var(--amber-warm)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--fresh)]/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--fresh)]" />
              </span>
              Live · {ngoName}
            </div>
            <h1 className="mt-1 truncate font-display text-3xl font-semibold sm:text-4xl">
              Incoming requests
            </h1>
          </div>
          <div className="shrink-0 rounded-2xl border border-border bg-card p-3 text-right">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Today's capacity
            </div>
            <div className="mt-1 font-display text-2xl font-semibold">
              {taken}
              <span className="text-muted-foreground">/{capacity}</span>
            </div>
            <input
              type="range"
              min={taken}
              max={600}
              value={capacity}
              onChange={(e) => setCapacity(+e.target.value)}
              className="mt-1 w-40 accent-[color:var(--forest)]"
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard icon={Utensils} label="Pending pickups" value={acceptedListings.length.toString()} />
          <StatCard icon={TrendingUp} label="Meals this week" value={taken.toString()} />
          <StatCard icon={Users} label="Volunteers active" value="0" />
          <StatCard icon={Star} label="Your rating" value="New" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Feed
            </h2>
            <div className="space-y-3">
              <AnimatePresence>
                {openAndMatched.map((l) => (
                  <motion.article
                    key={l.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-[color:var(--amber-warm)]/30 bg-[color:var(--amber-soft)]/10 p-4 sm:flex sm:flex-wrap sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[color:var(--amber-soft)] text-3xl">
                        {l.photo}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold">
                            {l.hostName}
                          </span>
                          <UrgencyBadge minutes={l.expiresInMin} />
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {l.foodType} · {l.quantityMeals} meals
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {l.location} · {l.distanceKm} km
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={() => decline(l.id)}
                        className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:bg-secondary"
                        aria-label="Decline"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => accept(l.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-95"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>

              {openAndMatched.length === 0 && (
                <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
                  <div className="text-4xl">🌿</div>
                  <div className="mt-3 font-display text-lg font-semibold">
                    All caught up
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No pending requests right now — enjoy the break. We'll ping you the
                    moment surplus is posted nearby.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Recent pickups
            </h2>
            <div className="space-y-3">
              {acceptedListings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-card p-6 text-center text-sm text-muted-foreground">
                  No recent pickups yet.
                </div>
              ) : (
                acceptedListings.map((l) => (
                  <div key={l.id} className="rounded-2xl border border-[color:var(--fresh)]/30 bg-[color:var(--fresh)]/10 p-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[color:var(--fresh)]/20 text-lg">
                        {l.photo}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{l.hostName}</div>
                        <div className="text-xs text-muted-foreground">Driver dispatched</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-2 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}
