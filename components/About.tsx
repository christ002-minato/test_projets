import Image from "next/image";
import theme from "../lib/theme";

export default function About() {
  return (
    <section id="about" className="py-20 sm:py-32 bg-[#FCE4EC]">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#AD1457] mb-6">
              <span className="relative inline-block">
                {theme.aboutTitle}
                <span className="absolute bottom-0 left-0 w-20 h-1 bg-[#FFEB3B]"></span>
              </span>
            </h2>
            <p className="text-lg text-[#AD1457]/80 mb-6">
              {theme.aboutDescription1}
            </p>
            <p className="text-lg text-[#AD1457]/80 mb-8">
              {theme.aboutDescription2}
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {theme.aboutStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-bold text-[#FF4081]">{stat.number}</div>
                  <div className="text-[#AD1457]/70 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={theme.aboutImage}
                alt="Audelia"
                width={500}
                height={500}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 w-4/5 h-4/5 bg-[#FF4081]/20 rounded-2xl -z-10" />
            <div className="absolute -top-6 -left-6 w-3/5 h-3/5 bg-[#FFEB3B]/10 rounded-2xl -z-10" />
          </div>
        </div>
      </div>
    </section>
  );
}
