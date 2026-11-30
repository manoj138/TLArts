import { useState, useEffect } from 'react';
import { Trash2, MessageSquare, Download, Clock, Maximize2 } from 'lucide-react';
import { getFullImageUrl } from '../../api/apiClient';
import { buildOwnerReplyUrl } from '../../utils/whatsapp';

// Child component for each inquiry card to safely handle Object URL lifecycle (Zero Base64!)
export default function InquiryCard({ inquiry, onStatusChange, onDelete, onImageClick }) {
  const [blobState, setBlobState] = useState({ file: null, url: null });

  useEffect(() => {
    if (inquiry.referencePhotoUrl || !(inquiry.imageFile instanceof Blob)) {
      return undefined;
    }

    let cancelled = false;
    const objectUrl = URL.createObjectURL(inquiry.imageFile);

    queueMicrotask(() => {
      if (!cancelled) {
        setBlobState({ file: inquiry.imageFile, url: objectUrl });
      }
    });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(objectUrl);
    };
  }, [inquiry.imageFile, inquiry.referencePhotoUrl]);

  const photoUrl = inquiry.referencePhotoUrl
    ? getFullImageUrl(inquiry.referencePhotoUrl)
    : blobState.file === inquiry.imageFile
    ? blobState.url
    : null;

  const handleDownload = () => {
    if (!photoUrl) return;
    const a = document.createElement('a');
    a.href = photoUrl;
    a.target = '_blank';
    a.download = inquiry.fileName || `${inquiry.name.replace(/\s+/g, '_')}_reference.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const waUrl = buildOwnerReplyUrl(inquiry);

  const formattedDate = new Date(inquiry.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="bg-[#12121c] border border-white/10 hover:border-[#c5a059]/40 rounded-2xl p-4 sm:p-5 md:p-6 flex flex-col justify-between transition-all duration-300 shadow-xl space-y-4">
      {/* Top Header: Client & Status */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/5 pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide leading-none truncate">
              {inquiry.name}
            </h4>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                inquiry.status === 'Completed'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : inquiry.status === 'In Progress'
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
              }`}
            >
              {inquiry.status || 'New'}
            </span>
          </div>

          <span className="text-xs text-[#c5a059] font-mono block mt-1 truncate">
            {inquiry.contact}
          </span>
          <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
            <Clock size={11} className="shrink-0" /> {formattedDate}
          </span>
        </div>

        {/* Status Dropdown */}
        <select
          value={inquiry.status || 'New'}
          onChange={(e) => onStatusChange(inquiry.id, e.target.value)}
          className="bg-[#181826] border border-white/15 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer shrink-0"
        >
          <option value="New">🟡 New Order</option>
          <option value="In Progress">🔵 In Progress</option>
          <option value="Completed">🟢 Completed</option>
        </select>
      </div>

      {/* Middle: Commission Specifications */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-[#161624] p-3 rounded-xl border border-white/5 text-xs font-mono">
        <div>
          <span className="text-slate-500 text-[10px] block uppercase">Sketch Type:</span>
          <span className="text-slate-200 font-medium">{inquiry.sketchType}</span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px] block uppercase">Dimensions:</span>
          <span className="text-slate-200 font-medium">{inquiry.size}</span>
        </div>
      </div>

      {/* Client Note / Message */}
      {inquiry.message && (
        <div className="bg-[#0e0e16] p-3 rounded-xl border border-white/5 text-xs text-slate-300 italic leading-relaxed">
          &ldquo;{inquiry.message}&rdquo;
        </div>
      )}

      {/* Reference Photograph Preview (Zero Base64! Direct Blob URL) */}
      <div>
        <span className="font-['Space_Grotesk',monospace] text-[11px] text-slate-400 uppercase tracking-wider block mb-2">
          Reference Photograph:
        </span>

        {photoUrl ? (
          <div className="relative group rounded-xl overflow-hidden border border-white/15 bg-black/60 h-48 w-full flex items-center justify-center">
            <img
              src={photoUrl}
              alt="Client Reference"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Hover Action Overlay */}
            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 p-4">
              <button
                type="button"
                onClick={() => onImageClick(photoUrl, inquiry.name)}
                className="bg-white/20 hover:bg-white/30 text-white p-2.5 rounded-xl backdrop-blur-md transition-all cursor-pointer"
                title="Inspect High-Res Photo"
              >
                <Maximize2 size={16} />
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="bg-[#c5a059] hover:bg-[#e8c985] text-black p-2.5 rounded-xl font-semibold transition-all cursor-pointer"
                title="Download Original File"
              >
                <Download size={16} />
              </button>
            </div>

            <div className="absolute bottom-2 left-2 bg-black/80 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 max-w-[calc(100%-1rem)] truncate">
              {inquiry.fileName || 'Reference Photo'}
            </div>
          </div>
        ) : (
          <div className="p-4 border border-dashed border-white/10 rounded-xl text-center text-slate-500 text-xs font-mono">
            No photograph attached by client
          </div>
        )}
      </div>

      {/* Bottom Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3 mt-2">
        <div className="flex flex-wrap items-center gap-2">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#25d366]/20 hover:bg-[#25d366]/30 border border-[#25d366]/40 text-[#25d366] text-xs px-3 py-1.5 rounded-lg transition-all font-mono"
            >
              <MessageSquare size={13} />
              <span>WhatsApp</span>
            </a>
          )}

          {photoUrl && (
            <>
              <button
                type="button"
                onClick={() => onImageClick(photoUrl, inquiry.name)}
                className="sm:hidden inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-xs px-2.5 py-1.5 rounded-lg transition-all font-mono cursor-pointer"
              >
                <Maximize2 size={12} />
                <span>View</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-xs px-3 py-1.5 rounded-lg transition-all font-mono cursor-pointer"
              >
                <Download size={13} />
                <span>Download</span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDelete(inquiry)}
          className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-2 rounded-lg transition-colors cursor-pointer"
          title="Delete Commission Inquiry"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
