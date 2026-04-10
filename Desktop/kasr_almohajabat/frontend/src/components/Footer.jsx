import React from "react";
import {
  Instagram,
  Facebook,
  MapPin,
  Mail,
  Truck,
  MessageCircle
} from "lucide-react";

const Footer = ({ lang = "fr" }) => {

  const t = {
    about_title: lang === "ar" ? "قصر المحجبات" : "Kaser almohajabat",

    about_text:
      lang === "ar"
        ? "متجر متخصص في العبايات والخمارات واللباس الشرعي بجودة عالية وأناقة مميزة."
        : "Boutique spécialisée dans les abayas, khimars et vêtements modestes avec élégance et qualité.",

    contact: lang === "ar" ? "تواصل معنا" : "Contact",
    follow: lang === "ar" ? "تابعينا" : "Suivez-nous",
    delivery: lang === "ar" ? "معلومات التوصيل" : "Informations livraison",

    rights:
      lang === "ar"
        ? "جميع الحقوق محفوظة ©"
        : "Tous droits réservés ©",

   casa: lang === "ar" 
  ? "الدار البيضاء / ليساسفة : 20 درهم" 
  : "Casablanca / Lissasfa : 20 MAD",

zone30:
  lang === "ar"
    ? "المحمدية / دار بوعزة / حد السوالم / مديونة / الشلالات / عين حرودة / طماريس / الرحمة / تيط مليل / الدروة / بوسكورة : 30 درهم"
    : "Mohammedia / Dar Bouazza / Had Soualem / Mediouna / Chllalat / Ain Harrouda / Tamaris / Errahma / Tit Mellil / Deroua / Bouskoura : 30 MAD",

other: 
  lang === "ar" 
    ? "باقي المدن : 35 درهم" 
    : "Autres villes : 35 MAD"
  };

  return (
    <footer className="bg-[#111] text-gray-300 mt-20" dir={lang === "ar" ? "rtl" : "ltr"}>
      
      <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">

        <div>
          <h3 className="text-white text-xl font-bold mb-4">
            {t.about_title}
          </h3>

          <p className="text-sm leading-relaxed break-words">
            {t.about_text}
          </p>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">{t.contact}</h3>

          <div className="space-y-3 text-sm">

            <div className="flex items-center gap-2">
              <MessageCircle size={16} />
              <a
                href="https://wa.me/212707070529"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white no-underline"
              >
                WhatsApp : 0707070529
              </a>
            </div>

            <div className="flex items-center gap-2">
              <MessageCircle size={16} />
              <a
                href="https://wa.me/212707531484"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white no-underline"
              >
                WhatsApp : 0707531484
              </a>
            </div>

            <div className="flex items-center gap-2">
              <Mail size={16} />
              <span className="break-words">
                kaser.almohajabat1@gmail.com
              </span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin size={16} />
              <a
                href="https://maps.app.goo.gl/g3ke6Giinx8qkzax6"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white no-underline"
              >
                Casablanca, Maroc
              </a>
            </div>

          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">{t.delivery}</h3>

          <div className="space-y-3 text-sm">

            <div className="flex items-center gap-2">
              <Truck size={16} />
              <span>{t.casa}</span>
            </div>

            <div className="flex items-center gap-2">
              <Truck size={16} />
              <span className="break-words">{t.zone30}</span>
            </div>

            <div className="flex items-center gap-2">
              <Truck size={16} />
              <span>{t.other}</span>
            </div>

          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">{t.follow}</h3>

          <div className="flex gap-4">

            <a
              href="https://www.tiktok.com/@kaser_almohajabat?_r=1&_t=ZS-94n5DeV9Qoc"
              target="_blank"
              rel="noreferrer"
              className="bg-[#800020] p-3 rounded-full hover:scale-110 transition flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-[18px] h-[18px]"
              >
                <path d="M16.5 3c.3 1.5 1.2 2.7 2.5 3.4.7.4 1.5.6 2.3.6v3c-1.2 0-2.4-.3-3.5-.9v5.6c0 3.1-2.5 5.6-5.6 5.6S6.6 17.8 6.6 14.7 9.1 9.1 12.2 9.1c.3 0 .7 0 1 .1v3.1c-.3-.1-.6-.2-1-.2-1.3 0-2.4 1.1-2.4 2.4S10.9 17 12.2 17s2.4-1.1 2.4-2.4V3h1.9z"/>
              </svg>
            </a>

            <a
              href="https://instagram.com/kaser_almohajabat"
              target="_blank"
              rel="noreferrer"
              className="bg-[#800020] p-3 rounded-full hover:scale-110 transition"
            >
              <Instagram size={18} color="white" />
            </a>

            <a
              href="https://facebook.com/"
              target="_blank"
              rel="noreferrer"
              className="bg-[#800020] p-3 rounded-full hover:scale-110 transition"
            >
              <Facebook size={18} color="white" />
            </a>

          </div>
        </div>

      </div>

      <div className="border-t border-gray-800 text-center py-6 text-sm">
  {t.rights}{' '}
 <a
  href="https://kaser-almohajabat.com/admin-kaser-secret"
  className="text-white no-underline cursor-default"
>
  Kaser AlMohajabat
</a>{' '}
  2026
  <br />
  <a 
  href="https://www.instagram.com/hipatyadev_agency?igsh=MmE0Y3h5M3I0b2xi"
  target="_blank"
  rel="noopener noreferrer"
  className="text-gray-400 text-xs hover:text-gray-300 transition duration-300"
>
  HIPATYADEV
</a>
</div>

    </footer>
  );
};

export default Footer;