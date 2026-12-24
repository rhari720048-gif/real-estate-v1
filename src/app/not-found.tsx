"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function NotFoundPage() {
  const router = useRouter();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 28, mass: 0.8 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 28, mass: 0.8 });

  const bgX = useTransform(smoothX, [-400, 400], [14, -14]);
  const bgY = useTransform(smoothY, [-300, 300], [10, -10]);
  const numX = useTransform(smoothX, [-400, 400], [-8, 8]);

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
      className="relative min-h-screen bg-[#0c1411] text-[#faf9f6] flex flex-col justify-between overflow-hidden selection:bg-emerald-400 selection:text-stone-950"
    >
      {/* Subtle Parallax Architectural Backdrop */}
      <motion.div
        style={{ x: bgX, y: bgY, scale: 1.06 }}
        initial={{ opacity: 0, scale: 1.12 }}
        animate={{ opacity: 0.24, scale: 1.06 }}
        transition={{ duration: 1.4, ease: CINEMATIC_EASE }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80"
          alt=""
          className="h-full w-full object-cover grayscale contrast-125"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1411] via-[#0c1411]/75 to-[#0c1411]/60"
      />

      {/* Top Editorial Bar */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
        className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-7 flex items-center justify-between text-xs tracking-[0.18em] uppercase text-stone-400"
      >
        <Link
          href="/"
          className="text-stone-200 hover:text-emerald-300 transition-colors font-medium"
        >
          GEN-Z Realty
        </Link>
        <span className="tabular-nums">Unmapped Coordinate</span>
      </motion.header>

      {/* Center Monumental Typography */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-6 my-auto py-12">
        <div className="overflow-hidden">
          <motion.div
            style={{ x: numX }}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
          >
            <h1 className="text-[clamp(5.5rem,18vw,13.5rem)] font-light tracking-[-0.06em] leading-[0.88] text-[#faf9f6] tabular-nums select-none">
              404
            </h1>
          </motion.div>
        </div>

        {/* Precision Hairline Sweep */}
        <motion.div
          initial={{ scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.95, delay: 0.2, ease: CINEMATIC_EASE }}
          className="my-7 h-px w-full bg-white/15"
        />

        {/* Asymmetric Editorial Footer */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7 overflow-hidden">
            <motion.p
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.32, ease: CINEMATIC_EASE }}
              className="text-xl sm:text-2xl font-normal tracking-tight text-stone-100"
            >
              This address isn&apos;t on our map.
            </motion.p>
            <motion.p
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.42, ease: CINEMATIC_EASE }}
              className="mt-2 text-sm text-stone-400 max-w-md leading-relaxed"
            >
              The property listing may have been sold, archived, or the route
              does not exist.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: CINEMATIC_EASE }}
            className="md:col-span-5 flex flex-wrap md:justify-end items-center gap-3"
          >
            <motion.button
              type="button"
              onClick={() => router.back()}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium tracking-wide text-stone-300 hover:border-white/35 hover:text-white cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
              Go Back
            </motion.button>

            <motion.div whileTap={{ scale: 0.97 }}>
              <Link
                href="/"
                className="group inline-flex items-center gap-2 rounded-full bg-[#faf9f6] px-5 py-2.5 text-xs font-semibold tracking-wide text-stone-950 hover:bg-emerald-300 transition-colors"
              >
                Return Home
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-6 text-[11px] tracking-widest uppercase text-stone-500">
        404 · Not Found
      </div>
    </div>
  );
}
