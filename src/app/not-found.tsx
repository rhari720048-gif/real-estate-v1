"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Home } from "lucide-react";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function NotFoundPage() {
  const router = useRouter();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 200, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 200, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [-180, 180], [3, -3]);
  const rotateY = useTransform(smoothX, [-180, 180], [-4, 4]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="min-h-screen bg-[#faf9f6] text-stone-900 flex items-center justify-center px-4 py-10 selection:bg-emerald-900 selection:text-white"
    >
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: LUXURY_EASE }}
        className="w-full max-w-md rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 text-center shadow-[0_16px_44px_-18px_rgba(28,25,23,0.12)]"
      >
        {/* Minimal Animated Architectural Wireframe */}
        <div className="mx-auto mb-4 flex justify-center">
          <svg
            viewBox="0 0 180 88"
            className="w-36 h-auto overflow-visible"
            aria-hidden="true"
          >
            <motion.line
              x1="20"
              y1="76"
              x2="160"
              y2="76"
              stroke="#d6d3d1"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
            />
            <motion.path
              d="M58 76 V42 L90 18 L122 42 V76"
              fill="none"
              stroke="#064e3b"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: LUXURY_EASE }}
            />
            <motion.path
              d="M82 76 V54 H98 V76"
              fill="none"
              stroke="#78716c"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.3, ease: LUXURY_EASE }}
            />
            <motion.circle
              cx="90"
              cy="18"
              r="3"
              fill="#059669"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 18 }}
            />
            <motion.circle
              cx="90"
              cy="18"
              r="10"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.2"
              initial={{ scale: 0.4, opacity: 0.7 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut", delay: 0.6 }}
            />
          </svg>
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 mb-1">
          Error 404
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-stone-500 leading-relaxed">
          This listing or page may have moved or doesn&apos;t exist.
        </p>

        <div className="mt-6 flex items-center justify-center gap-2.5">
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              Back to Home
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => router.back()}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
