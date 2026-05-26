import Image from "next/image";
import theme from "../lib/theme";

export default function Event() {
  return (
    <section id="event" className="py-20 sm:py-32 bg-[#FCE4EC]">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#AD1457] mb-6">
              {theme.eventTitle}
            </h2>
            <p className="text-lg text-[#AD1457]/80 mb-6">
              {theme.eventDescription1}
            </p>
            <p className="text-lg text-[#AD1457]/80 mb-8">
              {theme.eventDescription2}
            </p>
            <a
              href={`mailto:${theme.email}`}
              className="inline-block bg-linear-to-r from-[#C2185B] to-[#FF4081] hover:from-[#AD1457] hover:to-[#C2185B] text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Organiser un événement →
            </a>
          </div>

          <div className="relative">
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={theme.eventImage}
                alt="Événements traiteur"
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
