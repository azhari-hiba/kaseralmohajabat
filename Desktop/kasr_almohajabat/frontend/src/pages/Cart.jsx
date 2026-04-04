import { Link } from 'react-router-dom';
import useCartStore from '../store/useCartStore';
import { Trash2 } from 'lucide-react';
import { STORAGE_URL } from '../services/api';
import Swal from 'sweetalert2';

const Cart = ({ lang = 'fr' }) => {
  const { cart, removeFromCart, updateQty, totalPrice } = useCartStore();

  const text = {
    title: lang === 'ar' ? 'سلتي' : 'Mon Panier',
    empty: lang === 'ar' ? 'سلتك فارغة' : 'Votre panier est vide',
    size: lang === 'ar' ? 'المقاس' : 'Taille',
    total: lang === 'ar' ? 'المجموع' : 'Total',
    orderNow: lang === 'ar' ? 'إتمام الطلب' : 'Commander maintenant',
    stockLeft: lang === 'ar' ? 'المتبقي' : 'Stock restant',
    stockLimit:
      lang === 'ar'
        ? 'وصلتِ للحد الأقصى من الكمية المتوفرة'
        : 'Vous avez atteint la quantité maximale disponible',
  };

  return (
    <div
      className="max-w-5xl mx-auto p-6 mt-10"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <h2 className="text-3xl font-bold mb-8">{text.title}</h2>

      {cart.length === 0 ? (
        <p className="text-center text-gray-500">{text.empty}</p>
      ) : (
        <div className="space-y-6">
          {cart.map((item) => (
            <div
              key={item.cartKey}
              className="flex flex-col md:flex-row justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    item.selectedImage
                      ? `${STORAGE_URL}/${item.selectedImage}`
                      : '/placeholder.jpg'
                  }
                  className="w-20 h-20 rounded-lg object-cover"
                  alt={lang === 'ar' ? item.name_ar : item.name_fr}
                />
                <div>
                  <h4 className="font-bold">
                    {(lang === 'ar' ? item.name_ar : item.name_fr) || item.name_fr}
                  </h4>

                  {item.selectedSize && (
                    <p className="text-sm text-gray-500">
                      {text.size}: {item.selectedSize}
                    </p>
                  )}

                  {Number(item.stock) <= 0 && (
                    <p className="text-sm text-red-600 font-semibold">
                      {lang === 'ar' ? 'نفد المخزون' : 'Rupture de stock'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-lg">
                  <button
                    onClick={() => updateQty(item.cartKey, item.qty - 1)}
                    className="px-3 py-2"
                  >
                    -
                  </button>
                  <span className="px-4">{item.qty}</span>
                  <button
                    onClick={() => {
                      if (item.qty < item.stock) {
                        updateQty(item.cartKey, item.qty + 1);
                      } else {
                        Swal.fire({
                          icon: 'warning',
                          text: text.stockLimit,
                        });
                      }
                    }}
                    className="px-3 py-2"
                  >
                    +
                  </button>
                </div>

                <p className="font-bold min-w-[100px] text-right">
                  {Number(item.price) * item.qty} MAD
                </p>

                <button
                  onClick={() => removeFromCart(item.cartKey)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}

          <div className={`${lang === 'ar' ? 'text-left' : 'text-right'} border-t pt-6`}>
            <p className="text-xl font-bold">
              {text.total}: {totalPrice()} MAD
            </p>
            <Link
              to="/checkout"
              className="inline-block bg-black text-white px-8 py-3 rounded-xl mt-4 no-underline"
            >
              {text.orderNow}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;