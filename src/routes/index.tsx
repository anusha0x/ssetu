import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MapPin,
  Sparkles,
  Utensils,
  Users,
  ShieldCheck,
  Clock,
  Leaf,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { auth } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useState, useEffect } from "react";
import { SidebarLayout } from "@/components/SidebarLayout";
import { impactStats } from "@/lib/mock-data";
import { db } from "../lib/firebase";
import { getDoc, doc } from "firebase/firestore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SurplusSetu — Turn event surplus into someone's next meal" },
      {
        name: "description",
        content:
          "SurplusSetu is a hyperlocal bridge between weddings, parties and verified NGOs — so surplus food reaches shelters in minutes, not hours.",
      },
      { property: "og:title", content: "SurplusSetu — Surplus food, zero waste" },
      {
        property: "og:description",
        content:
          "Post surplus food in 60 seconds. Nearby verified NGOs are notified instantly. Track pickup live.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u && db) {
        try {
          const docSnap = await getDoc(doc(db, "users", u.uid));
          if (docSnap.exists()) {
            setRole(docSnap.data().role);
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-background" />;
  }

  if (user) {
    return <AuthenticatedLanding user={user} role={role} />;
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <Hero />
      <ImpactStrip />
      <HowItWorks />
      <TrustSection />
      <CTA />
      <Footer />
    </div>
  );
}

function AuthenticatedLanding({ user, role }: { user: any; role: string | null }) {
  const isNGO = role === "ngo";
  
  return (
    <SidebarLayout>
      <section className="bg-hero-gradient relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Welcome back, <br className="md:hidden" />
              <span className="text-gradient-forest">
                {user.displayName || user.email?.split("@")[0] || "User"}
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isNGO 
                ? "Ready to pick up some surplus food today? Check your dashboard for new nearby matches."
                : "Got surplus food? Let's turn it into someone's next meal in just 60 seconds."}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              {isNGO ? (
                <Link
                  to="/ngo"
                  className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-95"
                >
                  Go to NGO Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/post"
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-95"
                  >
                    Post Surplus Food
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/impact"
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition hover:bg-secondary"
                  >
                    View Analytics
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>
      <ImpactStrip />
    </SidebarLayout>
  );
}

function Hero() {
  const [user, setUser] = useState<any>(null);

  return (
    <section className="bg-hero-gradient relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div className="flex flex-col justify-center">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-[color:var(--amber-warm)]" />
            Live in 14 cities · 96 NGO partners
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl"
          >
            Turn event <span className="text-gradient-forest">surplus</span>
            <br />
            into someone's next meal.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Weddings, sangeets, corporate parties — good food should never end up in a
            bin. Post surplus in 60 seconds, we match you with a verified NGO nearby.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              to={user ? "/post" : "/auth"}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-95"
            >
              Post surplus food
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to={user ? "/ngo" : "/auth"}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition hover:bg-secondary"
            >
              I'm an NGO
            </Link>
          </motion.div>
          <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[color:var(--fresh)]" />
              FSSAI-safe workflow
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[color:var(--fresh)]" />
              Avg pickup in 38 min
            </div>
          </div>
        </div>

        <HeroCard />
      </div>
    </section>
  );
}

function HeroCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="relative mx-auto w-full max-w-md"
    >
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-[color:var(--amber-soft)] to-transparent blur-2xl" />
      <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="grid h-2 w-2 place-items-center">
              <span className="h-2 w-2 animate-ping rounded-full bg-[color:var(--fresh)]" />
              <span className="absolute h-2 w-2 rounded-full bg-[color:var(--fresh)]" />
            </span>
            Live match · 1.2 km away
          </div>
          <span className="rounded-full bg-[color:var(--urgent)]/12 px-2 py-0.5 text-[10px] font-semibold text-[color:var(--urgent)]">
            42 min left
          </span>
        </div>
        <div className="mt-4 flex items-start gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[color:var(--amber-soft)] text-3xl">
            🍛
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold">Sharma Wedding · Bandra</div>
            <div className="mt-0.5 text-xs text-muted-foreground">
              180 meals · North Indian veg thali
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> Bandra West, Mumbai
            </div>
          </div>
        </div>
        <div className="mt-5 rounded-2xl bg-secondary p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-lg text-primary-foreground">
                🍲
              </div>
              <div>
                <div className="flex items-center gap-1 text-sm font-semibold">
                  Roti Bank Mumbai
                  <ShieldCheck className="h-3.5 w-3.5 text-[color:var(--fresh)]" />
                </div>
                <div className="text-xs text-muted-foreground">
                  1,240 pickups · ★ 4.9
                </div>
              </div>
            </div>
            <button className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
              Accepted
            </button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] text-muted-foreground">
          <Step done label="Posted" />
          <Step done label="Matched" />
          <Step label="Pickup" />
        </div>
      </div>
    </motion.div>
  );
}

