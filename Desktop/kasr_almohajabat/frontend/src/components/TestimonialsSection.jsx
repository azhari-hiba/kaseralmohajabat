import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTestimonials, STORAGE_URL } from '../services/api';

const TestimonialsSection = ({ lang = 'fr' }) => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await getTestimonials();
        setTestimonials(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error('Error fetching testimonials:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const amount = 340;

    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  if (loading) return null;
  if (!testimonials.length) return null;

  return (
    <section className="py-14 bg-[#f8f5f4]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {lang === 'ar' ? 'آراء الزبونات' : 'Avis clients'}
          </h2>
        </div>

        <div className="relative">
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full w-12 h-12 flex items-center justify-center hover:bg-[#800020] hover:text-white transition"
          >
            <ChevronLeft size={22} />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto scroll-smooth no-scrollbar px-14"
          >
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="min-w-[280px] max-w-[280px] bg-white rounded-3xl shadow-sm border border-gray-100 p-5 flex-shrink-0"
              >
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={
                      item.image
                        ? `${STORAGE_URL}/${item.image}`
                        : '/placeholder.jpg'
                    }
                    alt={item.client_name}
                    className="w-14 h-14 rounded-full object-cover border"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg';
                    }}
                  />
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm">
                      {item.client_name}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-gray-700 leading-7 whitespace-pre-line">
                  {item.message}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full w-12 h-12 flex items-center justify-center hover:bg-[#800020] hover:text-white transition"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;