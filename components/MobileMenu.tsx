"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { HiArrowLeft, HiChevronRight, HiShoppingBag } from "react-icons/hi";

type MobileMenuProps = {
  onClose: () => void;
};

const mobileLinks = [
  { label: "Accueil", href: "#hero" },
  { label: "Menu", href: "#products" },
  { label: "À propos", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function MobileMenu({ onClose }: MobileMenuProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[80] md:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      aria-modal="true"
      role="dialog"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#120b0a]/72"
        aria-label="Fermer le menu"
        onClick={onClose}
      />

      <motion.aside
        className="absolute right-0 top-3 h-[calc(100dvh-1.5rem)] w-[88vw] max-w-[420px] overflow-hidden rounded-l-[28px] bg-white text-[#161211] shadow-[-24px_0_70px_rgba(18,11,10,0.28)]"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex h-full flex-col">
          <button
            type="button"
            onClick={onClose}
            className="flex h-16 items-center gap-3 border-b border-[#161211]/10 px-6 text-[15px] font-medium text-[#161211] transition-colors hover:text-[#AD1457]"
          >
            <HiArrowLeft size={22} aria-hidden="true" />
            <span>Retour</span>
          </button>

          <div className="border-b border-[#161211]/10 px-6 py-3">
            <a
              href="/cart"
              onClick={onClose}
              className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#AD1457] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#C2185B]"
            >
              <HiShoppingBag size={18} aria-hidden="true" />
              <span>Panier</span>
            </a>
          </div>

          <nav className="flex flex-1 flex-col justify-center px-6 py-8">
            {mobileLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={onClose}
                className="group flex min-h-20 items-center justify-between border-b border-[#161211]/8 text-[clamp(1.7rem,8vw,2.55rem)] font-semibold leading-none tracking-normal text-[#161211] transition-colors hover:text-[#AD1457]"
              >
                <span>{link.label}</span>
                <HiChevronRight
                  size={22}
                  aria-hidden="true"
                  className="text-[#161211]/28 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#AD1457]"
                />
              </a>
            ))}
          </nav>
        </div>
      </motion.aside>
    </motion.div>
  );
}