function Step({ label, done }: { label: string; done?: boolean }) {
  return (
    <div
      className={`rounded-xl border px-2 py-2 ${
        done
          ? "border-[color:var(--fresh)]/30 bg-[color:var(--fresh)]/8 text-[color:var(--fresh)]"
          : "border-border bg-card"
      }`}
    >
      {label}
    </div>
  );
}

function ImpactStrip() {
  const stats = [
    { label: "Meals saved", value: impactStats.mealsSaved.toLocaleString() },
    { label: "Kg diverted from landfill", value: impactStats.kgDiverted.toLocaleString() },
    { label: "Cities live", value: impactStats.activeCities },
    { label: "NGO partners", value: impactStats.ngoPartners },
  ];
  return (
    <section className="border-y border-border/60 bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-border px-4 py-8 sm:px-6 md:grid-cols-4 md:divide-x">
        {stats.map((s) => (
          <div key={s.label} className="px-2 py-3 text-center md:py-2">
            <div className="font-display text-3xl font-semibold text-primary md:text-4xl">
              {s.value}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: Utensils,
      title: "Post in 60 seconds",
      body: "Snap a photo, drop your location, tell us how many meals. That's it.",
    },
    {
      icon: Users,
      title: "We match instantly",
      body: "Verified NGOs nearby get pinged. First to accept wins the pickup.",
    },
    {
      icon: Leaf,
      title: "Track & thank",
      body: "Live map + ETA. Get a thank-you note and your impact receipt.",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[color:var(--amber-warm)]">
          How it works
        </span>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Three taps. One good deed.
        </h2>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="card-lift group rounded-3xl border border-border/70 bg-card p-6"
          >
            <div className="flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--amber-soft)] text-[color:var(--forest)]">
                <s.icon className="h-5 w-5" />
              </div>
              <span className="font-display text-4xl text-muted-foreground/40">
                0{i + 1}
              </span>
            </div>
            <div className="mt-5 text-lg font-semibold">{s.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function TrustSection() {
  const partners = [
    "Roti Bank",
    "Akshaya Patra",
    "Feeding India",
    "Robin Hood Army",
    "Annadaan Trust",
    "Feeding Hands",
  ];
  return (
    <section className="border-y border-border/60 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[color:var(--amber-warm)]">
              Trusted by
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
              A network of verified partners.
            </h3>
            <p className="mt-3 text-sm text-muted-foreground">
              Every NGO is FSSAI-checked and registration-verified before joining. You
              only ever hand food to someone accountable.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {partners.map((p) => (
              <div
                key={p}
                className="flex items-center justify-center rounded-2xl border border-border/60 bg-card px-4 py-5 text-sm font-medium text-muted-foreground"
              >
                {p}
              </div>
            ))}
          </div>
        </div>

        <figure className="mt-12 rounded-3xl border border-border/60 bg-card p-6 md:p-10">
          <blockquote className="font-display text-xl leading-snug text-foreground sm:text-2xl">
            "We used to throw away food from every reception. SurplusSetu got a
            250-meal wedding surplus picked up in 34 minutes. It just works."
          </blockquote>
          <figcaption className="mt-4 text-sm text-muted-foreground">
            — Priya Sharma, banquet manager, Grand Hyatt Mumbai
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function CTA() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-primary-foreground sm:px-14">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[color:var(--amber-warm)]/30 blur-3xl" />
        <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-lg">
            <h3 className="font-display text-3xl font-semibold sm:text-4xl">
              Your surplus is someone's dinner.
            </h3>
            <p className="mt-2 text-sm text-primary-foreground/80 sm:text-base">
              Post your first listing in under a minute. No signup wall.
            </p>
          </div>
          <Link
            to={user ? "/post" : "/auth"}
            className="inline-flex items-center gap-2 rounded-full bg-[color:var(--amber-warm)] px-6 py-3.5 text-sm font-semibold text-[color:var(--forest)] transition hover:opacity-95"
          >
            Post surplus food <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Leaf className="h-4 w-4 text-primary" />
          SurplusSetu · Built with care in India
        </div>
        <div className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} SurplusSetu. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
