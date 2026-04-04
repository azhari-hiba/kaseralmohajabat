import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import CategoryPage from './pages/CategoryPage';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AdminPage from './pages/AdminPage';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ScrollToTop from './components/ScrollToTop';
import ScrollButton from './components/ScrollButton';

function Layout({ lang, setLang }) {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminPage && <Navbar lang={lang} setLang={setLang} />}
     <ScrollToTop/>
      <Routes>
        <Route path="/" element={<Home lang={lang} />} />
        <Route path="/category/:slug" element={<CategoryPage lang={lang} />} />
        <Route path="/product/:id" element={<ProductDetail lang={lang} />} />
        <Route path="/cart" element={<Cart lang={lang} />} />
        <Route path="/checkout" element={<Checkout lang={lang} />} />
        <Route path="/admin-kaser-secret" element={<AdminPage lang={lang} />} />
      </Routes>
      {/* <ScrollButton/> */}
      {!isAdminPage && <Footer lang={lang} />}
      {!isAdminPage && <WhatsAppButton lang={lang}/>}
    </>
  );
}

function App() {
  const [lang, setLang] = useState(localStorage.getItem('site_lang') || 'fr');

  useEffect(() => {
    localStorage.setItem('site_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  return (
    <Router>
      <Layout lang={lang} setLang={setLang} />
    </Router>
  );
}

export default App;