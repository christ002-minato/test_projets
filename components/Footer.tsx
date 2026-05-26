import Image from "next/image";
import { FaInstagram, FaFacebook, FaTiktok, FaPhone, FaEnvelope, FaTruck } from "react-icons/fa";
import theme from "../lib/theme";

export default function Footer() {
  return (
    <footer className="bg-[#AD1457] text-[#FCE4EC] py-12">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Image
                src={theme.logo}
                alt={theme.brand}
                width={32}
                height={32}
                className="h-8 w-auto rounded-lg"
              />
            </h3>
            <p className="text-[#FCE4EC]/70 mb-6">
              {theme.companyDescription}
            </p>
            <div className="flex space-x-4">
              <a
                href={theme.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FCE4EC]/70 hover:text-[#FFEB3B] text-xl transition-colors"
              >
                <FaInstagram />
              </a>
              <a
                href={theme.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FCE4EC]/70 hover:text-[#FFEB3B] text-xl transition-colors"
              >
                <FaFacebook />
              </a>
              <a
                href={theme.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FCE4EC]/70 hover:text-[#FFEB3B] text-xl transition-colors"
              >
                <FaTiktok />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-4 text-[#FFEB3B]">Atelier</h4>
            <p className="text-[#FCE4EC]/70 mb-2">{theme.address}</p>
            <p className="text-[#FCE4EC]/70">{theme.hours}</p>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-4 text-[#FFEB3B]">Contact</h4>
            <p className="text-[#FCE4EC]/70 mb-2 flex items-center gap-2">
              <FaPhone className="text-[#FFEB3B]" />
              <a href={`tel:${theme.phone.replace(/\s+/g, "")}`} className="hover:text-[#FFEB3B] transition-colors">
                {theme.phone}
              </a>
            </p>
            <p className="text-[#FCE4EC]/70 mb-2 flex items-center gap-2">
              <FaEnvelope className="text-[#FFEB3B]" />
              <a href={`mailto:${theme.email}`} className="hover:text-[#FFEB3B] transition-colors">
                {theme.email}
              </a>
            </p>
            <p className="text-[#FCE4EC]/70 flex items-center gap-2">
              <FaTruck className="text-[#FFEB3B]" />
              {theme.freeDelivery}
            </p>
          </div>
        </div>

        <div className="border-t border-[#FCE4EC]/10 pt-8 text-center text-[#FCE4EC]/50">
          <p>&copy; 2024 {theme.brand}. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
