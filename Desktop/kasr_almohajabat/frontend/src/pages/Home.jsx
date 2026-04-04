import { useEffect, useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import api, { getProducts, STORAGE_URL } from "../services/api";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import heroImage from "../assets/hero-kasr.jpeg";

const PRODUCTS_PER_PAGE = 20;
const MOBILE_TESTIMONIALS_PER_VIEW = 2;
const DESKTOP_TESTIMONIALS_PER_VIEW = 4;

const Home = ({ lang = "fr" }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const productsRes = await getProducts();
        setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      }

      try {
        const testimonialsRes = await api.get("/testimonials");
        setTestimonials(
          Array.isArray(testimonialsRes.data) ? testimonialsRes.data : [],
        );
      } catch (error) {
        console.error("Error fetching testimonials:", error);
        setTestimonials([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
        .some((value) => String(value).toLowerCase().includes(q)),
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
    testimonials.length - testimonialsPerView,
  );
  const visibleTestimonials = testimonials.slice(
    testimonialIndex,
    testimonialIndex + testimonialsPerView,
  );

  const handlePrevTestimonials = () => {
    setTestimonialIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNextTestimonials = () => {
    setTestimonialIndex((prev) => Math.min(prev + 1, maxTestimonialIndex));
  };

  if (loading) {
    return (
      <div className="p-10 text-center" dir={lang === "ar" ? "rtl" : "ltr"}>
        {lang === "ar" ? "جارٍ التحميل..." : "Chargement..."}
      </div>
    );
  }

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
              <br />
              <br />
              <br />
              <br />
              <br />
              <br />
              <br />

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
                lang === "ar" ? "ابحثي عن منتج..." : "Rechercher un article..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full border border-gray-200 rounded-2xl py-4 outline-none focus:border-[#800020] ${
                lang === "ar" ? "pr-12 pl-4 text-right" : "pl-12 pr-4"
              }`}
            />
          </div>
        </div>

        <div id="products-section" className="text-center mb-8">
          <h2 className="text-3xl font-bold">
            {lang === "ar" ? "أحدث المنتجات" : "Nouveautés"}
          </h2>
        </div>

        {filteredProducts.length === 0 ? (
          <p className="text-center text-gray-500">
            {lang === "ar"
              ? "لم يتم العثور على أي منتج."
              : "Aucun produit trouvé."}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} lang={lang} />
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
                  <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-bold text-black">
                      {lang === "ar" ? "آراء الزبونات" : "Avis clients"}
                    </h2>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={handlePrevTestimonials}
                      disabled={!canSlideTestimonials || testimonialIndex === 0}
                      className={`absolute top-1/2 -translate-y-1/2 z-10 bg-white shadow-md border-0 rounded-full w-11 h-11 md:w-12 md:h-12 flex items-center justify-center ${
                        lang === "ar" ? "right-0" : "left-0"
                      } ${
                        !canSlideTestimonials || testimonialIndex === 0
                          ? "opacity-40 cursor-not-allowed"
                          : "opacity-100"
                      }`}
                    >
                      <ChevronLeft size={24} className="text-gray-700" />
                    </button>

                    <button
                      type="button"
                      onClick={handleNextTestimonials}
                      disabled={
                        !canSlideTestimonials ||
                        testimonialIndex >= maxTestimonialIndex
                      }
                      className={`absolute top-1/2 -translate-y-1/2 z-10 bg-white shadow-md border-0 rounded-full w-11 h-11 md:w-12 md:h-12 flex items-center justify-center ${
                        lang === "ar" ? "left-0" : "right-0"
                      } ${
                        !canSlideTestimonials ||
                        testimonialIndex >= maxTestimonialIndex
                          ? "opacity-40 cursor-not-allowed"
                          : "opacity-100"
                      }`}
                    >
                      <ChevronRight size={24} className="text-gray-700" />
                    </button>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 px-12 md:px-16 items-start">
                      {visibleTestimonials.map((item) => (
                        <div
                          key={item.id}
                          className="bg-transparent flex items-center justify-center"
                        >
                          <div className="w-full max-w-[180px] sm:max-w-[190px] md:max-w-[220px] flex justify-center">
                            <img
                              src={
                                item.image
                                  ? `${STORAGE_URL}/${item.image}`
                                  : "/placeholder.jpg"
                              }
                              alt="Avis client"
                              className="w-full h-auto object-contain rounded-none shadow-none bg-transparent"
                              onError={(e) => {
                                e.target.src = "/placeholder.jpg";
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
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
