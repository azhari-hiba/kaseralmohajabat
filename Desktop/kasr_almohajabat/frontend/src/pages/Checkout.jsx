import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../store/useCartStore';
import { createOrder } from '../services/api';

const cities = [
  { id: 1, name_ar: 'الدار البيضاء', name_fr: 'Casablanca', price: 20 },
  { id: 2, name_ar: 'ليساسفة', name_fr: 'Lissasfa', price: 20 },
  { id: 3, name_ar: 'المحمدية', name_fr: 'Mohammedia', price: 30 },
  { id: 4, name_ar: 'دار بوعزة', name_fr: 'Dar Bouazza', price: 30 },
  { id: 5, name_ar: 'حد السوالم', name_fr: 'Had Soualem', price: 30 },
  { id: 6, name_ar: 'مديونة', name_fr: 'Mediouna', price: 30 },
  { id: 7, name_ar: 'الشلالات', name_fr: 'Chllalat', price: 30 },
  { id: 8, name_ar: 'عين حرودة', name_fr: 'Ain Harrouda', price: 30 },
  { id: 9, name_ar: 'طماريس', name_fr: 'Tamaris', price: 30 },
  { id: 10, name_ar: 'الرحمة', name_fr: 'Errahma', price: 30 },
  { id: 11, name_ar: 'تيط مليل', name_fr: 'Tit Mellil', price: 30 },
  { id: 12, name_ar: 'الدروة ', name_fr: 'Deroua', price: 30 },
  { id: 13, name_ar: 'بوسكورة', name_fr: 'Bouskoura', price: 30 },
  { id: 14, name_ar: 'باقي المدن', name_fr: 'Autres villes', price: 35 },
];

const Checkout = ({ lang = 'fr' }) => {
  const navigate = useNavigate();
  const { cart, totalPrice, clearCart } = useCartStore();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city_id: '',
    custom_city: '',
  });

  const selectedCity = useMemo(
    () => cities.find((city) => String(city.id) === String(form.city_id)),
    [form.city_id]
  );

  const isOtherCity = String(form.city_id) === '14';
  const shippingPrice = selectedCity?.price || 0;
  const subtotal = totalPrice();
  const finalTotal = subtotal + shippingPrice;

  const text = {
    title: lang === 'ar' ? 'معلومات التوصيل' : 'Informations de livraison',
    name: lang === 'ar' ? 'الاسم الكامل' : 'Nom complet',
    phone: lang === 'ar' ? 'رقم الهاتف' : 'Téléphone',
    address: lang === 'ar' ? 'العنوان' : 'Adresse',
    chooseCity: lang === 'ar' ? 'اختاري المدينة' : 'Choisir une ville',
    otherCity: lang === 'ar' ? 'مدينتك' : 'Votre ville',
    validate: lang === 'ar' ? 'تأكيد الطلب' : 'Valider la commande',
    cod: lang === 'ar' ? 'الدفع عند الاستلام' : 'Paiement à la livraison',
    summary: lang === 'ar' ? 'الملخص' : 'Résumé',
    subtotal: lang === 'ar' ? 'المجموع الفرعي' : 'Sous-total',
    shipping: lang === 'ar' ? 'التوصيل' : 'Livraison',
    total: lang === 'ar' ? 'المجموع' : 'Total',
    size: lang === 'ar' ? 'المقاس' : 'Taille',
    empty: lang === 'ar' ? 'السلة فارغة' : 'Votre panier est vide',
    fillCity: lang === 'ar' ? 'يرجى إدخال مدينتك' : 'Veuillez saisir votre ville',
    successTitle: lang === 'ar' ? 'تم تأكيد الطلب' : 'Commande confirmée',
    successText: lang === 'ar' ? 'تم إرسال طلبك بنجاح' : 'Votre commande a bien été envoyée',
    error: lang === 'ar' ? 'وقع خطأ أثناء إرسال الطلب' : "Erreur lors de l'envoi de la commande",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      return Swal.fire({
        icon: 'warning',
        text: text.empty,
      });
    }

    if (isOtherCity && !form.custom_city.trim()) {
      return Swal.fire({
        icon: 'warning',
        text: text.fillCity,
      });
    }

    try {
      const payload = {
        customer_name: form.name,
        phone: form.phone,
        address: form.address,
        city_id: Number(form.city_id),
        custom_city: isOtherCity ? form.custom_city.trim() : null,
        total_price: finalTotal,
        shipping_price: shippingPrice,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.qty,
          price: Number(item.price),
          selected_size: item.selectedSize || null,
          selected_image: item.selectedImage || null,
        })),
      };

      await createOrder(payload);

      clearCart();

      await Swal.fire({
        icon: 'success',
        title: text.successTitle,
        text: text.successText,
      });

      navigate('/');
    } catch (error) {
      console.error('ORDER ERROR:', error.response?.data || error);
      Swal.fire({
        icon: 'error',
        text: error.response?.data?.message || text.error,
      });
    }
  };

  return (
    <div
      className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-3xl shadow-sm space-y-4"
      >
        <h2 className="text-2xl font-bold mb-4">{text.title}</h2>

        <input
          type="text"
          placeholder={text.name}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={`w-full border rounded-xl p-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          required
        />

        <input
          type="text"
          placeholder={text.phone}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className={`w-full border rounded-xl p-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          required
        />

        <textarea
          placeholder={text.address}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className={`w-full border rounded-xl p-4 h-28 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          required
        />

        <select
          value={form.city_id}
          onChange={(e) =>
            setForm({
              ...form,
              city_id: e.target.value,
              custom_city: '',
            })
          }
          className={`w-full border rounded-xl p-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          required
        >
          <option value="">{text.chooseCity}</option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {(lang === 'ar' ? city.name_ar : city.name_fr) + ` - ${city.price} MAD`}
            </option>
          ))}
        </select>

        {isOtherCity && (
          <input
            type="text"
            placeholder={text.otherCity}
            value={form.custom_city}
            onChange={(e) =>
              setForm({ ...form, custom_city: e.target.value })
            }
            className={`w-full border rounded-xl p-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
            required
          />
        )}

        <button className="w-full bg-black text-white py-4 rounded-xl font-bold">
          {text.validate}
        </button>

        <p className="text-xs text-gray-500">{text.cod}</p>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm h-fit">
        <h2 className="text-2xl font-bold mb-4">{text.summary}</h2>

        <div className="space-y-3">
          {cart.map((item) => (
            <div
              key={item.cartKey}
              className="flex justify-between items-start text-sm gap-4"
            >
              <div>
                <p className="font-medium">
                  {(lang === 'ar' ? item.name_ar : item.name_fr) || item.name_fr} x {item.qty}
                </p>
                {item.selectedSize && (
                  <p className="text-gray-500">
                    {text.size}: {item.selectedSize}
                  </p>
                )}
              </div>
              <span>{Number(item.price) * item.qty} MAD</span>
            </div>
          ))}
        </div>

        <div className="border-t mt-4 pt-4 space-y-2">
          <div className="flex justify-between">
            <span>{text.subtotal}</span>
            <span>{subtotal} MAD</span>
          </div>

          <div className="flex justify-between">
            <span>{text.shipping}</span>
            <span>{shippingPrice} MAD</span>
          </div>

          <div className="flex justify-between font-bold text-lg">
            <span>{text.total}</span>
            <span>{finalTotal} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;