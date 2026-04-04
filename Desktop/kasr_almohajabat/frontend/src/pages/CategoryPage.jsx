import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { getProductsByCategory } from '../services/api';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const PRODUCTS_PER_PAGE = 20;

const CategoryPage = ({ lang = 'fr' }) => {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setLoading(true);

        const res = await getProductsByCategory(slug);

        setCategoryName(
          lang === 'ar'
            ? res.data.category?.name_ar || res.data.category_name || ''
            : res.data.category?.name_fr || res.data.category_name || ''
        );

        setProducts(Array.isArray(res.data.products) ? res.data.products : []);
      } catch (error) {
        console.error('Error fetching category:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [slug, lang]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;

    return products.filter((product) =>
      [product.name_fr, product.name_ar, product.description_fr, product.description_ar]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [products, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, slug]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  if (loading) {
    return (
      <div className="p-8 sm:p-10 text-center" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {lang === 'ar' ? 'جارٍ التحميل...' : 'Chargement...'}
      </div>
    );
  }

  return (
    <div
      className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <h1
        id="products-section"
        className="text-2xl sm:text-3xl font-bold text-center mb-6 sm:mb-8"
      >
        {categoryName}
      </h1>

      <div className="relative max-w-2xl mx-auto mb-6 sm:mb-8">
        <Search
          className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${
            lang === 'ar' ? 'right-4' : 'left-4'
          }`}
          size={18}
        />
        <input
          type="text"
          placeholder={
            lang === 'ar'
              ? 'ابحثي داخل هذه المجموعة...'
              : 'Rechercher dans cette collection...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full border border-gray-200 rounded-2xl py-3 sm:py-4 outline-none focus:border-[#800020] text-sm sm:text-base ${
            lang === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4 text-left'
          }`}
        />
      </div>

      {filteredProducts.length === 0 ? (
        <p className="text-center text-gray-500 text-sm sm:text-base">
          {lang === 'ar'
            ? 'لا توجد منتجات في هذه المجموعة.'
            : 'Aucun produit dans cette collection.'}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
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
        </>
      )}
    </div>
  );
};

export default CategoryPage;