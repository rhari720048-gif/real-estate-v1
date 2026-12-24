"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  Sparkles,
  Pencil,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import {
  ModalShell,
  PageWrapper,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import { formatCompactINR } from "@/lib/format";

interface Customer {
  id: number;
  name: string;
  phone: string;
  customerType: "buyer" | "seller" | "tenant";
  budgetMin: string | null;
  budgetMax: string | null;
  preferredLocation: string;
  preferredPropertyType: string;
  requirementNotes: string;
  leads?: Array<{ id: number; status: string }>;
}

interface MatchItem {
  property: {
    id: number;
    title: string;
    location: string;
    price: string;
    transactionType: string;
    propertyType: string;
  };
  matchScore: number;
  matchReasons: string[];
}

export default function CustomersPage() {
  const { t } = useBroker();
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Matching modal
  const [matchOpen, setMatchOpen] = useState(false);
  const [matchCustomer, setMatchCustomer] = useState<Customer | null>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [matchLoading, setMatchLoading] = useState(false);

  // Form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerType, setCustomerType] =
    useState<Customer["customerType"]>("buyer");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [preferredPropertyType, setPreferredPropertyType] = useState("");
  const [requirementNotes, setRequirementNotes] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter !== "all") params.set("customerType", typeFilter);

    const res = await fetch(`/api/customers?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.customers);
    }
    setLoading(false);
  }, [search, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 200);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setPhone("");
    setCustomerType("buyer");
    setBudgetMin("");
    setBudgetMax("");
    setPreferredLocation("");
    setPreferredPropertyType("");
    setRequirementNotes("");
    setError("");
    setFormOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setCustomerType(c.customerType);
    setBudgetMin(c.budgetMin ? String(Number(c.budgetMin)) : "");
    setBudgetMax(c.budgetMax ? String(Number(c.budgetMax)) : "");
    setPreferredLocation(c.preferredLocation);
    setPreferredPropertyType(c.preferredPropertyType);
    setRequirementNotes(c.requirementNotes);
    setError("");
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name,
      phone,
      customerType,
      budgetMin: budgetMin ? Number(budgetMin) : null,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      preferredLocation,
      preferredPropertyType,
      requirementNotes,
    };

    const url = editing ? `/api/customers/${editing.id}` : "/api/customers";
    const method = editing ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Failed to save");
      setSaving(false);
      return;
    }

    setSaving(false);
    setFormOpen(false);
    loadCustomers();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t.customers.deleteConfirm)) return;
    await fetch(`/api/customers/${id}`, { method: "DELETE" });
    loadCustomers();
  };

  const openMatching = async (c: Customer) => {
    setMatchCustomer(c);
    setMatchOpen(true);
    setMatchLoading(true);
    const res = await fetch(`/api/matching?customerId=${c.id}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = await res.json();
      setMatches(d.matches);
    }
    setMatchLoading(false);
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {t.customers.title}
            </h1>
            <p className="text-sm text-slate-500">{t.customers.subtitle}</p>
          </div>
          <TactileButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t.customers.add}
          </TactileButton>
        </div>

        <SpringCard className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.customers.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "buyer", "tenant", "seller"] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTypeFilter(tp)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize cursor-pointer transition-colors ${
                    typeFilter === tp
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>
        </SpringCard>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              {t.customers.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((c, idx) => (
              <SpringCard key={c.id} delay={idx * 0.04} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {c.name}
                      </h3>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-800">
                        {c.customerType}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <Phone className="h-3.5 w-3.5 text-teal-600" />
                      {c.phone}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      aria-label="Edit customer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      aria-label="Delete customer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                  {c.preferredLocation && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {c.preferredLocation}
                    </span>
                  )}
                  {(c.budgetMin || c.budgetMax) && (
                    <span className="font-semibold text-slate-800">
                      Budget: {c.budgetMin ? formatCompactINR(c.budgetMin) : "0"}{" "}
                      – {c.budgetMax ? formatCompactINR(c.budgetMax) : "Any"}
                    </span>
                  )}
                </div>

                {c.requirementNotes && (
                  <p className="mt-2.5 text-xs text-slate-500 line-clamp-2">
                    {c.requirementNotes}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {c.leads?.length ?? 0} linked lead(s)
                  </span>
                  <TactileButton
                    variant="secondary"
                    onClick={() => openMatching(c)}
                    className="!min-h-[36px] !px-3 !py-1.5 !text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                    {t.customers.matchProperties}
                  </TactileButton>
                </div>
              </SpringCard>
            ))}
          </div>
        )}

        {/* Add/Edit Customer Modal */}
        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={editing ? "Edit Customer" : t.customers.add}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Name *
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
                  Phone *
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
                  Customer Type
                </label>
                <select
                  value={customerType}
                  onChange={(e) =>
                    setCustomerType(e.target.value as Customer["customerType"])
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="buyer">Buyer</option>
                  <option value="tenant">Tenant</option>
                  <option value="seller">Seller</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Preferred Property Type
                </label>
                <select
                  value={preferredPropertyType}
                  onChange={(e) => setPreferredPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="">Any</option>
                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="house">House</option>
                  <option value="plot">Plot</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Min Budget (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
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
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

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
                value={requirementNotes}
                onChange={(e) => setRequirementNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-600">{error}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <TactileButton
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                {t.common.cancel}
              </TactileButton>
              <TactileButton type="submit" disabled={saving}>
                {saving ? "..." : t.common.save}
              </TactileButton>
            </div>
          </form>
        </ModalShell>

        {/* Property Matching Modal */}
        <ModalShell
          open={matchOpen}
          onClose={() => setMatchOpen(false)}
          title={`${t.customers.matchingTitle} — ${matchCustomer?.name ?? ""}`}
          maxWidth="max-w-xl"
        >
          {matchLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {t.common.loading}
            </p>
          ) : matches.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              {t.customers.noMatches}
            </p>
          ) : (
            <div className="space-y-3">
              {matches.map((m) => (
                <div
                  key={m.property.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {m.property.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {m.property.location} •{" "}
                        <span className="font-bold text-teal-800">
                          {formatCompactINR(m.property.price)}
                        </span>
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
                      {m.matchScore}% Match
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {m.matchReasons.map((r) => (
                      <span
                        key={r}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200"
                      >
                        ✓ {r}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ModalShell>
      </PageWrapper>
    </AppShell>
  );
}
