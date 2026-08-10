import { MessageCircle } from 'lucide-react';

export default function FloatingWA() {
  const waNumber = '6281234567890';
  const message = encodeURIComponent(
    'Halo Admin Ashr Tour, saya ingin bertanya mengenai paket Umroh.'
  );

  return (
    <a
      href={`https://wa.me/${waNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-green-600 hover:bg-green-700 text-white p-3.5 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center gap-2 focus:outline-hidden focus:ring-4 focus:ring-green-300"
      aria-label="Hubungi kami via WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
      <span className="hidden sm:inline text-sm font-bold pr-1">
        Konsultasi WA
      </span>
    </a>
  );
}
