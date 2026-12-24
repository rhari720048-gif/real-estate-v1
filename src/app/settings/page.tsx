"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Copy, Check, LogOut, Save, Globe } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import {
  PageWrapper,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import type { Lang } from "@/lib/i18n";

export default function SettingsPage() {
  const { broker, t, refreshBroker, logout } = useBroker();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState<Lang>("en");
  const [enquiryIntakeEnabled, setEnquiryIntakeEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (broker) {
      setName(broker.name);
      setBusinessName(broker.businessName);
      setPhone(broker.phone);
      setLanguage(broker.language);
      setEnquiryIntakeEnabled(broker.enquiryIntakeEnabled);
    }
  }, [broker]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        businessName,
        phone,
        language,
        enquiryIntakeEnabled,
      }),
    });
    setSaving(false);
    if (res.ok) {
      await refreshBroker();
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    }
  };

  const shareUrl =
    typeof window !== "undefined" && broker
      ? `${window.location.origin}/enquiry/${broker.id}`
      : "";

  const copyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell>
      <PageWrapper>
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {t.settings.title}
          </h1>
          <p className="text-sm text-slate-500">{t.settings.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SpringCard className="p-6 lg:col-span-2">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.settings.name}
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
                    {t.settings.businessName}
                  </label>
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.settings.phone}
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.settings.language}
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Lang)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                  >
                    <option value="en">English</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {t.settings.enquiryToggle}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.settings.enquiryDesc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={enquiryIntakeEnabled}
                  onChange={(e) => setEnquiryIntakeEnabled(e.target.checked)}
                  className="h-5 w-5 accent-teal-700 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {savedMsg ? (
                  <span className="text-xs font-bold text-emerald-700">
                    ✓ {t.settings.saved}
                  </span>
                ) : (
                  <span />
                )}
                <TactileButton type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "..." : t.settings.save}
                </TactileButton>
              </div>
            </form>
          </SpringCard>

          <div className="space-y-4">
            <SpringCard className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Globe className="h-4 w-4 text-teal-700" />
                Public Enquiry Link
              </div>
              <p className="text-xs text-slate-500">
                Share this link on WhatsApp or your website. Submissions
                automatically create a Customer &amp; Lead!
              </p>
              <div className="rounded-xl bg-slate-100 p-2.5 text-xs font-mono text-slate-700 break-all">
                {shareUrl || "Loading..."}
              </div>
              <TactileButton
                variant="secondary"
                onClick={copyLink}
                className="w-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    {t.settings.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    {t.settings.copyLink}
                  </>
                )}
              </TactileButton>
            </SpringCard>

            <SpringCard className="p-6">
              <TactileButton
                variant="danger"
                onClick={logout}
                className="w-full"
              >
                <LogOut className="h-4 w-4" />
                {t.settings.signOut}
              </TactileButton>
            </SpringCard>
          </div>
        </div>
      </PageWrapper>
    </AppShell>
  );
}
