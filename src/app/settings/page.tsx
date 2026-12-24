"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LogOut, Save } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import {
  PageWrapper,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import type { Lang } from "@/lib/i18n";

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

export default function SettingsPage() {
  const { broker, t, refreshBroker, logout } = useBroker();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState<Lang>("en");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (broker) {
      setName(broker.name);
      setBusinessName(broker.businessName);
      setPhone(broker.phone);
      setLanguage(broker.language);
    }
  }, [broker]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSavedMsg(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          businessName,
          phone,
          language,
          enquiryIntakeEnabled: false,
        }),
      });
      if (res.ok) {
        await refreshBroker();
        setSavedMsg(true);
        setTimeout(() => setSavedMsg(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="border-b border-neutral-200/80 pb-5">
          <p className="text-xs font-medium text-neutral-500">
            {t.settings.subtitle}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
            {t.settings.title}
          </h1>
        </div>

        <div className="max-w-2xl space-y-5">
          <SpringCard className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    {t.settings.name}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    {t.settings.businessName}
                  </label>
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    {t.settings.phone}
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    {t.settings.language}
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Lang)}
                    className={inputClass}
                  >
                    <option value="en">English</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {savedMsg ? (
                  <span className="text-xs font-medium text-emerald-700">
                    ✓ {t.settings.saved}
                  </span>
                ) : (
                  <span />
                )}
                <TactileButton type="submit" disabled={saving}>
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : t.settings.save}
                </TactileButton>
              </div>
            </form>
          </SpringCard>

          <SpringCard className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900">
                {t.settings.signOut}
              </p>
              <p className="text-xs text-neutral-500">
                End your current broker session on this device.
              </p>
            </div>
            <TactileButton variant="danger" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              {t.settings.signOut}
            </TactileButton>
          </SpringCard>
        </div>
      </PageWrapper>
    </AppShell>
  );
}
