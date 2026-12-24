"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Home } from "lucide-react";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: LUXURY_EASE,
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.38, ease: LUXURY_EASE },
  },
};

export default function NotFoundPage() {
  const router = useRouter();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24, mass: 0.55 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24, mass: 0.55 });

  const rotateX = useTransform(smoothY, [-200, 200], [4, -4]);
  const rotateY = useTransform(smoothX, [-200, 200], [-5, 5]);
  const svgX = useTransform(smoothX, [-200, 200], [-4, 4]);
  const svgY = useTransform(smoothY, [-200, 200], [-3, 3]);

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
        style={{ rotateX, rotateY, transformPerspective: 950 }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 text-center shadow-[0_20px_50px_-20px_rgba(28,25,23,0.14)]"
      >
        {/* Minimal Animated Architectural Wireframe */}
        <motion.div
          style={{ x: svgX, y: svgY }}
          whileHover={{ scale: 1.04 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="mx-auto mb-5 flex justify-center"
        >
          <svg
            viewBox="0 0 180 92"
            className="w-40 h-auto overflow-visible"
            aria-hidden="true"
          >
            {/* Ground Baseline */}
            <motion.line
              x1="18"
              y1="78"
              x2="162"
              y2="78"
              stroke="#d6d3d1"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: LUXURY_EASE }}
            />

            {/* Main House Frame */}
            <motion.path
              d="M56 78 V42 L90 16 L124 42 V78"
              fill="none"
              stroke="#064e3b"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: LUXURY_EASE }}
            />

            {/* Roof Overhang */}
            <motion.path
              d="M48 48 L90 16 L132 48"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.28, ease: LUXURY_EASE }}
            />

            {/* Doorway */}
            <motion.path
              d="M82 78 V55 H98 V78"
              fill="none"
              stroke="#78716c"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.42, ease: LUXURY_EASE }}
            />

            {/* Apex Pin + Dual Survey Ripples */}
            <motion.circle
              cx="90"
              cy="16"
              r="3"
              fill="#059669"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.55,
                type: "spring",
                stiffness: 340,
                damping: 16,
              }}
            />
            <motion.circle
              cx="90"
              cy="16"
              r="11"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.2"
              initial={{ scale: 0.35, opacity: 0.75 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{
                repeat: Infinity,
                duration: 2.2,
                ease: "easeOut",
                delay: 0.65,
              }}
            />
            <motion.circle
              cx="90"
              cy="16"
              r="11"
              fill="none"
              stroke="#34d399"
              strokeWidth="1"
              initial={{ scale: 0.35, opacity: 0.6 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{
                repeat: Infinity,
                duration: 2.2,
                ease: "easeOut",
                delay: 1.75,
              }}
            />
          </svg>
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-emerald-900 mb-2"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
          Error 404
        </motion.p>

        <motion.h1
          variants={itemVariants}
          className="text-2xl font-semibold tracking-tight text-stone-900"
        >
          Page not found
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mt-2 text-sm text-stone-500 leading-relaxed"
        >
          This listing or page may have moved or doesn&apos;t exist.
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="mt-6 flex items-center justify-center gap-2.5"
        >
          <motion.div
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
          >
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-emerald-800 transition-colors"
            >
              <Home className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
              Back to Home
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => router.back()}
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Go Back
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
