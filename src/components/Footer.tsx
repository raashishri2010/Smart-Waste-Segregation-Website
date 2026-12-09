import { PageId } from '../types/navigation';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-[#D8E3DC] bg-white/95 backdrop-blur-xs mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-md space-y-2">
            <p className="font-display text-base font-bold text-[#145337]">
              Ecocampus · Smart Waste Segregation Guide
            </p>
            <p className="text-sm text-[#37413D] leading-relaxed">
              Campus waste sorting guide backed by Cloud Firestore storage and a server-side Gemini AI Assistant, keeping unconfirmed local rules transparent.
            </p>
            <p className="text-xs text-[#5A6661]">
              Sample catalog items, confidence notes, and bin locations remain labeled as sample data and do not replace official campus waste signage.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-[#37413D]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#15613D] hover:underline cursor-pointer whitespace-nowrap"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('search')}
              className="hover:text-[#15613D] hover:underline cursor-pointer whitespace-nowrap"
            >
              Search Waste
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="hover:text-[#15613D] hover:underline cursor-pointer whitespace-nowrap"
            >
              Item Guide
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bins')}
              className="hover:text-[#15613D] hover:underline cursor-pointer whitespace-nowrap"
            >
              Bin Locations
            </button>
            <button
              type="button"
              onClick={() => onNavigate('suggest')}
              className="hover:text-[#15613D] hover:underline cursor-pointer whitespace-nowrap"
            >
              Suggest an Item
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#EBF1ED] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5A6661]">
          <p>Ecocampus · Smart Waste Segregation Guide</p>
          <p>Connected to Express API, Cloud Firestore &amp; Gemini AI</p>
        </div>
      </div>
    </footer>
  );
}
