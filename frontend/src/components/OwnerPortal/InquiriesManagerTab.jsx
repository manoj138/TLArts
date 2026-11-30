import { useState } from 'react';
import { SlidersHorizontal, Inbox, X } from 'lucide-react';
import InquiryCard from './InquiryCard';
import EmptyStateCard from '../common/EmptyStateCard';
import ModalShell from '../common/ModalShell';

export default function InquiriesManagerTab({
  inquiries,
  inquiriesLoading,
  onStatusChange,
  onDeleteInquiry
}) {
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('All');
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);

  const displayedInquiries = inquiries.filter(
    (inq) => inquiryStatusFilter === 'All' || inq.status === inquiryStatusFilter
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300 text-left">
      {/* Header for Commission Inquiries */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] tracking-widest uppercase block mb-1">
            CLIENT PORTRAIT ORDERS
          </span>
          <h1 className="font-['Bebas_Neue',sans-serif] text-3xl sm:text-4xl md:text-5xl text-white tracking-wide leading-none">
            Commission Inquiries ({inquiries.length})
          </h1>
          <p className="text-xs md:text-sm text-slate-400 max-w-xl mt-1">
            Requests submitted via the &ldquo;Book a Portrait Commission&rdquo; section. Photos are saved in full resolution directly on your device via native IndexedDB.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={15} className="text-[#c5a059]" />
          <select
            value={inquiryStatusFilter}
            onChange={(e) => setInquiryStatusFilter(e.target.value)}
            className="bg-[#141420] border border-white/15 text-xs text-slate-200 rounded-xl px-3 py-2 outline-none cursor-pointer font-mono"
          >
            <option value="All">All Inquiries ({inquiries.length})</option>
            <option value="New">🟡 New Orders ({inquiries.filter((i) => i.status === 'New').length})</option>
            <option value="In Progress">🔵 In Progress ({inquiries.filter((i) => i.status === 'In Progress').length})</option>
            <option value="Completed">🟢 Completed ({inquiries.filter((i) => i.status === 'Completed').length})</option>
          </select>
        </div>
      </div>

      {/* Inquiries Grid */}
      {inquiriesLoading ? (
        <div className="text-center py-20 text-slate-400 font-mono text-xs">
          Loading client requests from IndexedDB...
        </div>
      ) : displayedInquiries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedInquiries.map((inq) => (
            <InquiryCard
              key={inq.id}
              inquiry={inq}
              onStatusChange={onStatusChange}
              onDelete={onDeleteInquiry}
              onImageClick={(url, name) => setActiveLightboxImage({ url, name })}
            />
          ))}
        </div>
      ) : (
        <EmptyStateCard
          icon={<Inbox size={26} />}
          title="No Commission Orders Found"
          description="When visitors or art collectors submit a sketch request with their reference photograph, it will appear here in real-time."
        />
      )}

      {/* Fullscreen Photo Lightbox Modal for Commission Inspection */}
      <ModalShell
        isOpen={Boolean(activeLightboxImage)}
        onClose={() => setActiveLightboxImage(null)}
        zIndexClass="z-50"
        backdropClassName="bg-black/90 backdrop-blur-md p-4"
        panelClassName="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
        ariaLabel={
          activeLightboxImage ? `Reference photo for ${activeLightboxImage.name}` : 'Reference Photo Lightbox'
        }
      >
        {activeLightboxImage && (
          <>
            <button
              type="button"
              onClick={() => setActiveLightboxImage(null)}
              className="absolute -top-10 right-0 text-slate-400 hover:text-white p-2 rounded-full cursor-pointer transition-colors"
              aria-label="Close"
            >
              <X size={24} />
            </button>

            <img
              src={activeLightboxImage.url}
              alt="High-Res Client Reference"
              className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain border border-white/20 shadow-2xl"
            />
            <span className="font-['Space_Grotesk',monospace] text-xs text-slate-300 mt-3">
              Reference for: {activeLightboxImage.name}
            </span>
          </>
        )}
      </ModalShell>
    </div>
  );
}
