import { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollUp = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!visible) return null;

  return (
    <button
      onClick={scrollUp}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full flex items-center justify-center
        bg-[#0cd4aa] text-white shadow-[0_0_20px_rgba(12,212,170,0.5)]
        hover:shadow-[0_0_30px_rgba(12,212,170,0.7)] hover:scale-110
        transition-all duration-200"
    >
      <ChevronUp className="w-5 h-5" />
    </button>
  );
}
