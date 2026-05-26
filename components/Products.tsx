"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaStar } from "react-icons/fa";
import { useCart } from "./CartContext";
import usePixel from "../hooks/usePixel";
import theme from "../lib/theme";

type ProductItem = (typeof theme)["products"][number];

type ProductsProps = {
  gratinRemaining?: number;
};

export default function Products({ gratinRemaining }: ProductsProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { trackEvent } = usePixel();
  const [showAll, setShowAll] = useState(false);
  const visibleProducts = showAll ? theme.products : theme.products.slice(0, 6);

  return (
    <section id="products" className="py-20 sm:py-32 bg-white">
      <div className="container mx-auto px-6">
        <div className="mb-12 flex flex-col gap-6 rounded-[40px] border border-[#AD1457]/10 bg-[#FCE4EC]/80 p-8 shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#AD1457] mb-4">
              <span className="relative inline-block">
                Menu
                <span className="absolute bottom-0 left-0 w-32 h-1 bg-[#FFEB3B]"></span>
              </span>
            </h2>
            <p className="text-xl text-[#AD1457]/80 max-w-2xl">
              Découvrez notre menu savoureux et commandez votre gratin disponible aujourd’hui.
            </p>
            {typeof gratinRemaining === "number" ? (
              <p className="mt-4 text-lg font-semibold text-[#AD1457]">
                {gratinRemaining > 0
                  ? `Il reste ${gratinRemaining} gratin${gratinRemaining > 1 ? "s" : ""} pour aujourd’hui.`
                  : "Tous les gratins du jour sont réservés. Rejoignez-nous demain !"}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleProducts.map((product) => (
            <article
              key={product.name}
              className="rounded-2xl overflow-hidden bg-[#FCE4EC] shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="aspect-video relative overflow-hidden bg-gray-200">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={400}
                  height={300}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-[#AD1457] mb-2">{product.name}</h3>
                <p className="text-[#AD1457]/70 mb-4 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center">
                  <div className="flex gap-2 items-center">
                    {product.originalPrice && (
                      <span className="line-through text-gray-500 text-sm">{product.originalPrice}</span>
                    )}
                    <span className="text-2xl font-bold text-[#FF4081]">{product.price}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent("ViewContent", {
                        content_name: product.name,
                        content_type: "product",
                        value: Number(product.price.replace(/[^0-9]/g, "")) || 0,
                        currency: "XOF",
                        product_category: product.description,
                      });
                      addToCart(product as ProductItem);
                      trackEvent("AddToCart", {
                        content_name: product.name,
                        content_type: "product",
                        value: Number(product.price.replace(/[^0-9]/g, "")) || 0,
                        currency: "XOF",
                        quantity: 1,
                        order_type: /gratin/i.test(product.name) ? "commande" : "reservation",
                      });
                      router.push("/cart");
                    }}
                    className="inline-block bg-white text-[#AD1457] border-2 border-[#AD1457] px-4 py-2 rounded-full font-semibold hover:bg-[#AD1457] hover:text-white transition-all duration-300 text-sm"
                  >
                    Commander
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center mt-12">
          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            className="inline-block bg-linear-to-r from-[#C2185B] to-[#FF4081] hover:from-[#AD1457] hover:to-[#C2185B] text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105"
          >
            {showAll ? "Voir moins" : "Voir plus"}
          </button>
        </div>

        <div className="max-w-4xl mx-auto mt-16">
          <h3 className="text-3xl font-bold text-[#AD1457] mb-8">Ce que disent nos clients</h3>
          <div className="grid gap-6 md:grid-cols-2">
            {theme.testimonials.map((testimonial) => (
              <div key={testimonial.name} className="rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-1 text-[#FFB300]">
                    {[...Array(testimonial.rating)].map((_, index) => (
                      <FaStar key={index} />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-[#AD1457]">{testimonial.name}</span>
                </div>
                <p className="text-[#AD1457]/80">{testimonial.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
