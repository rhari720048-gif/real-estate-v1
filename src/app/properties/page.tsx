"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  MapPin,
  Plus,
  Search,
  BedDouble,
  Maximize2,
  Pencil,
  Trash2,
  Eye,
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

interface Property {
  id: number;
  title: string;
  propertyType: "apartment" | "villa" | "plot" | "commercial" | "house";
  transactionType: "sale" | "rent";
  price: string;
  location: string;
  area: string;
  bedrooms: number | null;
  description: string;
  photos: string[];
  status: "available" | "sold" | "rented";
}

const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";

export default function PropertiesPage() {
  const { t } = useBroker();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [txFilter, setTxFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [viewing, setViewing] = useState<Property | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Form fields
  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] = useState<Property["propertyType"]>("apartment");
  const [transactionType, setTransactionType] = useState<Property["transactionType"]>("sale");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [status, setStatus] = useState<Property["status"]>("available");

  const loadProperties = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (txFilter !== "all") params.set("transactionType", txFilter);

    const res = await fetch(`/api/properties?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.properties);
    }
    setLoading(false);
  }, [search, statusFilter, txFilter]);

  useEffect(() => {
    const timer = setTimeout(loadProperties, 200);
    return () => clearTimeout(timer);
  }, [loadProperties]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setPropertyType("apartment");
    setTransactionType("sale");
    setPrice("");
    setLocation("");
    setArea("");
    setBedrooms("");
    setDescription("");
    setPhotoUrl("");
    setStatus("available");
    setError("");
    setFormOpen(true);
  };

  const openEdit = (p: Property) => {
    setEditing(p);
    setTitle(p.title);
    setPropertyType(p.propertyType);
    setTransactionType(p.transactionType);
    setPrice(String(Number(p.price)));
    setLocation(p.location);
    setArea(p.area);
    setBedrooms(p.bedrooms != null ? String(p.bedrooms) : "");
    setDescription(p.description);
    setPhotoUrl(p.photos?.[0] ?? "");
    setStatus(p.status);
    setError("");
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title,
      propertyType,
      transactionType,
      price: Number(price),
      location,
      area,
      bedrooms: bedrooms ? Number(bedrooms) : null,
      description,
      photos: photoUrl.trim() ? [photoUrl.trim()] : [],
      status,
    };

    const url = editing ? `/api/properties/${editing.id}` : "/api/properties";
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
    loadProperties();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t.properties.deleteConfirm)) return;
    await fetch(`/api/properties/${id}`, { method: "DELETE" });
    loadProperties();
  };

  const statusBadge = (s: Property["status"]) => {
    if (s === "available") return "bg-emerald-100 text-emerald-800";
    if (s === "sold") return "bg-slate-200 text-slate-700";
    return "bg-sky-100 text-sky-800";
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {t.properties.title}
            </h1>
            <p className="text-sm text-slate-500">{t.properties.subtitle}</p>
          </div>
          <TactileButton onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t.properties.add}
          </TactileButton>
        </div>

        {/* Search & Filters */}
        <SpringCard className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.properties.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "available", "sold", "rented"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
              {(["all", "sale", "rent"] as const).map((tx) => (
                <button
                  key={tx}
                  type="button"
                  onClick={() => setTxFilter(tx)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize cursor-pointer transition-colors ${
                    txFilter === tx
                      ? "bg-sky-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tx === "all" ? "Sale & Rent" : tx}
                </button>
              ))}
            </div>
          </div>
        </SpringCard>

        {/* Property Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <Building2 className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              {t.properties.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p, idx) => (
              <SpringCard
                key={p.id}
                delay={idx * 0.04}
                className="overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full bg-slate-100">
                  <img
                    src={p.photos?.[0] || DEFAULT_PHOTO}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase shadow-xs ${statusBadge(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                    <span className="rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-bold uppercase text-white backdrop-blur-sm">
                      {p.transactionType}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-lg font-black text-teal-800">
                    {formatCompactINR(p.price)}
                    {p.transactionType === "rent" ? (
                      <span className="text-xs font-semibold text-slate-500">
                        {" "}
                        /mo
                      </span>
                    ) : null}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 line-clamp-1">
                    {p.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                    <span className="truncate">{p.location}</span>
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-slate-600">
                    {p.area && (
                      <span className="flex items-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                        {p.area}
                      </span>
                    )}
                    {p.bedrooms != null && (
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                        {p.bedrooms} {t.properties.bedrooms}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setViewing(p)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.common.viewDetails}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label="Edit property"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        aria-label="Delete property"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </SpringCard>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={editing ? "Edit Property" : t.properties.add}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Property Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Skyline 3BHK Apartment"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value as Property["propertyType"])
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="house">Independent House</option>
                  <option value="plot">Plot / Land</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Transaction
                </label>
                <select
                  value={transactionType}
                  onChange={(e) =>
                    setTransactionType(
                      e.target.value as Property["transactionType"]
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="sale">Sale</option>
                  <option value="rent">Rent</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="9500000"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as Property["status"])
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Location *
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Anna Nagar, Chennai"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Area (sq.ft)
                </label>
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="1680 sq.ft"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Bedrooms (optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  placeholder="3"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Photo URL (optional)
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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

        {/* Property Details Modal */}
        <ModalShell
          open={!!viewing}
          onClose={() => setViewing(null)}
          title={viewing?.title ?? "Property Details"}
          maxWidth="max-w-xl"
        >
          {viewing && (
            <div className="space-y-4">
              <img
                src={viewing.photos?.[0] || DEFAULT_PHOTO}
                alt={viewing.title}
                className="h-56 w-full rounded-2xl object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-2xl font-black text-teal-800">
                  {formatCompactINR(viewing.price)}
                </p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusBadge(
                    viewing.status
                  )}`}
                >
                  {viewing.status}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-teal-600" />
                {viewing.location}
              </p>
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <div>
                  <span className="text-slate-400 block">Type</span>
                  <span className="capitalize">{viewing.propertyType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Area</span>
                  <span>{viewing.area || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Bedrooms</span>
                  <span>{viewing.bedrooms ?? "—"}</span>
                </div>
              </div>
              {viewing.description && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  {viewing.description}
                </p>
              )}
            </div>
          )}
        </ModalShell>
      </PageWrapper>
    </AppShell>
  );
}
