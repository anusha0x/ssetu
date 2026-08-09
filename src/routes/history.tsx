import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, getDocs, orderBy, getDoc, doc } from "firebase/firestore";
import { SidebarLayout } from "@/components/SidebarLayout";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { History as HistoryIcon, MapPin, CheckCircle, Package } from "lucide-react";

export const Route = createFileRoute("/history")({
  component: HistoryPage,
});

function HistoryPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        navigate({ to: "/" });
        return;
      }
      
      try {
        let currentRole = "user";
        if (db) {
          const docSnap = await getDoc(doc(db, "users", u.uid));
          if (docSnap.exists()) {
            currentRole = docSnap.data().role;
            setRole(currentRole);
          }
        }

        // Fetch posts based on role
        if (db) {
          const q = query(
            collection(db, "posts"),
            where(currentRole === "ngo" ? "matchedNgoId" : "hostId", "==", u.uid)
          );
          
          const snapshot = await getDocs(q);
          const fetchedPosts = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          // Sort client-side to avoid needing a composite index in Firestore
          fetchedPosts.sort((a: any, b: any) => {
            const timeA = a.postedAt?.toMillis() || 0;
            const timeB = b.postedAt?.toMillis() || 0;
            return timeB - timeA;
          });
          
          setPosts(fetchedPosts);
        }
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [navigate]);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8">
          <div className="flex items-center gap-3 text-[color:var(--forest)] mb-2">
            <HistoryIcon className="h-6 w-6" />
            <h1 className="font-display text-3xl font-bold tracking-tight">Your History</h1>
          </div>
          <p className="text-muted-foreground">
            A record of all your past {role === "ngo" ? "pickups" : "donations"}.
          </p>
        </header>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent" />
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-2xl">
              📝
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold">No history yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {role === "ngo" 
                ? "You haven't picked up any surplus food yet." 
                : "You haven't posted any surplus food yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary text-xl">
                    {post.photo || "🍲"}
                  </div>
                  <div>
                    <h3 className="font-semibold">{post.foodType}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Package className="h-3.5 w-3.5" />
                        {post.quantityMeals} meals
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {post.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <div className="rounded-full bg-secondary/50 px-3 py-1 text-xs font-medium">
                    {post.postedAt ? format(post.postedAt.toDate(), "MMM d, yyyy 'at' h:mm a") : "Unknown Date"}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    {post.status === "accepted" ? (
                      <span className="flex items-center gap-1 font-medium text-[color:var(--forest)]">
                        <CheckCircle className="h-4 w-4" /> Accepted
                      </span>
                    ) : post.status === "matched" ? (
                      <span className="font-medium text-[color:var(--amber-warm)]">Matched</span>
                    ) : (
                      <span className="text-muted-foreground capitalize">{post.status}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
