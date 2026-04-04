import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange, lang = 'fr' }) => {
  if (totalPages <= 1) return null;

  const scrollToProducts = () => {
    const section = document.getElementById('products-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const changePage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    setTimeout(scrollToProducts, 50);
  };

  const getPages = () => {
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push('...');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    pages.push(totalPages);

    return pages;
  };

  const pages = getPages();

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 mt-10 ${
        lang === 'ar' ? 'flex-row-reverse' : ''
      }`}
    >
      <button
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-4 py-2 rounded-xl border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#800020] transition"
      >
        {lang === 'ar' ? 'السابق' : 'Précédent'}
      </button>

      {pages.map((page, index) =>
        page === '...' ? (
          <span
            key={`dots-${index}`}
            className="w-10 h-10 flex items-center justify-center text-gray-400"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => changePage(page)}
            className={`w-10 h-10 rounded-xl border transition ${
              currentPage === page
                ? 'bg-[#800020] text-white border-[#800020]'
                : 'bg-white border-gray-200 hover:border-[#800020]'
            }`}
          >
            {page}
          </button>
        )
      )}

      <button
        onClick={() => changePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-4 py-2 rounded-xl border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#800020] transition"
      >
        {lang === 'ar' ? 'التالي' : 'Suivant'}
      </button>
    </div>
  );
};

export default Pagination;