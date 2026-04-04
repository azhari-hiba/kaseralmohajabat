import React, { useEffect, useState } from 'react';
import api, { STORAGE_URL } from '../services/api'; 
import { Edit, Trash2, Package, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const GestionStock = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      
      const data = response.data.products || response.data;
      setProducts(Array.isArray(data) ? data : []);
      
      setLoading(false);
    } catch (error) {
      console.error("Fetch error:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'هل أنت متأكد؟',
      text: "سيتم حذف المنتج نهائياً من قاعدة البيانات",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#C5A059',
      cancelButtonColor: '#d33',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/products/${id}`);
        setProducts(products.filter(p => p.id !== id));
        Swal.fire('تم الحذف!', 'تمت إزالة المنتج بنجاح.', 'success');
      } catch (error) {
        Swal.fire('خطأ!', 'فشل الحذف، تأكدي من اتصال السيرفر.', 'error');
      }
    }
  };

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-64 gap-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A059]"></div>
      <p className="text-gray-500 font-medium">جاري جلب بيانات المخزون...</p>
    </div>
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Package className="text-[#C5A059]" />
            Gestion de Stock
          </h2>
          <div className="flex items-center gap-2">
             <span className="bg-[#C5A059]/10 text-[#C5A059] px-4 py-1 rounded-full text-sm font-bold">
              {products.length} Produits
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Article</th>
                <th className="px-6 py-4 text-center font-semibold">Prix</th>
                <th className="px-6 py-4 text-center font-semibold">Disponibilité</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {products.length > 0 ? products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50/50 transition-all duration-200">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-gray-100 shadow-sm bg-gray-50">
                        <img 
                          src={product.images && product.images.length > 0 
                            ? `${STORAGE_URL}/${product.images[0]}` 
                            : 'https://via.placeholder.com/150'} 
                          className="w-full h-full object-cover"
                          alt={product.name_fr}
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/150' }}
                        />
                      </div>
                      <div>
                        <div className="font-bold text-gray-800 text-sm">{product.name_fr}</div>
                        <div className="text-[10px] text-[#C5A059] font-medium uppercase">{product.category?.name_fr || 'Général'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-black text-gray-900">{product.price}</span>
                    <span className="text-[10px] ml-1 text-gray-400 font-bold">MAD</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${product.stock > 5 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {product.stock} en stock
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button className="p-2.5 hover:bg-blue-50 text-blue-600 rounded-xl transition-colors border border-transparent hover:border-blue-100">
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="p-2.5 hover:bg-red-50 text-red-600 rounded-xl transition-colors border border-transparent hover:border-red-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <AlertCircle size={40} strokeWidth={1} />
                      <p className="text-sm font-medium">لم يتم العثور على أي منتجات في المخزون</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GestionStock;