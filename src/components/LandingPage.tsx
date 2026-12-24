"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll } from "motion/react";
import {
  Search,
  MapPin,
  BedDouble,
  Maximize2,
  Phone,
  ArrowRight,
  CheckCircle2,
  Send,
  Eye,
  Building2,
  ShieldCheck,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Calculator,
} from "lucide-react";
import {
  DrawerShell,
  LUXURY_SPRING,
  SkeletonBlock,
  SMOOTH_EASE,
  TactileButton,
} from "@/components/MotionPrimitives";
import { CustomSelect } from "@/components/CustomSelect";
import { useToast } from "@/components/ToastProvider";
import { formatCompactINR, formatINR } from "@/lib/format";

interface PublicBroker {
  id: number;
  name: string;
  businessName: string;
  phone: string;
}

interface PublicProperty {
  id: number;
  title: string;
  propertyType: string;
  transactionType: string;
  price: string;
  location: string;
  area: string;
  bedrooms: number | null;
  description: string;
  photos: string[];
}

const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80";

const inputClass =
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition-colors focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

function calcMonthlyEmi(price: number, years: number): number {
  const principal = price * 0.8; // 20% down payment
  const r = 0.085 / 12; // 8.5% p.a.
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

export function LandingPage() {
  const { toast } = useToast();
  const { scrollYProgress } = useScroll();

  const [broker, setBroker] = useState<PublicBroker | null>(null);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  // Hero spotlight index
  const [spotIdx, setSpotIdx] = useState(0);

  // Search, filters, sort & shortlist
  const [search, setSearch] = useState("");
  const [txFilter, setTxFilter] = useState<"all" | "sale" | "rent">("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [budgetFilter, setBudgetFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [locChip, setLocChip] = useState("all");
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);

  // Details drawer + gallery + EMI tenure
  const [viewing, setViewing] = useState<PublicProperty | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [emiYears, setEmiYears] = useState(20);

  // Enquiry form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerType, setCustomerType] = useState<"buyer" | "tenant" | "seller">("buyer");
  const [propertyId, setPropertyId] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("genz_saved_properties");
      if (raw) setSavedIds(JSON.parse(raw));
    } catch {
      // ignore
    }
    fetch("/api/public/enquiry", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setBroker(d.broker);
          setProperties(d.properties);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (properties.length <= 1) return;
    const id = setInterval(() => {
      setSpotIdx((i) => (i + 1) % Math.min(properties.length, 4));
    }, 5500);
    return () => clearInterval(id);
  }, [properties.length]);

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("genz_saved_properties", JSON.stringify(next));
      } catch {
        // ignore
      }
      toast(exists ? "Removed from shortlist" : "Saved to shortlist", exists ? "info" : "success");
      return next;
    });
  };

  const openDetails = (p: PublicProperty) => {
    setGalleryIdx(0);
    setViewing(p);
  };

  const spotlightList = properties.slice(0, 4);
  const currentSpot = spotlightList[spotIdx] ?? null;

  const locationChips = useMemo(() => {
    const areas = new Set<string>();
    for (const p of properties) {
      const area = p.location.split(",")[0]?.trim();
      if (area) areas.add(area);
    }
    return ["all", ...Array.from(areas).slice(0, 5)];
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const list = properties.filter((p) => {
      if (onlySaved && !savedIds.includes(p.id)) return false;
      if (txFilter !== "all" && p.transactionType !== txFilter) return false;
      if (typeFilter !== "all" && p.propertyType !== typeFilter) return false;
      if (
        locChip !== "all" &&
        !p.location.toLowerCase().includes(locChip.toLowerCase())
      ) {
        return false;
      }
      const price = Number(p.price);
      if (budgetFilter === "under_50l" && price >= 5_000_000) return false;
      if (budgetFilter === "50l_1cr" && (price < 5_000_000 || price > 10_000_000))
        return false;
      if (budgetFilter === "1cr_2cr" && (price < 10_000_000 || price > 20_000_000))
        return false;
      if (budgetFilter === "above_2cr" && price <= 20_000_000) return false;

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        return (
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.propertyType.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [properties, onlySaved, savedIds, txFilter, typeFilter, locChip, budgetFilter, search, sortBy]);

  const startEnquiry = (propId: number) => {
    setViewing(null);
    setPropertyId(String(propId));
    setSubmitted(false);
    document
      .getElementById("enquiry-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          customerType,
          propertyId: propertyId ? Number(propertyId) : null,
          budgetMax: budgetMax ? Number(budgetMax) : null,
          preferredLocation,
          notes,
        }),
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to submit enquiry");
        toast(d.error ?? "Failed to submit enquiry", "error");
        return;
      }

      setSubmitted(true);
      toast("Enquiry submitted! Our broker will contact you shortly.");
    } finally {
      setSubmitting(false);
    }
  };

  const viewingPhotos =
    viewing && viewing.photos && viewing.photos.length > 0
      ? viewing.photos
      : [DEFAULT_PHOTO];

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 selection:bg-emerald-900 selection:text-white">
      {/* Scroll-Linked Progress Hairline */}
      <motion.div
        style={{ scaleX: scrollYProgress, originX: 0 }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-emerald-700 z-50 pointer-events-none"
      />

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.04 }}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs shadow-xs"
            >
              GZ
            </motion.div>
            <div>
              <p className="text-sm font-semibold text-stone-900 leading-tight">
                {broker?.businessName ?? "GEN-Z Realty"}
              </p>
              {broker?.phone && (
                <p className="text-[11px] text-stone-500 flex items-center gap-1 tabular-nums">
                  <Phone className="h-3 w-3" /> {broker.phone}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOnlySaved((v) => !v);
                document
                  .getElementById("properties-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                onlySaved
                  ? "border-emerald-800 bg-emerald-50 text-emerald-950"
                  : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  savedIds.length > 0 ? "fill-emerald-800 text-emerald-800" : ""
                }`}
              />
              <span className="hidden sm:inline">Shortlist</span>
              <span className="tabular-nums">({savedIds.length})</span>
            </button>
            <a
              href="#enquiry-form"
              className="hidden sm:inline-flex items-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
            >
              Enquire Now
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors"
            >
              Broker Login
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Bleed Atmospheric Hero with Featured Property Background */}
      <section className="relative w-full overflow-hidden bg-stone-950">
        {/* Full-Bleed Background Image */}
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentSpot?.id ?? "default-hero"}
              src={currentSpot?.photos?.[0] || DEFAULT_PHOTO}
              alt={currentSpot?.title ?? "Featured Property"}
              initial={{ opacity: 0.35, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>
          {/* Directional + Vertical Scrims for High Contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/65 to-stone-950/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-stone-950/30" />
        </div>

        {/* Hero Foreground Container */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: SMOOTH_EASE }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1 text-xs font-medium text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Curated Residential &amp; Commercial Listings
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight leading-[1.08] text-white">
                Discover spaces{" "}
                <span className="text-emerald-300">worth coming home to.</span>
              </h1>

              <p className="text-sm sm:text-base text-stone-200 leading-relaxed max-w-xl">
                Explore verified apartments, independent villas, plots, and
                commercial spaces. Compare EMI estimates, shortlist favorites,
                and book a direct site visit with{" "}
                {broker?.name ?? "our property advisor"}.
              </p>

              {/* Floating Frosted Search & Filter Bar */}
              <div className="rounded-2xl border border-white/20 bg-white/95 backdrop-blur-md p-3.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] space-y-2.5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by location or property (e.g. Anna Nagar, Villa)..."
                    className="w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-9 pr-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <CustomSelect
                    compact
                    value={txFilter}
                    onChange={(v) => setTxFilter(v as "all" | "sale" | "rent")}
                    options={[
                      { value: "all", label: "Buy & Rent" },
                      { value: "sale", label: "For Sale" },
                      { value: "rent", label: "For Rent" },
                    ]}
                  />
                  <CustomSelect
                    compact
                    value={typeFilter}
                    onChange={setTypeFilter}
                    options={[
                      { value: "all", label: "All Types" },
                      { value: "apartment", label: "Apartment" },
                      { value: "villa", label: "Villa" },
                      { value: "house", label: "House" },
                      { value: "plot", label: "Plot / Land" },
                      { value: "commercial", label: "Commercial" },
                    ]}
                  />
                  <CustomSelect
                    compact
                    value={budgetFilter}
                    onChange={setBudgetFilter}
                    options={[
                      { value: "all", label: "Any Budget" },
                      { value: "under_50l", label: "Under ₹50L" },
                      { value: "50l_1cr", label: "₹50L – ₹1Cr" },
                      { value: "1cr_2cr", label: "₹1Cr – ₹2Cr" },
                      { value: "above_2cr", label: "Above ₹2Cr" },
                    ]}
                  />
                  <a
                    href="#properties-section"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors tabular-nums"
                  >
                    {filteredProperties.length} Matches
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Compact Frosted Spotlight Caption & Carousel Controls */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: SMOOTH_EASE }}
              className="lg:col-span-5 lg:justify-self-end w-full lg:max-w-sm"
            >
              {loading || !currentSpot ? (
                <div className="h-36 rounded-2xl border border-white/15 bg-stone-900/60 backdrop-blur-md animate-pulse" />
              ) : (
                <div className="rounded-2xl border border-white/20 bg-stone-950/60 backdrop-blur-md p-4 text-white shadow-[0_20px_50px_-14px_rgba(0,0,0,0.45)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
                      Featured · For {currentSpot.transactionType}
                    </span>
                    {spotlightList.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Previous featured property"
                          onClick={() =>
                            setSpotIdx(
                              (i) =>
                                (i - 1 + spotlightList.length) %
                                spotlightList.length
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer transition-transform active:scale-95"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next featured property"
                          onClick={() =>
                            setSpotIdx((i) => (i + 1) % spotlightList.length)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer transition-transform active:scale-95"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSpot.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-end justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xl font-semibold tabular-nums text-white">
                          {formatCompactINR(currentSpot.price)}
                          {currentSpot.transactionType === "rent" ? " /mo" : ""}
                        </p>
                        <p className="text-sm font-medium text-stone-100 truncate">
                          {currentSpot.title}
                        </p>
                        <p className="text-xs text-stone-300 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-emerald-300" />
                          {currentSpot.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetails(currentSpot)}
                        className="shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-stone-900 hover:bg-emerald-50 cursor-pointer transition-colors"
                      >
                        Inspect
                      </button>
                    </motion.div>
                  </AnimatePresence>

                  {spotlightList.length > 1 && (
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="text-[11px] text-stone-300">
                        {currentSpot.area || "Verified Listing"}
                        {currentSpot.bedrooms
                          ? ` · ${currentSpot.bedrooms} Beds`
                          : ""}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {spotlightList.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            aria-label={`Show ${item.title}`}
                            onClick={() => setSpotIdx(idx)}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              spotIdx === idx
                                ? "w-5 bg-emerald-400"
                                : "w-1.5 bg-white/30 hover:bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 space-y-14">

        {/* Trust Pillars Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: "Verified Listings Only",
              desc: "Every property is directly managed and checked for availability.",
            },
            {
              icon: CalendarCheck2,
              title: "Fast Site Visits",
              desc: "Pick a property and schedule an in-person tour with zero hassle.",
            },
            {
              icon: Phone,
              title: "Direct Broker Support",
              desc: `Speak directly with ${broker?.name ?? "our team"} — no middlemen.`,
            },
          ].map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
                whileHover={{ y: -2 }}
                className="flex items-start gap-3.5 rounded-xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* Available Properties Showcase + Location Chips + Sort */}
        <section id="properties-section" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-stone-900">
                {onlySaved ? "Shortlisted Properties" : "Available Properties"}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                Showing {filteredProperties.length} of {properties.length} available listing(s)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1.5">
                {locationChips.map((chip) => {
                  const active = locChip === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setLocChip(chip)}
                      className={`relative rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                        active
                          ? "text-white"
                          : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="landingLocChip"
                          transition={LUXURY_SPRING}
                          className="absolute inset-0 rounded-lg bg-emerald-900 -z-0"
                        />
                      )}
                      <span className="relative z-10">
                        {chip === "all" ? "All Locations" : chip}
                      </span>
                    </button>
                  );
                })}
              </div>

              <CustomSelect
                compact
                value={sortBy}
                onChange={(v) =>
                  setSortBy(v as "newest" | "price_asc" | "price_desc")
                }
                className="w-[155px]"
                options={[
                  { value: "newest", label: "Sort: Newest" },
                  { value: "price_asc", label: "Price: Low → High" },
                  { value: "price_desc", label: "Price: High → Low" },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <SkeletonBlock key={i} className="h-72" />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-10 text-center space-y-3">
              <Building2 className="mx-auto h-8 w-8 text-stone-300" />
              <p className="text-xs font-medium text-stone-500">
                No properties match your current filter.
              </p>
              <TactileButton
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setTxFilter("all");
                  setTypeFilter("all");
                  setBudgetFilter("all");
                  setLocChip("all");
                  setOnlySaved(false);
                }}
              >
                Clear All Filters
              </TactileButton>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProperties.map((p, idx) => {
                const isSaved = savedIds.includes(p.id);
                return (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ duration: 0.24, delay: idx * 0.04 }}
                    whileHover={{ y: -3 }}
                    className="group overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:shadow-[0_12px_28px_-10px_rgba(28,25,23,0.1)] transition-shadow flex flex-col"
                  >
                    <div className="relative h-48 bg-stone-100 overflow-hidden">
                      <img
                        src={p.photos?.[0] || DEFAULT_PHOTO}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3 left-3 rounded-md bg-emerald-950/85 px-2 py-0.5 text-[11px] font-medium uppercase text-white">
                        For {p.transactionType}
                      </span>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() => toggleSave(p.id)}
                        aria-label={isSaved ? "Remove from shortlist" : "Save property"}
                        className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-stone-700 hover:bg-white shadow-xs cursor-pointer"
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 transition-colors ${
                            isSaved
                              ? "fill-emerald-800 text-emerald-800"
                              : "text-stone-600"
                          }`}
                        />
                      </motion.button>

                      <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 backdrop-blur-sm px-2.5 py-1 shadow-sm">
                        <p className="text-sm font-semibold text-stone-900 tabular-nums">
                          {formatCompactINR(p.price)}
                          {p.transactionType === "rent" ? (
                            <span className="text-[11px] font-normal text-stone-500">
                              {" "}
                              /mo
                            </span>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-sm font-semibold text-stone-900 line-clamp-1">
                        {p.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                        <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{p.location}</span>
                      </p>

                      <div className="mt-3 flex items-center gap-4 text-xs text-stone-600 tabular-nums">
                        {p.area && (
                          <span className="flex items-center gap-1">
                            <Maximize2 className="h-3.5 w-3.5 text-stone-400" />
                            {p.area}
                          </span>
                        )}
                        {p.bedrooms != null && (
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5 text-stone-400" />
                            {p.bedrooms} Beds
                          </span>
                        )}
                      </div>

                      <div className="mt-auto pt-4 flex items-center gap-2 border-t border-stone-100">
                        <TactileButton
                          variant="secondary"
                          onClick={() => openDetails(p)}
                          className="flex-1 !min-h-[34px] !text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </TactileButton>
                        <TactileButton
                          onClick={() => startEnquiry(p.id)}
                          className="flex-1 !min-h-[34px] !text-xs group/btn"
                        >
                          Enquire
                          <ArrowRight className="h-3 w-3 transition-transform group-hover/btn:translate-x-0.5" />
                        </TactileButton>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Customer Enquiry Form */}
        <section id="enquiry-form" className="scroll-mt-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.3 }}
            className="mx-auto max-w-2xl rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_-12px_rgba(28,25,23,0.08)]"
          >
            <div className="mb-6 border-b border-stone-100 pb-4">
              <h2 className="text-lg font-semibold text-stone-900">
                Submit a Property Enquiry
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Tell us what you are looking for. {broker?.name ?? "Our broker"} will call you back with matching properties.
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={LUXURY_SPRING}
                className="py-8 text-center space-y-3"
              >
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
                <h3 className="text-base font-semibold text-stone-900">
                  Enquiry Submitted!
                </h3>
                <p className="text-xs text-stone-600">
                  Thank you, {name}. We will contact you shortly on {phone}.
                </p>
                <TactileButton
                  variant="secondary"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setPhone("");
                    setNotes("");
                  }}
                >
                  Send Another Enquiry
                </TactileButton>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      Your Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Arjun Krishnan"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98401 23456"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      I am looking to
                    </label>
                    <CustomSelect
                      value={customerType}
                      onChange={(v) =>
                        setCustomerType(v as "buyer" | "tenant" | "seller")
                      }
                      options={[
                        { value: "buyer", label: "Buy a Property" },
                        { value: "tenant", label: "Rent a Property" },
                        { value: "seller", label: "Sell My Property" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      Max Budget (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(e.target.value)}
                      placeholder="10000000"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      Interested Property (optional)
                    </label>
                    <CustomSelect
                      value={propertyId}
                      onChange={setPropertyId}
                      placeholder="Any matching property"
                      options={[
                        { value: "", label: "Any matching property" },
                        ...properties.map((p) => ({
                          value: String(p.id),
                          label: p.title,
                        })),
                      ]}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-700">
                      Preferred Location
                    </label>
                    <input
                      value={preferredLocation}
                      onChange={(e) => setPreferredLocation(e.target.value)}
                      placeholder="Anna Nagar, OMR, ECR..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">
                    Requirement Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="3BHK, covered parking, ready to move..."
                    className={inputClass}
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <TactileButton
                  type="submit"
                  disabled={submitting}
                  className="w-full"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "Submitting..." : "Submit Enquiry"}
                </TactileButton>
              </form>
            )}
          </motion.div>
        </section>
      </main>

      {/* Property Details Slide-Over Drawer with Multi-Photo Gallery & EMI Estimator */}
      <DrawerShell
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.title ?? "Property Details"}
        subtitle={viewing?.location}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="relative h-56 w-full overflow-hidden rounded-xl bg-stone-100">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={viewingPhotos[galleryIdx] ?? viewingPhotos[0]}
                    src={viewingPhotos[galleryIdx] ?? viewingPhotos[0]}
                    alt={viewing.title}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.25 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>
              {viewingPhotos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {viewingPhotos.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setGalleryIdx(i)}
                      className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer transition-all ${
                        galleryIdx === i
                          ? "border-emerald-800"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-2xl font-semibold text-stone-900 tabular-nums">
                {formatCompactINR(viewing.price)}
                {viewing.transactionType === "rent" ? (
                  <span className="text-xs font-normal text-stone-500">
                    {" "}
                    /mo
                  </span>
                ) : null}
              </p>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium uppercase text-emerald-800">
                For {viewing.transactionType}
              </span>
            </div>

            <p className="text-xs font-medium text-stone-600 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-stone-400" />
              {viewing.location}
            </p>

            <div className="grid grid-cols-3 gap-2 rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs">
              <div>
                <span className="text-stone-400 block">Type</span>
                <span className="font-medium capitalize text-stone-900">
                  {viewing.propertyType}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block">Area</span>
                <span className="font-medium text-stone-900">
                  {viewing.area || "—"}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block">Bedrooms</span>
                <span className="font-medium text-stone-900 tabular-nums">
                  {viewing.bedrooms ?? "—"}
                </span>
              </div>
            </div>

            {viewing.description && (
              <p className="text-xs text-stone-600 leading-relaxed">
                {viewing.description}
              </p>
            )}

            {/* Interactive EMI Estimator for For-Sale Properties */}
            {viewing.transactionType === "sale" && (
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-950 flex items-center gap-1.5">
                    <Calculator className="h-3.5 w-3.5 text-emerald-800" />
                    Estimated Monthly EMI
                  </span>
                  <span className="text-sm font-semibold text-emerald-900 tabular-nums">
                    {formatINR(calcMonthlyEmi(Number(viewing.price), emiYears))}/mo
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-500">
                    80% loan @ 8.5% p.a.
                  </span>
                  <div className="flex gap-1">
                    {[10, 15, 20, 25].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setEmiYears(yr)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                          emiYears === yr
                            ? "bg-emerald-900 text-white"
                            : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
                        }`}
                      >
                        {yr}y
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <TactileButton
              onClick={() => startEnquiry(viewing.id)}
              className="w-full"
            >
              Enquire About This Property
            </TactileButton>
          </div>
        )}
      </DrawerShell>
    </div>
  );
}
