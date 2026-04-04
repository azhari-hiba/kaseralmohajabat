import { MessageCircle } from "lucide-react";

const WhatsAppButton = ({ lang = "fr" }) => {
  const phone = "212707531484";

  return (
    <a
  href={`https://wa.me/${phone}`}
  target="_blank"
  rel="noopener noreferrer"
  className={`fixed bottom-5 ${
    lang === "ar" ? "left-5" : "right-5"
  } bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-50 transition transform hover:scale-110`}
>
      <MessageCircle size={28} />
    </a>
  );
};

export default WhatsAppButton;