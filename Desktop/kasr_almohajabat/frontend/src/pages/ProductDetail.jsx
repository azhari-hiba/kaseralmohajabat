import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  ShoppingBag,
  Truck,
  CheckCircle,
  Ruler,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import api, { STORAGE_URL } from '../services/api';

const ProductDetail = ({ lang = 'fr' }) => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [thumbStart, setThumbStart] = useState(0);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (error) {
        console.error('Error fetching product:', error);
      }
    };

    fetchProduct();
  }, [id]);

  const normalizedVariants = useMemo(() => {
    if (Array.isArray(product?.variants) && product.variants.length > 0) {
      return product.variants.map((variant) => ({
        image_path: variant.image_path,
        sizes: Array.isArray(variant.sizes) ? variant.sizes : [],
      }));
    }

    if (Array.isArray(product?.images) && product.images.length > 0) {
      return product.images.map((img, index) => ({
        image_path: typeof img === 'string' ? img : img?.image_path,
        sizes: Array.isArray(product?.sizes)
          ? product.sizes.map((s) => ({
              size: s,
              stock: index === 0 ? Number(product?.stock || 0) : 0,
            }))
          : [],
      }));
    }

    return [];
  }, [product]);

  const currentVariant = normalizedVariants[selectedImg] || null;

  const availableSizes = useMemo(() => {
    return Array.isArray(currentVariant?.sizes) ? currentVariant.sizes : [];
  }, [currentVariant]);

  const selectedSizeStock = useMemo(() => {
    if (!selectedSize) return 0;
    const found = availableSizes.find(
      (item) => String(item.size) === String(selectedSize)
    );
    return Number(found?.stock || 0);
  }, [availableSizes, selectedSize]);

  const currentVariantTotalStock = useMemo(() => {
    return availableSizes.reduce(
      (sum, item) => sum + Number(item.stock || 0),
      0
    );
  }, [availableSizes]);

  const hasPromo =
    product?.old_price &&
    Number(product.old_price) > Number(product.price);

  useEffect(() => {
    setSelectedSize('');
    setQty(1);
  }, [selectedImg]);

  useEffect(() => {
    if (qty > selectedSizeStock && selectedSizeStock > 0) {
      setQty(selectedSizeStock);
    }
    if (selectedSizeStock === 0) {
      setQty(1);
    }
  }, [selectedSizeStock, qty]);

  const text = {
    loading: lang === 'ar' ? 'جارٍ التحميل...' : 'Loading...',
    chooseSize: lang === 'ar' ? 'اختاري المقاس أولاً' : 'Choisissez une taille',
    added: lang === 'ar' ? 'تمت الإضافة إلى السلة' : 'Ajouté au panier',
    inStock: lang === 'ar' ? 'متوفر في المخزون' : 'En stock',
    outStock: lang === 'ar' ? 'نفد من المخزون' : 'Rupture de stock',
    size: lang === 'ar' ? 'المقاس' : 'Taille',
    quantity: lang === 'ar' ? 'الكمية' : 'Quantité',
    addToCart: lang === 'ar' ? 'إضافة إلى السلة' : 'AJOUTER AU PANIER',
    shippingText:
      lang === 'ar'
        ? 'الدار البيضاء 20 درهم · المحمدية / دار بوعزة / مديونة / حد السوالم / الشلالات / عين حرودة 30 درهم · باقي المدن 35 درهم'
        : 'Casablanca 20 DH · Mohammedia / Dar Bouazza / Mediouna / Had Soualem / Chllalat / Ain Harrouda 30 DH · Autres villes 35 DH',
    stockOnly:
      lang === 'ar'
        ? 'الكمية المتوفرة لهذا المقاس هي فقط'
        : 'Quantité disponible pour cette taille seulement',
    color: lang === 'ar' ? 'اللون' : 'Couleur',
  };

  if (!product) {
    return <div className="p-20 text-center">{text.loading}</div>;
  }

  const visibleThumbs = normalizedVariants.slice(thumbStart, thumbStart + 4);

  const goPrevThumbs = () => {
    setThumbStart((prev) => Math.max(0, prev - 1));
  };

  const goNextThumbs = () => {
    if (thumbStart + 4 < normalizedVariants.length) {
      setThumbStart((prev) => prev + 1);
    }
  };

  const goPrevMainImage = () => {
    setSelectedImg((prev) => Math.max(0, prev - 1));
    setThumbStart((prevThumb) => {
      const newSelected = Math.max(0, selectedImg - 1);
      if (newSelected < prevThumb) {
        return newSelected;
      }
      return prevThumb;
    });
  };

  const goNextMainImage = () => {
    setSelectedImg((prev) => Math.min(normalizedVariants.length - 1, prev + 1));
    setThumbStart((prevThumb) => {
      const newSelected = Math.min(normalizedVariants.length - 1, selectedImg + 1);
      if (newSelected >= prevThumb + 4) {
        return Math.min(newSelected - 3, Math.max(0, normalizedVariants.length - 4));
      }
      return prevThumb;
    });
  };

  const handleSelectImage = (realIndex) => {
    setSelectedImg(realIndex);

    if (realIndex < thumbStart) {
      setThumbStart(realIndex);
    } else if (realIndex >= thumbStart + 4) {
      setThumbStart(realIndex - 3);
    }
  };

  const handleAddToCart = () => {
    if (availableSizes.length > 0 && !selectedSize) {
      return Swal.fire({
        icon: 'info',
        text: text.chooseSize,
      });
    }

    if (selectedSizeStock <= 0) {
      return Swal.fire({
        icon: 'warning',
        text: text.outStock,
      });
    }

    if (qty > selectedSizeStock) {
      return Swal.fire({
        icon: 'warning',
        text: `${text.stockOnly}: ${selectedSizeStock}`,
      });
    }

    const selectedImage = currentVariant?.image_path || null;

    addToCart({
      id: product.id,
      name_fr: product.name_fr,
      name_ar: product.name_ar,
      price: product.price,
      qty,
      selectedSize: selectedSize || null,
      selectedImage,
      colorIndex: selectedImg,
      stock: selectedSizeStock,
    });

    Swal.fire({
      icon: 'success',
      title: text.added,
      timer: 1500,
      showConfirmButton: false,
    });
  };

  return (
    <div
      className={`max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-20 flex flex-col md:flex-row gap-10 md:gap-16 ${
        lang === 'ar' ? 'text-right' : 'text-left'
      }`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="flex-1 space-y-4">
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-sm shadow-sm flex items-center justify-center">
  {currentVariant?.image_path ? (
    <>
      <img
        src={`${STORAGE_URL}/${currentVariant.image_path}`}
        className="w-full h-full object-contain transition-transform duration-500 hover:scale-105"
        alt={product.name_fr}
        loading="lazy"
      />

      {normalizedVariants.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrevMainImage}
            disabled={selectedImg === 0}
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/90 border border-gray-200 shadow-md flex items-center justify-center disabled:opacity-40"
          >
            <ChevronLeft size={20} className="sm:w-6 sm:h-6" />
          </button>

          <button
            type="button"
            onClick={goNextMainImage}
            disabled={selectedImg === normalizedVariants.length - 1}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/90 border border-gray-200 shadow-md flex items-center justify-center disabled:opacity-40"
          >
            <ChevronRight size={20} className="sm:w-6 sm:h-6" />
          </button>
        </>
      )}
    </>
  ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-500">
      No image
    </div>
  )}
