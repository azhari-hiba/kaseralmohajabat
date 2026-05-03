import React, { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import heic2any from 'heic2any';
import imageCompression from 'browser-image-compression';
import {
  Package,
  ShoppingBag,
  Boxes,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  LogOut,
  Lock,
  ImagePlus,
  MessageSquare,
} from 'lucide-react';
import api, {
  getProducts,
  getCategories,
  getOrders,
  adminLogin,
  adminLogout,
  STORAGE_URL,
} from '../services/api';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

// Auth handled by API (email + hashed password in DB)

const initialProductState = {
  name_ar: '',
  name_fr: '',
  description_ar: '',
  description_fr: '',
  price: '',
  category_id: '',
};

const initialTestimonialState = {
  client_name: '',
  message: '',
  is_active: true,
  display_order: 0,
};

const allSizes = ['S', 'M', 'L', 'XL', 'XXL', '52', '54', '56', '58', '60', 'Standard'];

const emptySizeStocks = () =>
  allSizes.reduce((acc, size) => {
    acc[size] = 0;
    return acc;
  }, {});

const normalizeVariantSizeStocks = (sizes) => {
  const base = emptySizeStocks();

  if (Array.isArray(sizes)) {
    sizes.forEach((item) => {
      if (item?.size) {
        base[item.size] = Number(item.stock || 0);
      }
    });
  } else if (sizes && typeof sizes === 'object') {
    Object.keys(sizes).forEach((key) => {
      base[key] = Number(sizes[key] || 0);
    });
  }

  return base;
};

const hasAnyPositiveStock = (sizeStocks) =>
  Object.values(sizeStocks || {}).some((value) => Number(value) > 0);

const sumVariantStocks = (sizeStocks) =>
  Object.values(sizeStocks || {}).reduce((sum, value) => sum + Number(value || 0), 0);

const AdminPage = ({ lang = 'ar' }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emailInput, setEmailInput]       = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError]       = useState('');

  const [view, setView] = useState('stock');
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);

  const [product, setProduct] = useState(initialProductState);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [previewGallery, setPreviewGallery] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const [searchStock, setSearchStock] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  const [testimonials, setTestimonials] = useState([]);
  const [testimonialForm, setTestimonialForm] = useState(initialTestimonialState);
  const [testimonialImage, setTestimonialImage] = useState(null);
  const [editingTestimonial, setEditingTestimonial] = useState(null);

  const isRTL = lang === 'ar';

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const fetchProductsAndCategories = async () => {
    try {
      setLoading(true);

      const [productsRes, categoriesRes] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

     const data = productsRes.data;

if (Array.isArray(data)) {
  setProducts(data);
} else if (data.products && Array.isArray(data.products)) {
  setProducts(data.products);
} else {
  console.error("Unexpected API format:", data);
  setProducts([]);
}
      setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Erreur de chargement des données',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getOrders();
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Erreur de chargement des commandes',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/testimonials');
      setTestimonials(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Erreur de chargement des avis clients',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProductsAndCategories();
    }
  }, [isAuthenticated]);

  const resetForm = () => {
    setProduct(initialProductState);
    setSelectedSizes([]);
    setImageFiles([]);
    setPreviewGallery([]);
    setEditingProduct(null);
  };

  const resetTestimonialForm = () => {
    setTestimonialForm(initialTestimonialState);
    setTestimonialImage(null);
    setEditingTestimonial(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const res = await adminLogin(emailInput, passwordInput);
      const { token } = res.data;
      sessionStorage.setItem('adminToken', token);
      setIsAuthenticated(true);
      Swal.fire({
        icon: 'success',
        title: 'Bienvenue',
        timer: 1000,
        showConfirmButton: false,
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message || 'Email ou mot de passe incorrect.';
      setLoginError(msg);
    }
  };

  const handleLogout = async () => {
    try { await adminLogout(); } catch (_) {}
    sessionStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setEmailInput('');
    setPasswordInput('');
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const options = {
      maxSizeMB: 0.35,
      maxWidthOrHeight: 900,
      useWebWorker: true,
    };

    const finalItems = [];
    const finalFiles = [];

    for (const file of files) {
      try {
        if (!file.type.startsWith('image/')) {
          await Swal.fire({
            icon: 'warning',
            text: `Format non supporté : ${file.name}`,
          });
          continue;
        }

        let processedFile = file;

        if (file.type === 'image/heic' || file.type === 'image/heif') {
          const convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.9,
          });

          const safeBlob = Array.isArray(convertedBlob)
            ? convertedBlob[0]
            : convertedBlob;

          const newName = file.name.replace(/\.(heic|heif)$/i, '.jpg');

          processedFile = new File([safeBlob], newName, {
            type: 'image/jpeg',
          });
        }

        const compressedFile = await imageCompression(processedFile, options);

        finalFiles.push(compressedFile);
        finalItems.push({
          url: URL.createObjectURL(compressedFile),
          isNew: true,
          file: compressedFile,
          image_path: null,
          sizes: emptySizeStocks(),
        });
      } catch (error) {
        console.error('Image processing error:', error);
        await Swal.fire({
          icon: 'error',
          text: `Impossible de traiter l'image : ${file.name}`,
        });
      }
    }

    if (!finalFiles.length) return;

    setImageFiles((prev) => [...prev, ...finalFiles]);
    setPreviewGallery((prev) => [...prev, ...finalItems]);

    e.target.value = '';
  };

  const updateVariantSizeStock = (index, size, value) => {
    const numericValue = Math.max(0, Number(value || 0));

    setPreviewGallery((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              sizes: {
                ...(item.sizes || emptySizeStocks()),
                [size]: numericValue,
              },
            }
          : item
      )
    );
  };

  const removePreviewImage = (index) => {
    const target = previewGallery[index];

    if (target?.isNew && target?.url) {
      URL.revokeObjectURL(target.url);
    }

    if (target?.isNew && target?.file) {
      setImageFiles((prev) => prev.filter((file) => file !== target.file));
    }

    setPreviewGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );

    setPreviewGallery((prev) =>
      prev.map((item) => {
        const nextSizes = { ...(item.sizes || emptySizeStocks()) };

        if (!(size in nextSizes)) {
          nextSizes[size] = 0;
        }

        return {
          ...item,
          sizes: nextSizes,
        };
      })
    );
  };

  const startEdit = (p) => {
    setEditingProduct(p.id);

    setProduct({
      name_ar: p.name_ar || '',
      name_fr: p.name_fr || '',
      description_ar: p.description_ar || '',
      description_fr: p.description_fr || '',
      price: p.price || '',
      category_id: p.category_id || '',
    });

    const inferredSizes =
      Array.isArray(p.sizes) && p.sizes.length > 0
        ? p.sizes
        : Array.from(
            new Set(
              (Array.isArray(p.variants) ? p.variants : [])
                .flatMap((variant) =>
                  Array.isArray(variant?.sizes)
                    ? variant.sizes.map((s) => s.size)
                    : []
                )
                .filter(Boolean)
            )
          );

    setSelectedSizes(inferredSizes);

    const variants = Array.isArray(p.variants)
      ? p.variants
      : (Array.isArray(p.images)
          ? p.images.map((img, index) => ({
              image_path: typeof img === 'string' ? img : img?.image_path,
              sizes: inferredSizes.reduce((acc, size) => {
                acc[size] = index === 0 ? Number(p.stock || 0) : 0;
                return acc;
              }, {}),
            }))
          : []);

    setPreviewGallery(
      variants.map((variant) => ({
        url: `${STORAGE_URL}/${variant.image_path}`,
        image_path: variant.image_path,
        sizes: normalizeVariantSizeStocks(variant.sizes),
        isNew: false,
      }))
    );

    setImageFiles([]);
    setView('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    const result = await Swal.fire({
      title: 'Supprimer ce produit ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#800020',
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/products/${id}`);

      setProducts((prev) => prev.filter((p) => p.id !== id));

      Swal.fire({
        icon: 'success',
        text: 'Produit supprimé',
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Suppression impossible',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.category_id) {
      Swal.fire({
        icon: 'warning',
        text: 'Choisissez une collection',
      });
      return;
    }

    if (previewGallery.length === 0) {
      Swal.fire({
        icon: 'warning',
        text: 'Ajoutez au moins une image',
      });
      return;
    }

    const invalidVariantStocks = previewGallery.some((item) => {
      const variantSizes = item.sizes || {};
      return selectedSizes.some((size) => {
        const value = Number(variantSizes[size] || 0);
        return value < 0 || Number.isNaN(value);
      });
    });

    if (invalidVariantStocks) {
      Swal.fire({
        icon: 'warning',
        text: 'Le stock des tailles est invalide',
      });
      return;
    }

    const noStockAnywhere = previewGallery.every(
      (item) =>
        !hasAnyPositiveStock(
          Object.fromEntries(
            selectedSizes.map((size) => [size, Number(item.sizes?.[size] || 0)])
          )
        )
    );

    if (noStockAnywhere) {
      Swal.fire({
        icon: 'warning',
        text: 'Ajoutez au moins un stock positif',
      });
      return;
    }

    const formData = new FormData();

    formData.append('category_id', product.category_id);
    formData.append('name_ar', product.name_ar);
    formData.append('name_fr', product.name_fr);
    formData.append('description_ar', product.description_ar || '');
    formData.append('description_fr', product.description_fr || '');
    formData.append('price', product.price);

    const selectedCategory = categories.find(
      (cat) => String(cat.id) === String(product.category_id)
    );

    formData.append(
      'collection',
      selectedCategory?.name_fr?.toLowerCase() ||
        selectedCategory?.name_ar?.toLowerCase() ||
        'general'
    );

    formData.append('sizes', JSON.stringify(selectedSizes));

    const existingVariants = previewGallery
      .filter((item) => !item.isNew)
      .map((item) => ({
        image_path: item.image_path,
        sizes: selectedSizes.map((size) => ({
          size,
          stock: Number(item.sizes?.[size] || 0),
        })),
      }));

    formData.append('existing_variants', JSON.stringify(existingVariants));

    const newItems = previewGallery.filter((item) => item.isNew);

    newItems.forEach((item) => {
      formData.append('images[]', item.file);
    });

    newItems.forEach((item) => {
      formData.append(
        'variant_sizes[]',
        JSON.stringify(
          selectedSizes.map((size) => ({
            size,
            stock: Number(item.sizes?.[size] || 0),
          }))
        )
      );
    });

    try {
      if (editingProduct) {
        formData.append('_method', 'PUT');

        await api.post(`/products/${editingProduct}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        Swal.fire({
          icon: 'success',
          text: 'Produit modifié avec succès',
          timer: 1300,
          showConfirmButton: false,
        });
      } else {
        if (newItems.length === 0) {
          Swal.fire({
            icon: 'warning',
            text: 'Ajoutez au moins une nouvelle image',
          });
          return;
        }

        await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        Swal.fire({
          icon: 'success',
          text: 'Produit ajouté avec succès',
          timer: 1300,
          showConfirmButton: false,
        });
      }

      resetForm();
      setView('stock');

      const res = await getProducts();
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err?.response?.data || err);
      Swal.fire({
        icon: 'error',
        text:
          err?.response?.data?.message ||
          Object.values(err?.response?.data?.errors || {}).flat().join(' | ') ||
          'Erreur lors de la sauvegarde',
      });
    }
  };

  const confirmOrder = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/confirm`);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: 'confirmed' } : order
        )
      );

      Swal.fire({
        icon: 'success',
        text: 'Commande confirmée',
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Impossible de confirmer la commande',
      });
    }
  };

  const handleDeleteOrder = async (orderId) => {
    const result = await Swal.fire({
      title: 'Supprimer cette commande ?',
      text: 'Le stock sera restauré automatiquement',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#800020',
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/orders/${orderId}`);

      setOrders((prev) => prev.filter((order) => order.id !== orderId));
      const productsRes = await getProducts();
      setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);

      Swal.fire({
        icon: 'success',
        text: 'Commande supprimée et stock restauré',
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Erreur lors de la suppression',
      });
    }
  };

  const handleSaveTestimonial = async (e) => {
  e.preventDefault();

  if (!testimonialImage && !editingTestimonial) {
    Swal.fire({
      icon: 'warning',
      text: 'Choisissez une image',
    });
    return;
  }

  try {
    const formData = new FormData();
    formData.append('client_name', 'avis');
    formData.append('message', '.');
    formData.append('is_active', '1');
    formData.append('display_order', '0');

    if (testimonialImage) {
      formData.append('image', testimonialImage);
    }

    if (editingTestimonial) {
      await api.post(`/admin/testimonials/${editingTestimonial.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Swal.fire({
        icon: 'success',
        text: 'Capture modifiée avec succès',
        timer: 1200,
        showConfirmButton: false,
      });
    } else {
      await api.post('/admin/testimonials', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Swal.fire({
        icon: 'success',
        text: 'Capture ajoutée avec succès',
        timer: 1200,
        showConfirmButton: false,
      });
    }

    resetTestimonialForm();
    await fetchTestimonials();
  } catch (error) {
    console.error(error?.response?.data || error);
    Swal.fire({
      icon: 'error',
      text:
        error?.response?.data?.message ||
        Object.values(error?.response?.data?.errors || {}).flat().join(' | ') ||
        'Impossible d’enregistrer cette capture',
    });
  }
};

  const handleEditTestimonial = (item) => {
    setEditingTestimonial(item);
    setTestimonialForm({
      client_name: item.client_name || '',
      message: item.message || '',
      is_active: Boolean(item.is_active),
      display_order: item.display_order || 0,
    });
    setTestimonialImage(null);
    setView('testimonials');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteTestimonial = async (id) => {
    const result = await Swal.fire({
      title: 'Supprimer cet avis ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#800020',
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/admin/testimonials/${id}`);
      setTestimonials((prev) => prev.filter((item) => item.id !== id));

      Swal.fire({
        icon: 'success',
        text: 'Avis supprimé',
        timer: 1000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        text: 'Suppression impossible',
      });
    }
  };

  const getWhatsAppLink = (phone) => {
    if (!phone) return '#';

    const cleaned = String(phone).replace(/\D/g, '');
    const normalized = cleaned.startsWith('0')
      ? `212${cleaned.slice(1)}`
      : cleaned.startsWith('212')
      ? cleaned
      : `212${cleaned}`;

    return `https://wa.me/${normalized}`;
  };

  const filteredProducts = useMemo(() => {
    const q = searchStock.trim().toLowerCase();
    if (!q) return products;

    return products.filter((p) =>
      [p.name_ar, p.name_fr, p.description_ar, p.description_fr, p.collection]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [products, searchStock]);

  const filteredOrders = Array.isArray(orders)
    ? orders.filter((order) =>
        activeTab === 'pending'
          ? String(order.status).toLowerCase() !== 'confirmed'
          : String(order.status).toLowerCase() === 'confirmed'
      )
    : [];

  const stats = useMemo(() => {
    const productsCount = products.length;
    const ordersCount = orders.length;
    const confirmedCount = orders.filter(
      (o) => String(o.status).toLowerCase() === 'confirmed'
    ).length;
    const pendingCount = orders.filter(
      (o) => String(o.status).toLowerCase() !== 'confirmed'
    ).length;
    const lowStockCount = products.filter((p) => Number(p.stock) <= 3).length;
    const testimonialsCount = testimonials.length;

    return {
      productsCount,
      ordersCount,
      confirmedCount,
      pendingCount,
      lowStockCount,
      testimonialsCount,
    };
  }, [products, orders, testimonials]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f7f3f2] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#800020] text-white flex items-center justify-center mx-auto mb-5">
            <Lock size={26} />
          </div>

          <h1 className="text-2xl font-bold text-center mb-2">Admin Dashboard</h1>
          <p className="text-gray-500 text-center mb-6">
            Entrez vos identifiants pour continuer
          </p>

          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Adresse email"
            className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020] mb-3"
            required
          />

          <input
            type="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="Mot de passe"
            className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
            required
          />

          {loginError && (
            <p className="text-red-500 text-sm mt-3 text-center">{loginError}</p>
          )}

          <button className="w-full mt-4 bg-[#800020] hover:bg-black text-white rounded-2xl py-4 font-semibold transition">
            Se connecter
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#f8f5f4] ${isRTL ? 'rtl text-right' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="bg-white rounded-3xl shadow-sm p-4 md:p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Tableau de bord
              </h1>
              <p className="text-gray-500 mt-1">
                Gestion des produits, du stock et des commandes
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 bg-[#800020] text-white hover:bg-black transition no-underline"
              >
                <Home size={18} />
                <span>Accueil</span>
              </Link>

              <button
                onClick={() => {
                  resetForm();
                  setView('add');
                }}
                className={`px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 transition ${
                  view === 'add'
                    ? 'bg-[#800020] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Plus size={18} />
                <span>Ajouter produit</span>
              </button>

              <button
                onClick={() => setView('stock')}
                className={`px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 transition ${
                  view === 'stock'
                    ? 'bg-[#800020] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Boxes size={18} />
                <span>Stock</span>
              </button>

              <button
                onClick={async () => {
                  setView('orders');
                  await fetchOrders();
                }}
                className={`px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 transition ${
                  view === 'orders'
                    ? 'bg-[#800020] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <ShoppingBag size={18} />
                <span>Commandes</span>
              </button>

              <button
                onClick={async () => {
                  setView('testimonials');
                  await fetchTestimonials();
                }}
                className={`px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 transition ${
                  view === 'testimonials'
                    ? 'bg-[#800020] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <MessageSquare size={18} />
                <span>Avis clients</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-3 rounded-2xl font-semibold flex items-center gap-2 bg-black text-white hover:opacity-90 transition"
              >
                <LogOut size={18} />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Produits</p>
                <h3 className="text-2xl font-bold mt-1">{stats.productsCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#800020]/10 text-[#800020] flex items-center justify-center">
                <Package size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Commandes</p>
                <h3 className="text-2xl font-bold mt-1">{stats.ordersCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-black/10 text-black flex items-center justify-center">
                <ShoppingBag size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Nouvelles</p>
                <h3 className="text-2xl font-bold mt-1">{stats.pendingCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <ShoppingBag size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Confirmées</p>
                <h3 className="text-2xl font-bold mt-1">{stats.confirmedCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center">
                <CheckCircle2 size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Stock faible</p>
                <h3 className="text-2xl font-bold mt-1">{stats.lowStockCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center">
                <Boxes size={22} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avis clients</p>
                <h3 className="text-2xl font-bold mt-1">{stats.testimonialsCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/15 text-[#C5A059] flex items-center justify-center">
                <MessageSquare size={22} />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-10 text-center shadow-sm">
            Chargement...
          </div>
        ) : (
          <>
            {view === 'add' && (
              <div className="bg-white rounded-3xl shadow-sm p-5 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">
                    {editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
                  </h2>

                  {editingProduct && (
                    <button
                      onClick={() => {
                        resetForm();
                        setView('stock');
                      }}
                      className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition"
                    >
                      Annuler
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 font-medium">Nom arabe</label>
                      <input
                        type="text"
                        value={product.name_ar}
                        onChange={(e) =>
                          setProduct({ ...product, name_ar: e.target.value })
                        }
                        className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block mb-2 font-medium">Nom français</label>
                      <input
                        type="text"
                        value={product.name_fr}
                        onChange={(e) =>
                          setProduct({ ...product, name_fr: e.target.value })
                        }
                        className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 font-medium">Description arabe</label>
                      <textarea
                        value={product.description_ar}
                        onChange={(e) =>
                          setProduct({ ...product, description_ar: e.target.value })
                        }
                        className="w-full border border-gray-200 rounded-2xl p-4 h-36 outline-none focus:border-[#800020]"
                      />
                    </div>

                    <div>
                      <label className="block mb-2 font-medium">Description française</label>
                      <textarea
                        value={product.description_fr}
                        onChange={(e) =>
                          setProduct({ ...product, description_fr: e.target.value })
                        }
                        className="w-full border border-gray-200 rounded-2xl p-4 h-36 outline-none focus:border-[#800020]"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 font-medium">Prix</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={product.price}
                        onChange={(e) =>
                          setProduct({ ...product, price: e.target.value })
                        }
                        onWheel={(e) => e.target.blur()}
                        className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block mb-2 font-medium">Collection</label>
                      <select
                        value={product.category_id}
                        onChange={(e) =>
                          setProduct({ ...product, category_id: e.target.value })
                        }
                        className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
                        required
                      >
                        <option value="">Choisir une collection</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name_fr || cat.name_ar}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block mb-3 font-medium">Tailles globales</label>
                    <div className="flex flex-wrap gap-2">
                      {allSizes.map((size) => (
                        <button
                          type="button"
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-4 py-2 rounded-xl border transition ${
                            selectedSizes.includes(size)
                              ? 'bg-[#800020] text-white border-[#800020]'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-[#800020]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block mb-3 font-medium">Images produit</label>

                    <label className="border-2 border-dashed border-gray-300 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-[#800020] transition bg-[#faf8f7]">
                      <ImagePlus className="mb-3 text-[#800020]" size={32} />
                      <span className="font-medium">Ajouter des images</span>
                      <span className="text-sm text-gray-500 mt-1">
                        JPG, PNG, WEBP
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    {previewGallery.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
                        {previewGallery.map((img, index) => (
                          <div
                            key={index}
                            className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 p-3"
                          >
                            <img
                              src={img.url}
                              alt={`preview-${index}`}
                              className="w-full h-52 object-contain rounded-xl bg-white"
                              loading="lazy"
                            />

                            <div className="mt-3 space-y-3">
                              <div>
                                <label className="block text-xs mb-2 text-gray-700 font-semibold">
                                  Stock par taille
                                </label>

                                <div className="grid grid-cols-2 gap-2">
                                  {selectedSizes.map((size) => (
                                    <div key={size}>
                                      <label className="block text-[11px] mb-1 text-gray-600">
                                        {size}
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        value={img.sizes?.[size] ?? 0}
                                        onChange={(e) =>
                                          updateVariantSizeStock(index, size, e.target.value)
                                        }
                                        className="w-full border border-gray-200 rounded-xl p-2 bg-white text-gray-800 outline-none focus:border-[#800020]"
                                      />
                                    </div>
                                  ))}
                                </div>

                                <div className="mt-2 text-xs text-gray-500">
                                  Total image: {sumVariantStocks(
                                    Object.fromEntries(
                                      selectedSizes.map((size) => [
                                        size,
                                        Number(img.sizes?.[size] || 0),
                                      ])
                                    )
                                  )}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removePreviewImage(index)}
                              className="absolute top-3 right-3 bg-black/70 text-white w-8 h-8 rounded-full flex items-center justify-center"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button className="bg-[#800020] hover:bg-black text-white px-6 py-4 rounded-2xl font-semibold transition">
                      {editingProduct ? 'Enregistrer modifications' : 'Ajouter produit'}
                    </button>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-4 rounded-2xl font-semibold transition"
                    >
                      Réinitialiser
                    </button>
                  </div>
                </form>
              </div>
            )}

            {view === 'stock' && (
              <div className="bg-white rounded-3xl shadow-sm p-5 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <h2 className="text-2xl font-bold">Gestion du stock</h2>

                  <input
                    type="text"
                    value={searchStock}
                    onChange={(e) => setSearchStock(e.target.value)}
                    placeholder="Rechercher un produit..."
                    className="w-full md:w-[340px] border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
                  />
                </div>

                {filteredProducts.length === 0 ? (
                  <p className="text-gray-500">Aucun produit trouvé.</p>
                ) : (
                  <div className="grid gap-4">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        className="border border-gray-100 rounded-3xl p-4 md:p-5 flex flex-col lg:flex-row gap-5 lg:items-center lg:justify-between"
                      >
                        <div className="flex gap-4 items-start">
                          <img
                            src={
                              Array.isArray(p.images) && p.images.length > 0
                                ? `${STORAGE_URL}/${p.images[0]}`
                                : '/placeholder.jpg'
                            }
                            alt={p.name_fr}
                            className="w-24 h-28 rounded-2xl object-cover bg-gray-100"
                            loading="lazy"
                            onError={(e) => {
                              e.target.src = '/placeholder.jpg';
                            }}
                          />

                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {p.name_fr}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {p.name_ar}
                            </p>

                            <div className="flex flex-wrap gap-2 mt-3">
                              <span className="px-3 py-1 rounded-full bg-[#800020]/10 text-[#800020] text-sm">
                                {p.price} MAD
                              </span>

                              <span
                                className={`px-3 py-1 rounded-full text-sm ${
                                  Number(p.stock) > 3
                                    ? 'bg-green-100 text-green-700'
                                    : Number(p.stock) > 0
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {Number(p.stock) > 0 ? `Stock: ${p.stock}` : 'Rupture'}
                              </span>

                              {(p.collection || p.category?.name_fr) && (
                                <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                                  {p.collection || p.category?.name_fr}
                                </span>
                              )}
                            </div>

                            {Array.isArray(p.variants) && p.variants.length > 0 && (
                              <div className="flex flex-wrap gap-3 mt-4">
                                {p.variants.map((variant, index) => {
                                  const variantTotal = Array.isArray(variant.sizes)
                                    ? variant.sizes.reduce(
                                        (sum, item) => sum + Number(item.stock || 0),
                                        0
                                      )
                                    : 0;

                                  return (
                                    <div
                                      key={index}
                                      className="px-3 py-2 rounded-2xl border border-gray-200 bg-white text-xs text-gray-700"
                                    >
                                      Image {index + 1}: {variantTotal}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {Array.isArray(p.sizes) && p.sizes.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {p.sizes.map((size) => (
                                  <span
                                    key={size}
                                    className="px-2 py-1 rounded-lg bg-gray-50 border text-xs"
                                  >
                                    {size}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => startEdit(p)}
                            className="px-4 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 font-medium flex items-center gap-2"
                          >
                            <Pencil size={18} />
                            <span>Modifier</span>
                          </button>

                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="px-4 py-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-medium flex items-center gap-2"
                          >
                            <Trash2 size={18} />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          {view === 'testimonials' && (
  <div className="space-y-6">
    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Avis clients</h2>
          <p className="text-gray-500 mt-1">
            Ajouter simplement une capture d’écran d’un avis client
          </p>
        </div>

        {editingTestimonial && (
          <button
            type="button"
            onClick={resetTestimonialForm}
            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition"
          >
            Annuler
          </button>
        )}
      </div>

      <form onSubmit={handleSaveTestimonial} className="space-y-5">
        <div>
          <label className="block mb-2 font-medium text-gray-700">
            Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setTestimonialImage(e.target.files?.[0] || null)}
            className="w-full border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#800020]"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="px-5 py-3 rounded-2xl bg-[#800020] text-white font-semibold hover:bg-black transition"
          >
            {editingTestimonial ? 'Modifier la capture' : 'Ajouter la capture'}
          </button>

          <button
            type="button"
            onClick={resetTestimonialForm}
            className="px-5 py-3 rounded-2xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition"
          >
            Réinitialiser
          </button>
        </div>
      </form>
    </div>

    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm">
      <h3 className="text-xl font-bold mb-5">Liste des avis</h3>

      {testimonials.length === 0 ? (
        <p className="text-gray-500">Aucune capture disponible.</p>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="border border-gray-100 rounded-3xl p-4 bg-[#faf8f7]"
            >
              <div className="rounded-2xl overflow-hidden bg-white border mb-4">
                <img
                  src={
                    item.image
                      ? `${STORAGE_URL}/${item.image}`
                      : '/placeholder.jpg'
                  }
                  alt="Avis client"
                  className="w-full h-[320px] object-cover"
                  onError={(e) => {
                    e.target.src = '/placeholder.jpg';
                  }}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => handleEditTestimonial(item)}
                  className="px-3 py-2 rounded-xl bg-white border hover:bg-gray-50"
                >
                  <Pencil size={16} />
                </button>

                <button
                  onClick={() => handleDeleteTestimonial(item.id)}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}

            {view === 'orders' && (
              <div className="bg-white rounded-3xl shadow-sm p-5 md:p-8">
                <div className="flex gap-4 mb-8">
                  <button
                    onClick={() => setActiveTab('pending')}
                    className={`flex-1 py-4 rounded-2xl font-bold transition ${
                      activeTab === 'pending'
                        ? 'bg-[#800020]/10 text-[#800020] shadow-sm'
                        : 'bg-[#faf8f7] text-gray-400'
                    }`}
                  >
                    Nouvelles
                  </button>

                  <button
                    onClick={() => setActiveTab('confirmed')}
                    className={`flex-1 py-4 rounded-2xl font-bold transition ${
                      activeTab === 'confirmed'
                        ? 'bg-[#800020] text-white shadow-sm'
                        : 'bg-[#faf8f7] text-gray-400'
                    }`}
                  >
                    Confirmées
                  </button>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="text-gray-500">Aucune commande trouvée.</p>
                ) : (
                  <div className="space-y-5">
                    {filteredOrders.map((o) => (
                      <div
                        key={o.id}
                        className="border border-gray-100 rounded-3xl p-4 md:p-6"
                      >
                        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-bold text-gray-800">
                                {o.customer_name}
                              </h3>

                              <span
                                className={`px-3 py-1 rounded-full text-xs ${
                                  String(o.status).toLowerCase() === 'confirmed'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {String(o.status).toLowerCase() === 'confirmed'
                                  ? 'Confirmée'
                                  : 'Pending'}
                              </span>
                            </div>

                            <p className="text-sm text-gray-600">
                              Téléphone:{' '}
                              <a
                                href={getWhatsAppLink(o.phone)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#800020] font-semibold no-underline"
                              >
                                {o.phone}
                              </a>
                            </p>

                            <p className="text-sm text-gray-600">
                              Ville:{' '}
                              <span className="font-medium">
                                {o.custom_city || o.city?.name_fr || o.city?.name_ar || o.city?.name || '—'}
                              </span>
                            </p>

                            <p className="text-sm text-gray-600">
                              Adresse:{' '}
                              <span className="font-medium">{o.address}</span>
                            </p>

                            <p className="text-sm text-gray-600">
                              Total:{' '}
                              <span className="font-bold text-[#800020]">
                                {o.total_price} MAD
                              </span>
                            </p>

                            <p className="text-xs text-gray-400">
                              {o.created_at
                                ? new Date(o.created_at).toLocaleString()
                                : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            {String(o.status).toLowerCase() !== 'confirmed' && (
                              <button
                                onClick={() => confirmOrder(o.id)}
                                className="px-4 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-medium flex items-center gap-2"
                              >
                                <CheckCircle2 size={18} />
                                <span>Confirmer</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteOrder(o.id)}
                              className="px-4 py-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-medium flex items-center gap-2"
                            >
                              <Trash2 size={18} />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-3">
                          {Array.isArray(o.items) && o.items.length > 0 ? (
                            o.items.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-2xl border border-gray-100 bg-[#faf8f7] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                              >
                                <div className="flex gap-4 items-start">
                                  <img
                                    src={
                                      item.selected_image
                                        ? `${STORAGE_URL}/${item.selected_image}`
                                        : Array.isArray(item.product?.images) &&
                                          item.product.images.length > 0
                                        ? `${STORAGE_URL}/${item.product.images[0]}`
                                        : '/placeholder.jpg'
                                    }
                                    alt={item.product?.name_fr || 'Produit'}
                                    className="w-20 h-24 rounded-2xl object-cover bg-white"
                                    loading="lazy"
                                    onError={(e) => {
                                      e.target.src = '/placeholder.jpg';
                                    }}
                                  />

                                  <div>
                                    <h4 className="font-bold text-gray-800">
                                      {item.product?.name_fr || 'Produit'}
                                    </h4>
                                    <p className="text-sm text-gray-500 mt-1">
                                      {item.product?.name_ar || ''}
                                    </p>

                                    <div className="flex flex-wrap gap-2 mt-2 text-xs">
                                      {item.selected_size && (
                                        <span className="px-2 py-1 rounded-lg bg-white border">
                                          Taille: {item.selected_size}
                                        </span>
                                      )}

                                      <span className="px-2 py-1 rounded-lg bg-white border">
                                        Qté: {item.quantity}
                                      </span>

                                      <span className="px-2 py-1 rounded-lg bg-white border">
                                        Prix: {item.price} MAD
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500">Aucun article.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPage;