import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  Clock,
  MapPin,
  Users,
  Utensils,
} from "lucide-react";
import { SidebarLayout } from "@/components/SidebarLayout";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, serverTimestamp, query, where, orderBy, startAt, endAt, getDocs, updateDoc, doc as firestoreDoc } from "firebase/firestore";
import * as geofire from "geofire-common";
import { sendMatchSms } from "../lib/sms";

export const Route = createFileRoute("/post")({
  head: () => ({
    meta: [
      { title: "Post surplus food — SurplusSetu" },
      {
        name: "description",
        content:
          "Post your event's surplus food in 60 seconds. Verified NGOs nearby will accept and pick up.",
      },
      { property: "og:title", content: "Post surplus food — SurplusSetu" },
      { property: "og:description", content: "Post surplus in under a minute." },
    ],
  }),
  component: PostFood,
});

function PostFood() {
  const navigate = useNavigate();
  const [foodType, setFoodType] = useState("North Indian veg");
  const [qty, setQty] = useState(120);
  const [window, setWindow] = useState(120);
  const [location, setLocation] = useState("");
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [photo, setPhoto] = useState("🍛");

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) navigate({ to: "/" });
    });
    return () => unsub();
  }, [navigate]);

  const [loading, setLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState("");

  const photos = ["🍛", "🥘", "🍚", "🍕", "🍮", "🥗"];

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }
    
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        
        try {
          // Free reverse geocoding via OpenStreetMap
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.display_name) {
            // Take the first 3 parts of the address to keep it readable
            const shortAddress = data.display_name.split(',').slice(0, 3).join(',');
            setLocation(shortAddress);
          } else {
            setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          }
        } catch (err) {
          setLocation("Location found (address lookup failed)");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setError("Could not fetch location. Please allow location access.");
        setIsLocating(false);
      }
    );
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth?.currentUser || !db) return;
    setLoading(true);
    setError("");

    try {
      // Use actual coordinates if available, otherwise fallback to mock Mumbai for demo purposes
      const lat = coords ? coords.lat : 19.076 + (Math.random() - 0.5) * 0.1;
      const lng = coords ? coords.lng : 72.877 + (Math.random() - 0.5) * 0.1;
      const hash = geofire.geohashForLocation([lat, lng]);

      const docRef = await addDoc(collection(db, "posts"), {
        hostId: auth.currentUser.uid,
        hostName: auth.currentUser.displayName || auth.currentUser.email?.split("@")[0] || "User",
        foodType,
        quantityMeals: qty,
        location,
        lat,
        lng,
        geohash: hash,
        photo,
        status: "open",
        expiresInMin: window,
        expiresAt: new Date(Date.now() + window * 60 * 1000).toISOString(),
        postedAt: serverTimestamp(),
      });

      // Find NGOs within 50km radius
      const radiusInM = 50 * 1000;
      const bounds = geofire.geohashQueryBounds([lat, lng], radiusInM);
      const promises = [];

      for (const b of bounds) {
        const q = query(
          collection(db, "users"),
          orderBy("geohash"),
          startAt(b[0]),
          endAt(b[1])
        );
        promises.push(getDocs(q));
      }

      const snapshots = await Promise.all(promises);
      const matchingNgos: any[] = [];

      for (const snap of snapshots) {
        for (const ngoDoc of snap.docs) {
          const data = ngoDoc.data();
          if (data.role === "ngo" && data.lat && data.lng) {
            const distanceInKm = geofire.distanceBetween([data.lat, data.lng], [lat, lng]);
            if (distanceInKm <= 50) {
              matchingNgos.push({ id: ngoDoc.id, distance: distanceInKm, ...data });
            }
          }
        }
      }

      // Match the closest NGO and send Twilio SMS via server function
      if (matchingNgos.length > 0) {
        matchingNgos.sort((a, b) => a.distance - b.distance);
        const closestNgo = matchingNgos[0];

        await updateDoc(firestoreDoc(db, "posts", docRef.id), {
          matchedNgoId: closestNgo.id,
          status: "matched",
          distanceKm: closestNgo.distance.toFixed(1)
        });

        if (closestNgo.phone) {
          await sendMatchSms({
            data: {
              ngoPhone: closestNgo.phone,
              hostName: auth.currentUser.displayName || auth.currentUser.email?.split("@")[0] || "User",
              foodType,
              meals: qty
            }
          });
        }
      }

      navigate({ to: "/track", search: { postId: docRef.id } });
    } catch (err: any) {
      setError(err.message || "Failed to post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <button 
          onClick={() => navigate({ to: "/" })}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>

        <div className="mt-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-[color:var(--amber-warm)]">
            Step 1 of 1
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Post surplus food
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Takes about 45 seconds. NGOs nearby will get pinged instantly.
          </p>
        </div>

        <form
          onSubmit={handlePost}
          className="mt-8 space-y-5"
        >
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
          <Field label="Location" icon={MapPin}>
            <div className="flex gap-2">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter your address"
                className="flex-1 rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
              />
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isLocating}
                className="rounded-xl border border-border bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/70 disabled:opacity-50"
              >
                {isLocating ? "Locating..." : "Use my location"}
              </button>
            </div>
            <MapPreview />
          </Field>

          <Field label="Food type" icon={Utensils}>
            <div className="flex flex-wrap gap-2">
              {[
                "North Indian veg",
                "South Indian",
                "Chaat & snacks",
                "Sweets",
                "Pizza / pasta",
                "Mixed",
              ].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFoodType(t)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
                    foodType === t
                      ? "bg-primary text-primary-foreground ring-primary"
                      : "bg-card text-muted-foreground ring-border hover:bg-secondary"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Approx. quantity" icon={Users}>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={qty}
                onChange={(e) => setQty(+e.target.value)}
                className="flex-1 accent-[color:var(--forest)]"
              />
              <div className="w-24 rounded-xl bg-secondary px-3 py-2 text-center text-sm font-semibold">
                {qty} meals
              </div>
            </div>
          </Field>

          <Field label="Time window before spoilage" icon={Clock}>
            <div className="grid grid-cols-4 gap-2">
              {[
                { m: 30, l: "30 min" },
                { m: 60, l: "1 hr" },
                { m: 120, l: "2 hrs" },
                { m: 240, l: "4 hrs" },
              ].map((o) => (
                <button
                  key={o.m}
                  type="button"
                  onClick={() => setWindow(o.m)}
                  className={`rounded-xl border py-3 text-sm font-medium transition ${
                    window === o.m
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-secondary"
                  }`}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Photo" icon={Camera}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-[color:var(--amber-soft)] text-4xl">
                {photo}
              </div>
              <div className="flex flex-wrap gap-2">
                {photos.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhoto(p)}
                    className={`grid h-11 w-11 place-items-center rounded-xl text-xl transition ${
                      photo === p
                        ? "bg-primary text-primary-foreground"
                        : "bg-card ring-1 ring-border hover:bg-secondary"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </Field>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition hover:opacity-95 disabled:opacity-50"
          >
            {loading ? "Posting..." : "Notify nearby NGOs"} <ArrowRight className="h-4 w-4" />
          </motion.button>
          <p className="text-center text-xs text-muted-foreground">
            You'll see matched NGOs in a few seconds.
          </p>
        </form>
      </div>
    </SidebarLayout>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      {children}
    </div>
  );
}

function MapPreview() {
  return (
    <div className="mt-3 relative h-32 overflow-hidden rounded-xl border border-border bg-[color:var(--amber-soft)]/40">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 40%, oklch(0.55 0.08 155 / 0.25), transparent 40%), radial-gradient(circle at 70% 60%, oklch(0.78 0.14 65 / 0.25), transparent 40%), repeating-linear-gradient(45deg, transparent 0 20px, oklch(0.9 0.02 90 / 0.5) 20px 21px)",
        }}
      />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <MapPin className="h-4 w-4" />
        </div>
        <div className="absolute -inset-3 -z-10 animate-ping rounded-full bg-primary/30" />
      </div>
    </div>
  );
}
