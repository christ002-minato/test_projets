"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { HiMenu, HiX, HiShoppingBag } from "react-icons/hi";
import Image from "next/image";
import MobileMenu from "./MobileMenu";
import { useCart } from "./CartContext";
import theme from "../lib/theme";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { cartCount } = useCart();

  return (
    <header className="fixed w-full bg-[#FCE4EC]/90 backdrop-blur-sm z-50 py-4 border-b border-[#AD1457]/10">
      <nav className="container mx-auto px-6 flex justify-between items-center">
        <a href="#hero" className="flex items-center gap-2">
          <Image
            src={theme.logo}
            alt={theme.brand}
            width={32}
            height={32}
            className="h-8 w-auto rounded-lg"
          />
        </a>

        <div className="hidden md:flex space-x-8">
          {theme.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[#AD1457] font-medium hover:text-[#FF4081] transition-colors relative group"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#FFEB3B] group-hover:w-full transition-all duration-300"></span>
            </a>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <Link href="/cart" className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#AD1457] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#C2185B]">
            <HiShoppingBag size={20} />
            <span>{cartCount}</span>
          </Link>
          <button
            type="button"
            className="md:hidden text-[#AD1457] hover:text-[#FF4081]"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? <MobileMenu onClose={() => setOpen(false)} /> : null}
      </AnimatePresence>
    </header>
  );
}
