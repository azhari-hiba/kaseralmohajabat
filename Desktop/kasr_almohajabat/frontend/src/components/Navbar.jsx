import React, { useEffect, useState } from 'react';
import { Menu, X, ShoppingCart, MapPin, Languages } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/api';
import useCartStore from '../store/useCartStore';

const Navbar = ({ lang = 'fr', setLang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const cart = useCartStore((state) => state.cart);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const t = {
    home: lang === 'ar' ? 'الرئيسية' : 'ACCUEIL',

switchLang: lang === 'ar' ? 'FR' : 'AR',

casa: lang === 'ar' 
  ? 'الدار البيضاء / ليساسفة: 20 درهم' 
  : 'Casablanca / Lissasfa : 20 MAD',

zone30:
  lang === 'ar'
    ? 'المحمدية / دار بوعزة / حد السوالم / مديونة / الشلالات / عين حرودة / طماريس / الرحمة / تيط مليل / الدروة / بوسكورة: 30 درهم'
    : 'Mohammedia / Dar Bouazza / Had Soualem / Mediouna / Chllalat / Ain Harrouda / Tamaris / Errahma / Tit Mellil / Deroua / Bouskoura : 30 MAD',

other: 
  lang === 'ar' 
    ? 'باقي المدن: 35 درهم' 
    : 'Autres villes : 35 MAD',
  };

  return (
    <nav className="bg-white w-full z-50 shadow-sm sticky top-0">
      <div className="bg-[#800020] text-white text-[9px] sm:text-[10px] md:text-[11px] py-2 px-2 sm:px-4 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-center">
        <div className="flex items-center gap-1">
          <MapPin size={11} />
          <span>{t.casa}</span>
        </div>

        <div className="hidden sm:flex items-center gap-1 border-x border-white/20 px-3">
          <MapPin size={11} />
          <span>{t.zone30}</span>
        </div>

        <div className="sm:hidden basis-full flex justify-center items-center gap-1">
          <MapPin size={11} />
          <span>{t.zone30}</span>
        </div>

        <div className="flex items-center gap-1">
          <MapPin size={11} />
          <span>{t.other}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-3 sm:py-4 flex justify-between items-center gap-2">
        <button onClick={() => setIsOpen(true)} className="lg:hidden p-2 shrink-0">
          <Menu size={24} className="text-gray-800" />
        </button>

        <Link
          to="/"
          className="text-[15px] sm:text-2xl md:text-3xl font-serif font-bold tracking-[0.08em] sm:tracking-[0.2em] text-[#800020] no-underline text-center leading-tight whitespace-nowrap flex-1 mx-2"
        >
          KASER ALMOHAJABAT
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="flex items-center gap-1 px-2 sm:px-3 py-2 rounded-xl border border-gray-200 hover:border-[#800020] hover:text-[#800020] transition text-[11px] sm:text-sm font-semibold shrink-0"
          >
            <Languages size={15} />
            <span>{t.switchLang}</span>
          </button>

          <Link to="/cart" className="relative text-inherit">
            <ShoppingCart size={21} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#800020] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="hidden lg:flex justify-center items-center py-3 bg-white border-y border-gray-100 overflow-x-auto">
        <ul className="flex gap-6 xl:gap-8 list-none m-0 p-0">
          <li>
            <Link
              to="/"
              className="text-[11px] font-bold text-gray-800 hover:text-[#800020] uppercase no-underline"
            >
              {t.home}
            </Link>
          </li>

          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/category/${cat.slug}`}
                className="text-[11px] font-bold text-gray-800 hover:text-[#800020] uppercase no-underline whitespace-nowrap"
              >
                {lang === 'ar' ? cat.name_ar : cat.name_fr}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`fixed inset-0 bg-black/50 z-[100] transition-opacity duration-300 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={() => setIsOpen(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`fixed top-0 ${lang === 'ar' ? 'right-0' : 'left-0'} w-[280px] max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 flex flex-col h-[100dvh] max-h-[100dvh] ${
            isOpen
              ? 'translate-x-0'
              : lang === 'ar'
              ? 'translate-x-full'
              : '-translate-x-full'
          }`}
        >
          <div className="flex justify-between items-center p-5 border-b bg-gray-50 shrink-0">
            <span className="font-bold text-[#800020] tracking-widest text-sm">MENU</span>
            <button onClick={() => setIsOpen(false)} className="p-1">
              <X size={24} />
            </button>
          </div>

          <div className="p-4 border-b shrink-0">
            <button
              onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
              className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-gray-200 hover:border-[#800020] hover:text-[#800020] transition text-sm font-semibold"
            >
              <Languages size={16} />
              <span>{t.switchLang}</span>
            </button>
          </div>

          <div
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            <ul className="py-2 pb-10 list-none p-0 m-0">
              <li className="border-b border-gray-50">
                <Link
                  onClick={() => setIsOpen(false)}
                  to="/"
                  className="block px-6 py-4 text-[12px] font-semibold text-gray-700 no-underline"
                >
                  {t.home}
                </Link>
              </li>

              {categories.map((cat) => (
                <li key={cat.id} className="border-b border-gray-50">
                  <Link
                    onClick={() => setIsOpen(false)}
                    to={`/category/${cat.slug}`}
                    className="block px-6 py-4 text-[12px] font-semibold text-gray-700 no-underline"
                  >
                    {lang === 'ar' ? cat.name_ar : cat.name_fr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;