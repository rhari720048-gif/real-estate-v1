"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDict, type Lang } from "@/lib/i18n";

export interface BrokerProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  language: Lang;
  enquiryIntakeEnabled: boolean;
}

interface BrokerContextValue {
  broker: BrokerProfile | null;
  loading: boolean;
  lang: Lang;
  t: ReturnType<typeof getDict>;
  refreshBroker: () => Promise<void>;
  setLanguageLocal: (lang: Lang) => Promise<void>;
  logout: () => Promise<void>;
}

const BrokerContext = createContext<BrokerContextValue | null>(null);

export function BrokerProvider({ children }: { children: ReactNode }) {
  const [broker, setBroker] = useState<BrokerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const isPublicRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/enquiry" ||
    pathname.startsWith("/enquiry/");

  const refreshBroker = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBroker(data.broker);
      } else {
        setBroker(null);
      }
    } catch {
      setBroker(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBroker();
  }, [refreshBroker]);

  useEffect(() => {
    if (!loading && !broker && !isPublicRoute) {
      router.replace("/login");
    }
  }, [loading, broker, isPublicRoute, router]);

  const setLanguageLocal = async (newLang: Lang) => {
    if (!broker) return;
    setBroker({ ...broker, language: newLang });
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: broker.name,
        phone: broker.phone,
        businessName: broker.businessName,
        language: newLang,
        enquiryIntakeEnabled: broker.enquiryIntakeEnabled,
      }),
    });
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setBroker(null);
    router.replace("/login");
  };

  const lang: Lang = broker?.language === "ta" ? "ta" : "en";
  const t = getDict(lang);

  return (
    <BrokerContext.Provider
      value={{
        broker,
        loading,
        lang,
        t,
        refreshBroker,
        setLanguageLocal,
        logout,
      }}
    >
      {children}
    </BrokerContext.Provider>
  );
}

export function useBroker() {
  const ctx = useContext(BrokerContext);
  if (!ctx) throw new Error("useBroker must be used within BrokerProvider");
  return ctx;
}
