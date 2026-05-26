import Image from "next/image";
import theme from "../lib/theme";

export default function Signature() {
  return (
    <section
      id="signature"
      className="relative overflow-hidden py-20 sm:py-32 bg-[#2A1410] text-[#FCE4EC]"
      style={{
        backgroundImage: `linear-gradient(rgba(42,20,16,0.9), rgba(42,20,16,0.9))`,
      }}
    >
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#FCE4EC] mb-6">
            <span className="relative inline-block">
              {theme.signatureTitle}
              <span className="absolute bottom-0 left-0 w-48 h-1 bg-[#FFEB3B]"></span>
            </span>
          </h2>
          <p className="text-xl text-[#FCE4EC]/90">
            {theme.signatureSubtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {theme.signatures.map((sig) => (
            <div
              key={sig.name}
              className="bg-[#FCE4EC]/10 backdrop-blur-sm rounded-2xl p-8 border border-[#FFEB3B]/30 hover:border-[#FFEB3B]/60 transition-all duration-300"
            >
              <div className="w-32 h-32 bg-gradient-to-br from-[#FFEB3B]/20 to-[#FF4081]/20 rounded-lg mx-auto mb-6 flex items-center justify-center overflow-hidden">
                <Image
                  src={sig.image}
                  alt={sig.name}
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-2xl font-bold text-[#FCE4EC] mb-4">{sig.name}</h3>
              <p className="text-[#FCE4EC]/80 mb-6">{sig.description}</p>
              <div className="text-[#FFEB3B] font-bold text-lg">{sig.badge}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
