import { useEffect, useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import api, { getProducts, getTestimonials, STORAGE_URL } from "../services/api";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import heroImage from "../assets/hero-kasr.jpeg";

const PRODUCTS_PER_PAGE = 20;
const MOBILE_TESTIMONIALS_PER_VIEW = 2;
const DESKTOP_TESTIMONIALS_PER_VIEW = 4;

const Home = ({ lang = "fr" }) => {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true); 
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
  setIsMobile(window.innerWidth < 768);
}, []);

  useEffect(() => {
    const fetchProductsData = async () => {
  try {
    const productsRes = await getProducts();

    console.log("API RESPONSE:", productsRes.data);

  setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
  } catch (error) {
    console.error("Error fetching products:", error);
    setProducts([]);
  } finally {
    setLoadingProducts(false);
  }
};

    const fetchTestimonialsData = async () => {
      try {
        const testimonialsRes = await getTestimonials();
        setTestimonials(
          Array.isArray(testimonialsRes.data) ? testimonialsRes.data : []
        );
      } catch (error) {
        console.error("Error fetching testimonials:", error);
        setTestimonials([]);
      } finally {
        setLoadingTestimonials(false);
      }
    };

    fetchProductsData();
    fetchTestimonialsData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return products;

    return products.filter((product) =>
      [
        product.name_fr,
        product.name_ar,
        product.description_fr,
        product.description_ar,
        product.collection,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [products, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  const testimonialsPerView = isMobile
    ? MOBILE_TESTIMONIALS_PER_VIEW
    : DESKTOP_TESTIMONIALS_PER_VIEW;

  const canSlideTestimonials = testimonials.length > testimonialsPerView;
  const maxTestimonialIndex = Math.max(
    0,
    testimonials.length - testimonialsPerView
  );
  const visibleTestimonials = testimonials.slice(
    testimonialIndex,
    testimonialIndex + testimonialsPerView
  );

  const handlePrevTestimonials = () => {
    setTestimonialIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNextTestimonials = () => {
    setTestimonialIndex((prev) =>
      Math.min(prev + 1, maxTestimonialIndex)
    );
  };

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"}>
      <section className="w-full mb-10">
        <div className="relative w-full h-[300px] sm:h-[420px] md:h-[500px] overflow-hidden">
          <img
            src={heroImage}
            alt="Kasr AlMohajabat"
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-black/40" />

          <div className="absolute inset-0 flex items-center justify-center text-center px-6">
            <div className="bg-black/20 px-8 py-8 rounded-2xl">
              <br /><br /><br /><br /><br /><br /><br />

              <a
                href="#products-section"
                className="bg-[#C5A059] text-white px-6 py-3 rounded-xl hover:bg-black transition no-underline"
              >
                {lang === "ar" ? "اكتشفي الآن" : "Découvrir maintenant"}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search
              className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${
                lang === "ar" ? "right-4" : "left-4"
              }`}
              size={18}
            />

            <input
              type="text"
              placeholder={
                lang === "ar"
                  ? "ابحثي عن منتج..."
                  : "Rechercher un article..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full border border-gray-200 rounded-2xl py-4 outline-none focus:border-[#800020] ${
                lang === "ar" ? "pr-12 pl-4 text-right" : "pl-12 pr-4"
              }`}
            />
          </div>
        </div>

        {/* TITLE */}
        <div id="products-section" className="text-center mb-8">
          <h2 className="text-3xl font-bold">
            {lang === "ar" ? "أحدث المنتجات" : "Nouveautés"}
          </h2>
        </div>

        {loadingProducts ? (
          <p className="text-center">Chargement...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500">
            {lang === "ar"
              ? "لم يتم العثور على أي منتج."
              : "Aucun produit trouvé."}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              lang={lang}
            />

            {testimonials.length > 0 && (
  <section className="w-full bg-[#f5f2f1] py-12 md:py-16 mt-12 rounded-[8px]">
    <div className="max-w-[1500px] mx-auto px-4 md:px-8">

      {/* TITLE */}
      <div className="text-center mb-6">
        <h2 className="text-3xl md:text-4xl font-bold text-black">
          {lang === "ar" ? "آراء الزبونات" : "Avis clients"}
        </h2>
      </div>

      {canSlideTestimonials && (
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handlePrevTestimonials}
            className="p-2 bg-white rounded-full shadow hover:scale-105 transition"
          >
            <ChevronLeft />
          </button>

          <button
            onClick={handleNextTestimonials}
            className="p-2 bg-white rounded-full shadow hover:scale-105 transition"
          >
            <ChevronRight />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 transition-all duration-500">
        {visibleTestimonials.map((item) => (
          <img
            key={item.id}
            src={
              item.image
                ? `${STORAGE_URL}/${item.image}`
                : "/placeholder.jpg"
            }
            className="w-full"
          />
        ))}
      </div>

    </div>
  </section>
)}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;