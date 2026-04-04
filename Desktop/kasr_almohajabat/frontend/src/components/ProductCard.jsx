import React from 'react';
import { Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STORAGE_URL } from '../services/api';

const ProductCard = ({ product, lang = 'fr' }) => {
  const imageUrl =
    product.images && product.images.length > 0
      ? `${STORAGE_URL}/${product.images[0]}`
      : '/placeholder.jpg';

  const isNew = product.created_at
    ? (Date.now() - new Date(product.created_at).getTime()) / (1000 * 60 * 60 * 24) <= 3
    : false;

  const hasPromo =
    product.old_price &&
    Number(product.old_price) > Number(product.price);

  return (
    <div className="group bg-white rounded-3xl p-3 sm:p-4 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 h-full flex flex-col">
      <div className="relative overflow-hidden rounded-2xl aspect-[3/4] bg-[#f8f6f4]">
        {isNew && (
          <span
            className={`absolute top-3 z-10 bg-[#800020] text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full shadow ${
              lang === 'ar' ? 'right-3' : 'left-3'
            }`}
          >
            {lang === 'ar' ? 'جديد' : 'NEW'}
          </span>
        )}

        <img
          src={imageUrl}
          className="w-full h-full object-cover transition-transform duration-500"
          alt={lang === 'ar' ? product.name_ar : product.name_fr}
          onError={(e) => {
            e.target.src = '/placeholder.jpg';
          }}
        />
      </div>

      <div className="mt-3 text-center flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-sm sm:text-lg font-medium text-gray-800 line-clamp-1">
            {lang === 'ar' ? product.name_ar : product.name_fr}
          </h3>

          <div className="mt-2 flex flex-col items-center">
            {hasPromo && (
              <span className="text-gray-400 line-through text-sm sm:text-base">
                {product.old_price} MAD
              </span>
            )}

            <p
              className={`font-bold text-base sm:text-xl ${
                hasPromo ? 'text-red-600' : 'text-[#C5A059]'
              }`}
            >
              {product.price} MAD
            </p>
          </div>
        </div>

        <div className="mt-3">
          <Link
            to={`/product/${product.id}`}
            className="w-full bg-[#C5A059] text-white py-2.5 sm:py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-black transition-all duration-300 shadow-md no-underline text-xs sm:text-sm"
          >
            <Eye size={16} />
            <span>{lang === 'ar' ? 'عرض التفاصيل' : 'Voir détails'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;