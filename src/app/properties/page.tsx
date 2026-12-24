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
import { PageHeader } from "@/components/PageHeader";
import { useBroker } from "@/context/BrokerContext";
import {
  DrawerShell,
  ModalShell,
  PageWrapper,
  SkeletonBlock,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";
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

const inputClass =
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

export default function PropertiesPage() {
  const { t } = useBroker();
  const { toast } = useToast();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [txFilter, setTxFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [viewing, setViewing] = useState<Property | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("new") === "1") {
        openCreate();
      }
    }
  }, []);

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
    if (saving) return;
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

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to save property");
        toast(d.error ?? "Failed to save property", "error");
        return;
      }

      toast(editing ? "Property updated" : "Property added");
      setFormOpen(false);
      await loadProperties();
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: number, newStatus: Property["status"]) => {
    if (busyId === id) return;
    setBusyId(id);
    try {
      await fetch(`/api/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      toast(`Property marked ${newStatus}`);
      await loadProperties();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (busyId === id) return;
    if (!window.confirm(t.properties.deleteConfirm)) return;
    setBusyId(id);
    try {
      await fetch(`/api/properties/${id}`, { method: "DELETE" });
      toast("Property deleted", "info");
      await loadProperties();
    } finally {
      setBusyId(null);
    }
  };

  const statusDot = (s: Property["status"]) => {
    if (s === "available") return "bg-emerald-500";
    if (s === "rented") return "bg-amber-500";
    return "bg-stone-400";
  };

  return (
    <AppShell>
      <PageWrapper>
        <PageHeader
          title={t.properties.title}
          subtitle={t.properties.subtitle}
          action={
            <TactileButton onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              {t.properties.add}
            </TactileButton>
          }
        />

        {/* Search & Filters */}
        <SpringCard className="p-3.5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.properties.searchPlaceholder}
                className="w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-9 pr-3.5 py-2 text-xs text-stone-900 outline-none focus:border-emerald-800 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["all", "available", "sold", "rented"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-emerald-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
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
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                    txFilter === tx
                      ? "bg-emerald-900 text-white"
                      : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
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
              <SkeletonBlock key={i} className="h-72" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <Building2 className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-3 text-xs font-medium text-stone-500">
              {t.properties.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p, idx) => (
              <SpringCard
                key={p.id}
                delay={idx * 0.03}
                className="group overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full bg-stone-100 overflow-hidden">
                  <img
                    src={p.photos?.[0] || DEFAULT_PHOTO}
                    alt={p.title}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-medium capitalize text-stone-800 shadow-xs">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusDot(
                          p.status
                        )}`}
                      />
                      {p.status}
                    </span>
                    <span className="rounded-md bg-emerald-950/85 px-2 py-0.5 text-[11px] font-medium uppercase text-white">
                      {p.transactionType}
                    </span>
                  </div>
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
                        {p.bedrooms} {t.properties.bedrooms}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-stone-100 gap-2">
                    <button
                      type="button"
                      onClick={() => setViewing(p)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-900 hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.common.viewDetails}
                    </button>
                    <div className="flex items-center gap-1">
                      <select
                        disabled={busyId === p.id}
                        value={p.status}
                        onChange={(e) =>
                          handleStatusChange(
                            p.id,
                            e.target.value as Property["status"]
                          )
                        }
                        aria-label="Quick status change"
                        className="rounded-md border border-stone-200 bg-stone-50 px-1.5 py-1 text-[11px] font-medium text-stone-700 outline-none focus:border-emerald-800 disabled:opacity-50"
                      >
                        <option value="available">Available</option>
                        <option value="sold">Sold</option>
                        <option value="rented">Rented</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label="Edit property"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => handleDelete(p.id)}
                        aria-label="Delete property"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Property Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Skyline 3BHK Apartment"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value as Property["propertyType"])
                  }
                  className={inputClass}
                >
                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="house">Independent House</option>
                  <option value="plot">Plot / Land</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Transaction
                </label>
                <select
                  value={transactionType}
                  onChange={(e) =>
                    setTransactionType(
                      e.target.value as Property["transactionType"]
                    )
                  }
                  className={inputClass}
                >
                  <option value="sale">Sale</option>
                  <option value="rent">Rent</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="9500000"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as Property["status"])
                  }
                  className={inputClass}
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Location *
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Anna Nagar, Chennai"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Area (sq.ft)
                </label>
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="1680 sq.ft"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Bedrooms (optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  placeholder="3"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Photo URL (optional)
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <TactileButton
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                {t.common.cancel}
              </TactileButton>
              <TactileButton type="submit" disabled={saving}>
                {saving ? "Saving..." : t.common.save}
              </TactileButton>
            </div>
          </form>
        </ModalShell>

        {/* Property Details Drawer */}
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-2xl font-semibold text-stone-900 tabular-nums">
                  {formatCompactINR(viewing.price)}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium capitalize text-stone-700">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusDot(
                      viewing.status
                    )}`}
                  />
                  {viewing.status}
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
            </div>
          )}
        </DrawerShell>
      </PageWrapper>
    </AppShell>
  );
}
