import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export const STORAGE_URL =
  import.meta.env.VITE_STORAGE_URL || "http://127.0.0.1:8000/storage";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});


export const getProducts = (params = {}) => api.get("/products", { params });

export const getProduct = (id) => api.get(`/products/${id}`);

export const getProductsByCategory = (slug, search = "") =>
  api.get(`/category/${slug}`, { params: { search } });


export const getCategories = () => api.get("/categories");


export const createOrder = (payload) => api.post("/orders", payload);

export const getOrders = () => api.get("/orders");

export default api;

export const getTestimonials = () => api.get('/testimonials');
export const getAdminTestimonials = () => api.get('/admin/testimonials');

export const createTestimonial = (formData) =>
  api.post('/admin/testimonials', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updateTestimonial = (id, formData) =>
  api.post(`/admin/testimonials/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteTestimonial = (id) =>
  api.delete(`/admin/testimonials/${id}`);