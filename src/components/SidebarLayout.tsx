import { Link, useRouter } from "@tanstack/react-router";
import { Leaf, LogOut, Home, User, BarChart, LayoutDashboard, History, Settings, Trash2, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getDoc, doc, deleteDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u && db) {
        try {
          const docSnap = await getDoc(doc(db, "users", u.uid));
          if (docSnap.exists()) {
            setRole(docSnap.data().role);
          }
        } catch (err) {
          console.error(err);
        }
      } else {
        setRole(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = () => {
    if (auth) signOut(auth);
  };

  const handleDeleteAccount = async () => {
    if (!auth?.currentUser || !db) return;
    
    if (!window.confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      // Delete user document from Firestore
      await deleteDoc(doc(db, "users", auth!.currentUser!.uid));
      // Delete user from Firebase Auth
      await auth!.currentUser!.delete();
      router.navigate({ to: "/" });
    } catch (error: any) {
      console.error("Failed to delete account:", error);
      alert(error.message || "Failed to delete account. You may need to log out and log back in to verify your identity before deleting.");
    } finally {
      setIsDeleting(false);
    }
  };

  const dashboardLink = role === "ngo" ? "/ngo" : "/post";

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
        <button
          onClick={() => setIsOpen(true)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link to="/" className="flex items-center gap-2 group">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <Leaf className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-semibold tracking-tight">
              SurplusSetu
            </span>
            <span className="text-[9px] uppercase tracking-widest text-muted-foreground">
              food · dignity · speed
            </span>
          </div>
        </Link>
      </header>

      {/* Collapsible Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            />
            {/* Sidebar Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col border-r border-border bg-card p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <Link to="/" className="flex items-center gap-2 group" onClick={() => setIsOpen(false)}>
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
                    <Leaf className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col leading-none">
                    <span className="font-display text-lg font-semibold tracking-tight">
                      SurplusSetu
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      food · dignity · speed
                    </span>
                  </div>
                </Link>
                <button
                  onClick={() => setIsOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-muted-foreground transition hover:bg-secondary/80 hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1">
                <SidebarLink to={dashboardLink} icon={LayoutDashboard} label="Dashboard" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/history" icon={History} label="History" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/impact" icon={BarChart} label="Analytics" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/profile" icon={User} label="Profile" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/" icon={Home} label="Home Page" onClick={() => setIsOpen(false)} />
              </nav>

              <div className="mt-auto space-y-2 pt-8">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleSignOut();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleDeleteAccount();
                  }}
                  disabled={isDeleting}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" /> 
                  {isDeleting ? "Deleting..." : "Delete Account"}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 pb-10">
        {children}
      </main>
    </div>
  );
}

function SidebarLink({ to, icon: Icon, label, onClick }: { to: string; icon: any; label: string; onClick?: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
      activeProps={{ className: "text-primary bg-primary/10 hover:bg-primary/15 hover:text-primary" }}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}
