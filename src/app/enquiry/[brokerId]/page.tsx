"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Building2, CheckCircle2, Send } from "lucide-react";
import { LUXURY_SPRING, TactileButton } from "@/components/MotionPrimitives";

interface PublicBroker {
  id: number;
  name: string;
  businessName: string;
  phone: string;
}

interface PublicProperty {
  id: number;
  title: string;
  location: string;
  transactionType: string;
}

export default function PublicEnquiryPage() {
  const params = useParams<{ brokerId: string }>();
  const [broker, setBroker] = useState<PublicBroker | null>(null);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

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
    fetch(`/api/public/enquiry/${params.brokerId}`)
      .then(async (r) => {
        if (!r.ok) {
          setUnavailable(true);
          setLoading(false);
          return;
        }
        const d = await r.json();
        setBroker(d.broker);
        setProperties(d.properties);
        setLoading(false);
      })
      .catch(() => {
        setUnavailable(true);
        setLoading(false);
      });
  }, [params.brokerId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/public/enquiry/${params.brokerId}`, {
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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  if (unavailable || !broker) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
          <Building2 className="mx-auto h-10 w-10 text-slate-300" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">
            Enquiry Form Unavailable
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            This broker has not enabled public enquiries or the link is invalid.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={LUXURY_SPRING}
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl"
      >
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-500 text-white font-black">
            GZ
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900">
              {broker.businessName}
            </h1>
            <p className="text-xs text-slate-500">
              Property Enquiry Form • {broker.name}
            </p>
          </div>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-8 text-center space-y-3"
          >
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="text-xl font-black text-slate-900">
              Enquiry Submitted!
            </h2>
            <p className="text-sm text-slate-600">
              Thank you, {name}. {broker.name} will contact you shortly on{" "}
              {phone}.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Your Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Phone Number *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Looking to
                </label>
                <select
                  value={customerType}
                  onChange={(e) =>
                    setCustomerType(
                      e.target.value as "buyer" | "tenant" | "seller"
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="buyer">Buy Property</option>
                  <option value="tenant">Rent Property</option>
                  <option value="seller">Sell Property</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Max Budget (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  placeholder="10000000"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            {properties.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Interested Property (optional)
                </label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="">General Requirement</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.location})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Preferred Location
              </label>
              <input
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                placeholder="Anna Nagar, OMR, ECR..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Requirement Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-600">{error}</p>
            )}

            <TactileButton
              type="submit"
              disabled={submitting}
              className="w-full"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Enquiry"}
            </TactileButton>
          </form>
        )}
      </motion.div>
    </div>
  );
}