</div>

        {normalizedVariants.length > 0 && (
          <div className="relative flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={goPrevThumbs}
              disabled={thumbStart === 0}
              className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full border border-gray-300 bg-white flex items-center justify-center disabled:opacity-40 shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="grid grid-cols-4 gap-2 sm:gap-3 flex-1">
              {visibleThumbs.map((variant, idx) => {
                const realIndex = thumbStart + idx;
                return (
                  <button
                    key={realIndex}
                    type="button"
                    onClick={() => handleSelectImage(realIndex)}
                    className={`h-24 sm:h-28 md:h-32 bg-white border rounded-xl overflow-hidden flex items-center justify-center transition-all ${
                      selectedImg === realIndex
                        ? 'border-[#800020] ring-2 ring-[#800020]/20 shadow-sm'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={`${STORAGE_URL}/${variant.image_path}`}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNextThumbs}
              disabled={thumbStart + 4 >= normalizedVariants.length}
              className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full border border-gray-300 bg-white flex items-center justify-center disabled:opacity-40 shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-8 min-w-0">
        <div>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tighter uppercase text-gray-900 leading-tight break-words">
            {lang === 'ar' ? product.name_ar : product.name_fr}
          </h1>

          <div className="mt-4 flex flex-col">
            {hasPromo && (
              <span className="text-gray-400 line-through text-lg">
                {product.old_price} MAD
              </span>
            )}

            <p
              className={`text-2xl sm:text-3xl font-serif italic ${
                hasPromo ? 'text-red-600' : 'text-[#c2989b]'
              }`}
            >
              {product.price} MAD
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-sm text-gray-700 font-bold uppercase">
            {text.color}
          </div>

          {currentVariant?.image_path && (
            <div className="w-24 h-28 sm:w-28 sm:h-32 border border-[#800020] rounded-xl overflow-hidden bg-white shadow-sm">
              <img
                src={`${STORAGE_URL}/${currentVariant.image_path}`}
                alt="Selected color"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}
        </div>

        <div className="py-6 border-y border-gray-100 space-y-4 text-gray-600 min-w-0">
          <div className="flex items-center gap-2">
            <CheckCircle
              size={18}
              className={
                selectedSize
                  ? selectedSizeStock > 0
                    ? 'text-green-600'
                    : 'text-red-600'
                  : currentVariantTotalStock > 0
                  ? 'text-green-600'
                  : 'text-red-600'
              }
            />
            <span
              className={
                selectedSize
                  ? selectedSizeStock > 0
                    ? 'text-green-600'
                    : 'text-red-600'
                  : currentVariantTotalStock > 0
                  ? 'text-green-600'
                  : 'text-red-600'
              }
            >
              {selectedSize
                ? selectedSizeStock > 0
                  ? text.inStock
                  : text.outStock
                : currentVariantTotalStock > 0
                ? text.inStock
                : text.outStock}
            </span>
          </div>

          <p className="text-sm leading-relaxed whitespace-pre-line break-words max-w-full">
            {lang === 'ar'
              ? product.description_ar
              : product.description_fr}
          </p>
        </div>

        {availableSizes.length > 0 && (
          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Ruler size={14} />
              {text.size}
            </label>

            <div className="flex gap-2 flex-wrap">
              {availableSizes.map((item) => (
                <button
                  key={item.size}
                  type="button"
                  onClick={() => setSelectedSize(item.size)}
                  disabled={Number(item.stock || 0) <= 0}
                  className={`min-w-[72px] sm:min-w-[82px] px-4 sm:px-6 py-2 border text-sm transition-all ${
                    selectedSize === item.size
                      ? 'bg-black text-white border-black'
                      : 'hover:border-black border-gray-300'
                  } ${
                    Number(item.stock || 0) <= 0
                      ? 'opacity-40 cursor-not-allowed'
                      : ''
                  }`}
                >
                  {item.size}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
          <div className="space-y-4">
            <label className="text-xs font-bold uppercase">
              {text.quantity}
            </label>
            <div className="flex items-center border border-gray-300 w-fit">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-3 hover:bg-gray-50"
              >
                -
              </button>
              <span className="px-5 font-medium">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(selectedSizeStock || 1, q + 1))}
                className="px-4 py-3 hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={currentVariantTotalStock <= 0 || (selectedSize ? selectedSizeStock <= 0 : false)}
            className="flex-1 bg-black text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#c2989b] transition-colors shadow-xl active:scale-95 disabled:opacity-50"
          >
            <ShoppingBag size={20} />
            {text.addToCart}
          </button>
        </div>

        <div className="bg-gray-50 p-6 rounded-sm space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Truck size={18} className="text-gray-400" />
            <span className="break-words">{text.shippingText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;