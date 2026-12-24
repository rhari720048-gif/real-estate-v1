"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  MapPin,
  BedDouble,
  Maximize2,
  CheckCircle2,
  Send,
  ArrowRight,
  Phone,
} from "lucide-react";
import { TactileButton, SMOOTH_EASE } from "@/components/MotionPrimitives";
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
  photos: string[];
}

const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";

export function PublicPortal() {
  const [broker, setBroker] = useState<PublicBroker | null>(null);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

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

  const selectProperty = (id: number) => {
    setPropertyId(String(id));
    setSubmitted(false);
    document.getElementById("enquiry-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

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

    setSubmitting(false);
    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Failed to submit enquiry");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-neutral-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white font-bold text-xs">
              GZ
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-900 leading-tight">
                {broker?.businessName ?? "GEN-Z Realty"}
              </p>
              {broker?.phone && (
                <p className="text-[11px] text-neutral-500 flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {broker.phone}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#enquiry-form"
              className="hidden sm:inline-flex items-center rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Send Enquiry
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              Broker Login
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: SMOOTH_EASE }}
          className="max-w-2xl space-y-3"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            Verified Properties · Direct Broker Assistance
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900">
            Find your next home or commercial space.
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Browse available listings below or submit your requirement directly.
            Our team will get back to you with matching options and schedule a site visit.
          </p>
        </motion.section>

        {/* Available Properties Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-900">
              Available Properties
            </h2>
            <span className="text-xs text-neutral-500">
              {properties.length} listing(s)
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-xl bg-neutral-200/70"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col"
                >
                  <div className="relative h-44 bg-neutral-100">
                    <img
                      src={p.photos?.[0] || DEFAULT_PHOTO}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-medium uppercase text-neutral-800 shadow-xs">
                      For {p.transactionType}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-lg font-semibold text-neutral-900 tabular-nums">
                      {formatCompactINR(p.price)}
                      {p.transactionType === "rent" ? (
                        <span className="text-xs font-normal text-neutral-500">
                          {" "}
                          /mo
                        </span>
                      ) : null}
                    </p>
                    <h3 className="mt-1 text-sm font-medium text-neutral-900 line-clamp-1">
                      {p.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                      <span className="truncate">{p.location}</span>
                    </p>

                    <div className="mt-3 flex items-center gap-4 text-xs text-neutral-600">
                      {p.area && (
                        <span className="flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-neutral-400" />
                          {p.area}
                        </span>
                      )}
                      {p.bedrooms != null && (
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-neutral-400" />
                          {p.bedrooms} Beds
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-4">
                      <TactileButton
                        variant="secondary"
                        onClick={() => selectProperty(p.id)}
                        className="w-full"
                      >
                        Enquire About This
                      </TactileButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Direct Customer Enquiry Form */}
        <section id="enquiry-form" className="scroll-mt-20">
          <div className="mx-auto max-w-2xl rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,24,40,0.05)]">
            <div className="mb-6 border-b border-neutral-100 pb-4">
              <h2 className="text-lg font-semibold text-neutral-900">
                Submit Your Property Requirement
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                No account needed. Tell us what you are looking for and we will call you back.
              </p>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="text-base font-semibold text-neutral-900">
                  Enquiry Received
                </h3>
                <p className="text-xs text-neutral-600">
                  Thank you, {name}. {broker?.name ?? "Our broker"} will contact you shortly on {phone}.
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
                  Submit Another Enquiry
                </TactileButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      Your Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Arjun Krishnan"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98401 23456"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      I am looking to
                    </label>
                    <select
                      value={customerType}
                      onChange={(e) =>
                        setCustomerType(
                          e.target.value as "buyer" | "tenant" | "seller"
                        )
                      }
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
                    >
                      <option value="buyer">Buy a Property</option>
                      <option value="tenant">Rent a Property</option>
                      <option value="seller">Sell My Property</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      Max Budget (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(e.target.value)}
                      placeholder="10000000"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      Interested Property (optional)
                    </label>
                    <select
                      value={propertyId}
                      onChange={(e) => setPropertyId(e.target.value)}
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
                    >
                      <option value="">Any matching property</option>
                      {properties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                      Preferred Location
                    </label>
                    <input
                      value={preferredLocation}
                      onChange={(e) => setPreferredLocation(e.target.value)}
                      placeholder="Anna Nagar, OMR, ECR..."
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    Requirement Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="3BHK, covered parking, ready to move..."
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 border border-red-200">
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
    </div>
  );
}
