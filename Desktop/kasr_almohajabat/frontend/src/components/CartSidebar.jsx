import { useCartStore } from '../store/useCartStore';
import { X, Trash2 } from 'lucide-react';

const CartSidebar = ({ isOpen, onClose }) => {
    const { cart, removeFromCart } = useCartStore();
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    return (
        <div className={`fixed inset-y-0 right-0 w-full md:w-[400px] bg-white shadow-2xl transform transition-transform duration-300 z-[100] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-6 h-full flex flex-col">
                <div className="flex justify-between items-center border-b pb-4">
                    <h2 className="text-xl font-serif uppercase tracking-widest">Votre Panier</h2>
                    <button onClick={onClose}><X size={24}/></button>
                </div>

                <div className="flex-1 overflow-y-auto py-4">
                    {cart.map((item, index) => (
                        <div key={index} className="flex gap-4 mb-6 border-b pb-4">
                            <img src={`http://localhost:8000/storage/${item.image}`} className="w-20 h-24 object-cover" />
                            <div className="flex-1">
                                <h4 className="font-bold text-sm uppercase">{item.name_fr}</h4>
                                <p className="text-xs text-gray-500">Taille: {item.selectedSize || 'N/A'}</p>
                                <p className="text-sm mt-1">{item.qty} x {item.price} MAD</p>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="text-red-400"><Trash2 size={16}/></button>
                        </div>
                    ))}
                </div>

                <div className="border-t pt-6">
                    <div className="flex justify-between font-bold text-lg mb-4">
                        <span>TOTAL:</span>
                        <span>{total} MAD</span>
                    </div>
                    <button className="w-full bg-black text-white py-4 font-bold tracking-widest hover:bg-[#c2989b] transition-all">
                        PASSER À LA CAISSE
                    </button>
                </div>
            </div>
        </div>
    );
};
export default CartSidebar