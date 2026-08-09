import { Link } from "@tanstack/react-router";
import { Leaf, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getDoc, doc } from "firebase/firestore";

export function Nav() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);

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

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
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
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {(!user || role === "host") && <NavLink to={user ? "/post" : "/auth"}>Post Food</NavLink>}
          {(!user || role === "ngo") && <NavLink to={user ? "/ngo" : "/auth"}>NGO Dashboard</NavLink>}
          
          {user ? (
            <button
              onClick={handleSignOut}
              className="ml-2 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition hover:bg-secondary"
            >
              Sign out
            </button>
          ) : (
            <div className="flex items-center">
              <Link
                to="/auth"
                search={{ mode: 'login' }}
                className="ml-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
              >
                Log in
              </Link>
              <Link
                to="/auth"
                search={{ mode: 'signup' }}
                className="ml-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
        
        {user ? (
          <button
            onClick={handleSignOut}
            className="rounded-full border border-border bg-card p-2 md:hidden"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/auth"
              search={{ mode: 'login' }}
              className="text-xs font-medium text-muted-foreground"
            >
              Log in
            </Link>
            <Link
              to="/auth"
              search={{ mode: 'signup' }}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-full px-3 py-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
      activeProps={{ className: "text-foreground bg-secondary" }}
    >
      {children}
    </Link>
  );
}
