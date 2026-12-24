"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "motion/react";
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
} from "lucide-react";
import {
  DrawerShell,
  SkeletonBlock,
  SMOOTH_EASE,
  TactileButton,
} from "@/components/MotionPrimitives";
import { CustomSelect } from "@/components/CustomSelect";
import { useToast } from "@/components/ToastProvider";
import { formatCompactINR } from "@/lib/format";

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
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";

const inputClass =
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

export function LandingPage() {
  const { toast } = useToast();
  const [broker, setBroker] = useState<PublicBroker | null>(null);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & filters
  const [search, setSearch] = useState("");
  const [txFilter, setTxFilter] = useState<"all" | "sale" | "rent">("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Details drawer
  const [viewing, setViewing] = useState<PublicProperty | null>(null);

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

  const filteredProperties = properties.filter((p) => {
    if (txFilter !== "all" && p.transactionType !== txFilter) return false;
    if (typeFilter !== "all" && p.propertyType !== typeFilter) return false;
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

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs">
              GZ
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-900 leading-tight">
                {broker?.businessName ?? "GEN-Z Realty"}
              </p>
              {broker?.phone && (
                <p className="text-[11px] text-stone-500 flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {broker.phone}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#properties-section"
              className="hidden sm:inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
            >
              Properties
            </a>
            <a
              href="#enquiry-form"
              className="hidden sm:inline-flex items-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
            >
              Send Enquiry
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

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
        {/* Customer Hero + Search Bar */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SMOOTH_EASE }}
          className="relative overflow-hidden rounded-2xl bg-emerald-950 p-6 sm:p-10 text-white shadow-[0_12px_36px_-10px_rgba(6,78,59,0.35)]"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/60 bg-emerald-900/60 px-3 py-1 text-[11px] font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Verified Listings · Direct Broker Assistance
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              Find your next home, plot, or commercial space.
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200/85 leading-relaxed">
              Search available properties by location or budget, inspect full
              details, and send a direct enquiry to schedule a site visit.
            </p>
          </div>

          {/* Interactive Search & Filter Bar */}
          <div className="relative z-10 mt-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 rounded-xl bg-white p-2.5 text-stone-900 shadow-lg">
            <div className="relative md:col-span-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search location or property (e.g. Anna Nagar, Villa)..."
                className="w-full rounded-lg border border-stone-200 bg-stone-50/60 pl-9 pr-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:bg-white"
              />
            </div>
            <div className="md:col-span-3">
              <CustomSelect
                value={txFilter}
                onChange={(v) => setTxFilter(v as "all" | "sale" | "rent")}
                options={[
                  { value: "all", label: "Buy & Rent" },
                  { value: "sale", label: "For Sale" },
                  { value: "rent", label: "For Rent" },
                ]}
              />
            </div>
            <div className="md:col-span-3">
              <CustomSelect
                value={typeFilter}
                onChange={setTypeFilter}
                options={[
                  { value: "all", label: "All Types" },
                  { value: "apartment", label: "Apartment" },
                  { value: "villa", label: "Villa" },
                  { value: "house", label: "Independent House" },
                  { value: "plot", label: "Plot / Land" },
                  { value: "commercial", label: "Commercial" },
                ]}
              />
            </div>
          </div>
        </motion.section>

        {/* Available Properties Grid */}
        <section id="properties-section" className="scroll-mt-20 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-stone-900">
                Available Properties
              </h2>
              <p className="text-xs text-stone-500">
                Showing {filteredProperties.length} matching listing(s)
              </p>
            </div>
            {(search || txFilter !== "all" || typeFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTxFilter("all");
                  setTypeFilter("all");
                }}
                className="text-xs font-medium text-emerald-900 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <SkeletonBlock key={i} className="h-72" />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
              <Building2 className="mx-auto h-8 w-8 text-stone-300" />
              <p className="mt-3 text-xs font-medium text-stone-500">
                No properties match your search. Submit your requirement below!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProperties.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.04 }}
                  whileHover={{ y: -2 }}
                  className="group overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] flex flex-col"
                >
                  <div className="relative h-44 bg-stone-100 overflow-hidden">
                    <img
                      src={p.photos?.[0] || DEFAULT_PHOTO}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 rounded-md bg-emerald-950/85 px-2 py-0.5 text-[11px] font-medium uppercase text-white">
                      For {p.transactionType}
                    </span>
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
                        onClick={() => setViewing(p)}
                        className="flex-1 !min-h-[34px] !text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </TactileButton>
                      <TactileButton
                        onClick={() => startEnquiry(p.id)}
                        className="flex-1 !min-h-[34px] !text-xs"
                      >
                        Enquire
                      </TactileButton>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Enquiry Form */}
        <section id="enquiry-form" className="scroll-mt-20">
          <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(28,25,23,0.05)]">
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
          </div>
        </section>
      </main>

      {/* Property Details Slide-Over Drawer */}
      <DrawerShell
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.title ?? "Property Details"}
        subtitle={viewing?.location}
      >
        {viewing && (
          <div className="space-y-4">
            <img
              src={viewing.photos?.[0] || DEFAULT_PHOTO}
              alt={viewing.title}
              className="h-56 w-full rounded-xl object-cover"
            />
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
