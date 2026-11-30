import { useEffect } from 'react';
import { X, ExternalLink, Calendar, Maximize2, Tag, MessageSquare, ShieldCheck, Package, Truck, Sparkles } from 'lucide-react';
import InstagramIcon from '../common/InstagramIcon';

export default function ArtworkModal({ artwork, onClose }) {
  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!artwork) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-6 md:p-8 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-artwork-title"
    >
      <div
        className="relative bg-[#101017] border border-[#c5a059]/30 rounded-2xl max-w-4xl w-full max-h-[92dvh] overflow-y-auto shadow-2xl shadow-black animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Close Button so it stays reachable while scrolling on mobile */}
        <div className="sticky top-0 z-30 flex justify-end p-3 pb-0 pointer-events-none">
          <button
            type="button"
            className="pointer-events-auto bg-black/75 hover:bg-[#c5a059]/25 border border-white/20 hover:border-[#c5a059] text-slate-200 hover:text-white p-2 rounded-full cursor-pointer transition-all duration-200 hover:rotate-90 shadow-lg"
            onClick={onClose}
            aria-label="Close Artwork Details"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content Split Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 md:min-h-[480px] -mt-10">
          {/* Left: Large Artwork Showcase */}
          <div className="md:col-span-5 bg-black/60 p-4 sm:p-6 pt-12 md:pt-6 flex items-center justify-center relative border-b md:border-b-0 md:border-r border-white/10">
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                className="max-w-full max-h-[280px] sm:max-h-[400px] md:max-h-[460px] object-contain rounded-lg shadow-2xl contrast-105 block"
              />
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/80 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 font-['Space_Grotesk',monospace] text-[9px] sm:text-[10px] tracking-wider text-[#c5a059] whitespace-nowrap">
                <Maximize2 size={11} />
                <span>ORIGINAL GRAPHITE STUDY</span>
              </div>
            </div>
          </div>

          {/* Right: Curatorial Details & IG Redirection */}
          <div className="md:col-span-7 p-4 sm:p-6 md:p-10 flex flex-col justify-center text-left">
            <div className="flex items-center gap-3 text-xs mb-3">
              <span className="flex items-center gap-1 font-['Space_Grotesk',monospace] text-[#c5a059] bg-[#c5a059]/10 border border-[#c5a059]/25 px-2.5 py-0.5 rounded-full">
                <Tag size={11} /> {artwork.category}
              </span>
              <span className="flex items-center gap-1 font-['Space_Grotesk',monospace] text-slate-500">
                <Calendar size={11} /> {artwork.year}
              </span>
            </div>

            <h2 id="modal-artwork-title" className="font-['Bebas_Neue',sans-serif] text-3xl md:text-4xl text-white tracking-wide mb-3 leading-tight">
              {artwork.title}
            </h2>

            <p className="text-sm md:text-base text-slate-300 leading-relaxed mb-6">
              {artwork.description}
            </p>

            {/* Technical Specifications */}
            <div className="bg-[#161622]/60 border border-white/10 rounded-xl p-4 mb-4 space-y-2 text-xs">
              <div className="flex gap-2">
                <span className="font-['Space_Grotesk',monospace] text-slate-500 w-24 shrink-0">Medium:</span>
                <span className="text-slate-200 font-medium">{artwork.medium}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-['Space_Grotesk',monospace] text-slate-500 w-24 shrink-0">Dimensions:</span>
                <span className="text-slate-200 font-medium">{artwork.dimensions}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-['Space_Grotesk',monospace] text-slate-500 w-24 shrink-0">Artist:</span>
                <span className="text-slate-200 font-medium">Tushar Lohar (@artist_tushar_02)</span>
              </div>
            </div>

            {/* Original Artwork Selling & Purchase Section */}
            {artwork.isForSale && (
              <div className="bg-[#141422] border border-[#c5a059]/40 rounded-xl p-4 md:p-5 mb-5 space-y-3.5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-['Space_Grotesk',monospace] tracking-widest text-[#c5a059] uppercase font-semibold flex items-center gap-1">
                      <Sparkles size={11} /> ORIGINAL 1-OF-1 ARTWORK
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-0.5">
                      <span className="font-['Bebas_Neue',sans-serif] text-3xl md:text-4xl text-white tracking-wide">
                        ₹{(artwork.price || 0).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
                        (Includes Insurance & Shipping)
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] sm:text-xs font-mono px-2.5 sm:px-3 py-1 rounded-full font-semibold border shrink-0 ${
                      artwork.isSold
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                    }`}
                  >
                    {artwork.isSold ? 'Sold Out' : 'Available for Purchase'}
                  </span>
                </div>

                {!artwork.isSold ? (
                  <>
                    <a
                      href={`https://wa.me/919673400446?text=${encodeURIComponent(
                        `🎨 *Tushar Arts — Original Artwork Purchase Inquiry*\n\nHello Tushar! I would like to purchase your authentic original artwork:\n\n• *Artwork Title:* "${artwork.title}"\n• *Medium:* ${artwork.medium}\n• *Dimensions:* ${artwork.dimensions}\n• *Listed Price:* ₹${(artwork.price || 0).toLocaleString('en-IN')}\n\nPlease share availability status, courier packaging details, and UPI/Bank payment methods.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#2bf376] hover:to-[#25D366] text-white font-semibold text-xs md:text-sm py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-950/40 transition-all duration-200 cursor-pointer group"
                    >
                      <MessageSquare size={17} className="group-hover:scale-110 transition-transform" />
                      <span>Buy via WhatsApp (Direct Artist Checkout)</span>
                    </a>

                    {/* Art Collector Trust Highlights */}
                    <div className="flex flex-wrap sm:grid sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-white/5 text-[10px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck size={12} className="text-[#c5a059] shrink-0" />
                        <span>Signed Authenticity</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Package size={12} className="text-[#c5a059] shrink-0" />
                        <span>Rigid Art Packaging</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Truck size={12} className="text-[#c5a059] shrink-0" />
                        <span>Express Pan-India</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-300 bg-rose-950/20 border border-rose-500/20 rounded-lg p-3 text-center">
                      <p className="font-medium text-rose-300">This original piece has been acquired into a private collection.</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Custom commissioned variations can be requested directly.</p>
                    </div>
                    <a
                      href="#enquiry"
                      onClick={() => {
                        onClose();
                        const el = document.getElementById('enquiry');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#e8c985] to-[#c5a059] hover:from-[#f5dca2] hover:to-[#e8c985] text-black font-semibold text-xs py-2.5 rounded-lg shadow transition-all cursor-pointer"
                    >
                      <span>Commission a Similar Custom Sketch →</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Instagram Redirection Banner */}
            <div className="bg-gradient-to-br from-[#1c1424] to-[#101018] border border-[#c5a059]/30 rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
              <div className="min-w-0">
                <strong className="font-['Bebas_Neue',sans-serif] text-base text-white tracking-wide block leading-tight">
                  View on Instagram
                </strong>
                <p className="text-[11px] text-slate-400 truncate">
                  Process timelapses &amp; reactions on @artist_tushar_02.
                </p>
              </div>

              <a
                href={artwork.instagramPostUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#e8c985] to-[#c5a059] hover:from-[#f5dca2] hover:to-[#e8c985] text-black font-semibold text-xs py-2 px-3.5 rounded-lg shadow-lg shadow-[#c5a059]/20 transition-all cursor-pointer whitespace-nowrap"
              >
                <InstagramIcon size={14} />
                <span>View Original Post</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
