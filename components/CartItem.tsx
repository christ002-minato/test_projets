"use client";

import { motion } from "framer-motion";
import { HiMinus, HiPlus, HiTrash } from "react-icons/hi";
import type { CartItem as CartItemType } from "./CartContext";

type CartItemProps = {
  item: CartItemType;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export default function CartItem({ item, onQuantityChange, onRemove }: CartItemProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="rounded-4xl border border-[#AD1457]/10 bg-[#FCE4EC] p-4 shadow-sm"
    >
      <div className="flex gap-4">
        <div className="h-24 w-24 overflow-hidden rounded-3xl bg-[#fff8f9] border border-[#AD1457]/10">
          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[#AD1457]">{item.name}</h3>
              <p className="text-sm text-[#6b1f47]/80">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="rounded-full border border-[#AD1457]/15 p-2 text-[#AD1457] transition hover:bg-[#AD1457]/10"
              aria-label={`Supprimer ${item.name}`}
            >
              <HiTrash size={18} />
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#AD1457]/10 bg-white px-3 py-2 shadow-sm">
              <button
                type="button"
                onClick={() => onQuantityChange(item.quantity - 1)}
                className="rounded-full p-1 text-[#AD1457] transition hover:bg-[#AD1457]/10"
              >
                <HiMinus size={16} />
              </button>
              <span className="min-w-[2rem] text-center text-sm font-semibold text-[#AD1457]">{item.quantity}</span>
              <button
                type="button"
                onClick={() => onQuantityChange(item.quantity + 1)}
                className="rounded-full p-1 text-[#AD1457] transition hover:bg-[#AD1457]/10"
              >
                <HiPlus size={16} />
              </button>
            </div>
            <div className="rounded-3xl bg-[#fff5f8] px-4 py-2 text-sm font-semibold text-[#AD1457]">
              {item.quantity} x {item.price}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
