"use client";

import theme from "../lib/theme";

type HeroProps = {
  onOrder: () => void;
  loading?: boolean;
};

export default function Hero({ onOrder, loading }: HeroProps) {
  return (
    <section id="hero" className="relative h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        preload="metadata"
      >
        <source src={theme.heroVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 z-10" />

      {/* Content */}
      <div className="container mx-auto px-6 relative z-20">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-[#FCE4EC] mb-6 drop-shadow-lg animate-fadeInUp">
            {theme.heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-[#FCE4EC]/90 mb-10 whitespace-pre-line leading-relaxed animate-fadeInUp animation-delay-200">
            {theme.heroSubtitle}
          </p>
          <div className="animate-fadeInUp animation-delay-400 text-left">
            <button
              type="button"
              onClick={onOrder}
              disabled={loading}
              className="inline-flex items-center justify-center bg-linear-to-r from-[#C2185B] to-[#FF4081] hover:from-[#AD1457] hover:to-[#C2185B] text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Chargement..." : "Commander le gratin"}
            </button>
          </div>
        </div>
      </div>

      {/* Wave decoration */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden z-30">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="relative block w-full h-16">
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            fill="#FAF6F2"
          ></path>
        </svg>
      </div>
    </section>
  );
}
