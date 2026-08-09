import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, Leaf, ShieldCheck, Users, Utensils, CheckCircle2 } from "lucide-react";
import { auth, db } from "../lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — SurplusSetu" },
      {
        name: "description",
        content: "Sign in to post surplus or receive pickups.",
      },
      { property: "og:title", content: "Sign in — SurplusSetu" },
      { property: "og:description", content: "Google login for hosts and NGOs." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => {
    return {
      mode: search.mode as "signup" | "login" | undefined,
    };
  },
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const { mode = "signup" } = useSearch({ from: "/auth" });
  const [step, setStep] = useState<"login" | "role">("login");
  const [role, setRole] = useState<"host" | "ngo" | null>(null);
  
  // NGO Form State
  const [phone, setPhone] = useState("");
  const [ngoForm, setNgoForm] = useState({
    ngoName: "",
    entityType: "Trust",
    registrationNumber: "",
    panCard: "",
    darpanId: "",
    address: "",
    contactPerson: "",
    officialEmail: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Auto-fill official email from Google if available
      setNgoForm(prev => ({ ...prev, officialEmail: user.email || "" }));
      
      if (db) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          navigate({ to: userData.role === "ngo" ? "/ngo" : "/post" });
        } else {
          if (mode === "login") {
            // Delete the Firebase auth user since they don't have a full account
            await user.delete();
            setError("No account found. Please sign up instead.");
            if (auth) await auth.signOut();
          } else {
            setStep("role");
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign in with Google");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelection = async () => {
    if (!role || !auth?.currentUser || !db) return;
    
    if (role === "ngo") {
      // Basic validation for hackathon demo
      if (!ngoForm.ngoName || !ngoForm.registrationNumber || !phone || phone.length < 10) {
        setError("Please fill in the required NGO details and a valid phone number.");
        return;
      }
    }

    setLoading(true);
    setError("");
    try {
      const baseData = {
        name: auth.currentUser.displayName || "New User",
        email: auth.currentUser.email,
        phone: role === "ngo" ? `+91${phone}` : null,
        role: role,
        createdAt: new Date().toISOString(),
      };

      const ngoData = role === "ngo" ? {
        displayName: ngoForm.ngoName, // Use NGO name for the dashboard
        entityType: ngoForm.entityType,
        registrationNumber: ngoForm.registrationNumber,
        panCard: ngoForm.panCard,
        darpanId: ngoForm.darpanId,
        address: ngoForm.address,
        contactPerson: ngoForm.contactPerson,
        officialEmail: ngoForm.officialEmail,
        verified: false, 
        capacityMeals: 100,
      } : {};

      await setDoc(doc(db, "users", auth.currentUser.uid), {
        ...baseData,
        ...ngoData
      });
      
      navigate({ to: role === "ngo" ? "/ngo" : "/post" });
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const handleNgoChange = (field: keyof typeof ngoForm, value: string) => {
    setNgoForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-hero-gradient">
      <div className="mx-auto grid min-h-screen max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1fr] md:items-start md:py-16">
        <div className="hidden md:sticky md:top-16 md:block">
          <a href="/" className="inline-flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="font-display text-xl font-semibold">SurplusSetu</span>
          </a>
          <h1 className="mt-8 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Every pickup <br /> is a small revolution.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Just one click to sign in. No paperwork, no wait — start rescuing
            (or receiving) food today.
          </p>
          <div className="mt-8 space-y-3 text-sm">
            <li className="flex items-center gap-2 text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-[color:var(--fresh)]" /> Verified NGO
              network
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Utensils className="h-4 w-4 text-[color:var(--fresh)]" /> Post in under
              a minute
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4 text-[color:var(--fresh)]" /> Real people,
              real receipts
            </li>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-lg rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8"
        >
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
          
          {step === "login" && (
            <>
              <h2 className="font-display text-2xl font-semibold">
                {mode === "login" ? "Log in" : "Create an account"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "login" 
                  ? "Welcome back to SurplusSetu! Log in to continue."
                  : "Welcome to SurplusSetu! Sign up to start rescuing food."}
              </p>
              
              <button
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-4 text-sm font-semibold text-foreground shadow-sm hover:bg-secondary transition"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}

          {step === "role" && (
            <>
              <h2 className="font-display text-2xl font-semibold">You are…</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick one — you can add the other later.
              </p>
              
              {!role && (
                <div className="mt-6 grid gap-3">
                  <RoleCard
                    active={role === "host"}
                    onClick={() => setRole("host")}
                    icon={Utensils}
                    title="A host"
                    body="Weddings, parties, corporate events. Post surplus in 60 seconds."
                  />
                  <RoleCard
                    active={role === "ngo"}
                    onClick={() => setRole("ngo")}
                    icon={Users}
                    title="An NGO / shelter"
                    body="Receive real-time pickup requests near your location."
                  />
                </div>
              )}

              {role === "host" && (
                <div className="mt-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    <CheckCircle2 className="h-5 w-5" /> Host profile ready!
                  </div>
                </div>
              )}

              {role === "ngo" && (
                <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="font-semibold">NGO Registration Details</h3>
                    <button onClick={() => setRole(null)} className="text-xs text-muted-foreground hover:text-foreground">Change role</button>
                  </div>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">NGO Name *</label>
                      <input
                        type="text"
                        placeholder="Official NGO Name"
                        value={ngoForm.ngoName}
                        onChange={(e) => handleNgoChange("ngoName", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>
                    
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Entity Type</label>
                      <select 
                        value={ngoForm.entityType}
                        onChange={(e) => handleNgoChange("entityType", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      >
                        <option>Trust</option>
                        <option>Society</option>
                        <option>Section 8 Company</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Registration Number *</label>
                      <input
                        type="text"
                        placeholder="Registration No."
                        value={ngoForm.registrationNumber}
                        onChange={(e) => handleNgoChange("registrationNumber", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">NGO PAN Card</label>
                      <input
                        type="text"
                        placeholder="PAN Number"
                        value={ngoForm.panCard}
                        onChange={(e) => handleNgoChange("panCard", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">NGO Darpan ID</label>
                      <input
                        type="text"
                        placeholder="Darpan Unique ID"
                        value={ngoForm.darpanId}
                        onChange={(e) => handleNgoChange("darpanId", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Registered Address</label>
                      <textarea
                        rows={2}
                        placeholder="Full postal address"
                        value={ngoForm.address}
                        onChange={(e) => handleNgoChange("address", e.target.value)}
                        className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Primary Contact Person</label>
                      <input
                        type="text"
                        placeholder="Name & Designation (e.g. President)"
                        value={ngoForm.contactPerson}
                        onChange={(e) => handleNgoChange("contactPerson", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[color:var(--forest)]">Auth. Phone No. *</label>
                      <div className="flex overflow-hidden rounded-xl border border-[color:var(--forest)] bg-background">
                        <span className="grid place-items-center border-r border-[color:var(--forest)] bg-[color:var(--fresh)]/10 px-2 text-xs font-medium text-[color:var(--forest)]">
                          +91
                        </span>
                        <input
                          type="tel"
                          placeholder="98xxxxxxxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground">For instant SMS alerts.</p>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Official Email</label>
                      <input
                        type="email"
                        placeholder="ngo@example.com"
                        value={ngoForm.officialEmail}
                        onChange={(e) => handleNgoChange("officialEmail", e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                disabled={!role || loading}
                onClick={handleRoleSelection}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground transition hover:opacity-95 disabled:opacity-50"
              >
                Complete Sign up <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function RoleCard({
  icon: Icon,
  title,
  body,
  active,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
        active
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:bg-secondary"
      }`}
    >
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
          active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
        }`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{body}</div>
      </div>
    </button>
  );
}
