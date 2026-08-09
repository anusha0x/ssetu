import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SidebarLayout } from "@/components/SidebarLayout";
import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Save, UserCircle } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [role, setRole] = useState<"host" | "ngo" | null>(null);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Form state
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        navigate({ to: "/" });
        return;
      }

      if (db) {
        try {
          const docSnap = await getDoc(doc(db, "users", u.uid));
          if (docSnap.exists()) {
            const data = docSnap.data();
            setRole(data.role);
            setFormData(data);
          }
        } catch (err) {
          console.error("Failed to fetch profile", err);
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, [navigate]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth?.currentUser || !db) return;

    setSaving(true);
    setMessage(null);
    try {
      await updateDoc(doc(db, "users", auth!.currentUser!.uid), formData);
      setMessage({ text: "Profile updated successfully!", type: 'success' });
    } catch (err: any) {
      console.error(err);
      setMessage({ text: err.message || "Failed to update profile", type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SidebarLayout>
        <div className="flex h-full items-center justify-center p-8 text-muted-foreground">
          Loading profile...
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center gap-3 mb-8">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <UserCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Your Profile</h1>
            <p className="text-sm text-muted-foreground">Manage your account information and preferences.</p>
          </div>
        </div>

        {message && (
          <div className={`mb-6 rounded-xl p-4 text-sm font-medium ${message.type === 'success' ? 'bg-[color:var(--fresh)]/20 text-[color:var(--forest)]' : 'bg-red-50 text-red-600'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            
            {/* Common Fields */}
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Full Name</label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Email Address</label>
              <input
                type="email"
                value={formData.email || ""}
                disabled
                className="w-full rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm text-muted-foreground outline-none cursor-not-allowed"
              />
              <p className="mt-1 text-[10px] text-muted-foreground">Email cannot be changed.</p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Phone Number</label>
              <input
                type="tel"
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>

            {/* NGO Specific Fields */}
            {role === "ngo" && (
              <>
                <div className="sm:col-span-2 mt-4 pt-4 border-t border-border/60">
                  <h3 className="text-sm font-semibold mb-4">NGO Details</h3>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Official NGO Name</label>
                  <input
                    type="text"
                    value={formData.displayName || ""}
                    onChange={(e) => handleChange("displayName", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Entity Type</label>
                  <select 
                    value={formData.entityType || ""}
                    onChange={(e) => handleChange("entityType", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    <option>Trust</option>
                    <option>Society</option>
                    <option>Section 8 Company</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Registration Number</label>
                  <input
                    type="text"
                    value={formData.registrationNumber || ""}
                    onChange={(e) => handleChange("registrationNumber", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">PAN Card</label>
                  <input
                    type="text"
                    value={formData.panCard || ""}
                    onChange={(e) => handleChange("panCard", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Darpan ID</label>
                  <input
                    type="text"
                    value={formData.darpanId || ""}
                    onChange={(e) => handleChange("darpanId", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Primary Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson || ""}
                    onChange={(e) => handleChange("contactPerson", e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Registered Address</label>
                  <textarea
                    rows={2}
                    value={formData.address || ""}
                    onChange={(e) => handleChange("address", e.target.value)}
                    className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </>
            )}

          </div>

          <div className="mt-8 flex justify-end border-t border-border/60 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-95 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </SidebarLayout>
  );
}
