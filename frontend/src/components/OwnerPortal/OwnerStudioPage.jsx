import { useState, useEffect } from 'react';
import {
  Plus,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Check,
  Trash2,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Layers,
  SlidersHorizontal,
  Inbox,
  MessageSquare,
  Download,
  Clock,
  X,
  Maximize2,
  Pencil,
  RotateCcw,
  Video as VideoIcon,
  Film,
  Loader2
} from 'lucide-react';
import InstagramIcon from '../common/InstagramIcon';
import DeleteConfirmModal from '../common/DeleteConfirmModal';
import PresetOrCustomSelect from './PresetOrCustomSelect';
import { useArtworks } from '../../context/ArtworkContext';
import { useNotification } from '../../context/notificationStore';
import { ARTWORK_CATEGORIES, MEDIUM_OPTIONS, DIMENSION_OPTIONS } from '../../data/artworks';
import { getInquiries, updateInquiryStatus, deleteInquiry } from '../../utils/inquiryStorage';
import { inquiryApi, getFullImageUrl } from '../../api/apiClient';

// Child component for each inquiry card to safely handle Object URL lifecycle (Zero Base64!)
function InquiryCard({ inquiry, onStatusChange, onDelete, onImageClick }) {
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    if (inquiry.referencePhotoUrl) {
      setPhotoUrl(getFullImageUrl(inquiry.referencePhotoUrl));
    } else if (inquiry.imageFile instanceof Blob) {
      const url = URL.createObjectURL(inquiry.imageFile);
      setPhotoUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [inquiry.imageFile, inquiry.referencePhotoUrl]);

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

  const cleanPhone = inquiry.contact.replace(/[^\d+]/g, '');
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone.startsWith('+') ? cleanPhone.slice(1) : cleanPhone}?text=${encodeURIComponent(
        `Hello ${inquiry.name}! This is artist Tushar Lohar (Tushar Arts) regarding your ${inquiry.sketchType} (${inquiry.size}) portrait commission request.`
      )}`
    : null;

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

export default function OwnerStudioPage() {
  const notify = useNotification();
  const {
    artworks,
    videos = [],
    addArtwork,
    updateArtwork,
    deleteArtwork,
    toggleSoldStatus,
    addVideo,
    deleteVideo,
    refreshVideos,
    refreshArtworks,
    logoutOwner
  } = useArtworks();

  // Active Main Studio Tab (persisted across refresh)
  const [activeStudioTab, setActiveStudioTabState] = useState(() => {
    const saved = localStorage.getItem('tlarts_studio_tab');
    return saved === 'videos' || saved === 'inquiries' ? saved : 'artworks';
  }); // 'artworks' | 'videos' | 'inquiries'

  const setActiveStudioTab = (tab) => {
    setActiveStudioTabState(tab);
    localStorage.setItem('tlarts_studio_tab', tab);
  };

  // Video Management States
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] = useState('Process Timelapse');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState(null);
  const [videoLocalPreview, setVideoLocalPreview] = useState('');
  const [videoInstaUrl, setVideoInstaUrl] = useState('');
  const [videoPublishing, setVideoPublishing] = useState(false);
  const [videoErrorMsg, setVideoErrorMsg] = useState('');

  // Commission Inquiries State (Stored in Native IndexedDB)
  const [inquiries, setInquiries] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('All');
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);

  // Reusable Luxury Delete Confirmation Dialog State
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    type: null, // 'artwork' | 'video' | 'inquiry'
    id: null,
    item: null,
    title: '',
    itemName: '',
    itemType: '',
    thumbnailUrl: null,
    isLoading: false,
    warningMessage: null,
  });

  // Edit State for Sketches
  const [editingId, setEditingId] = useState(null);

  // Form Fields for Sketches CMS
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Realistic Portraits');
  const [medium, setMedium] = useState(MEDIUM_OPTIONS[0]);
  const [isCustomMedium, setIsCustomMedium] = useState(false);
  const [dimensions, setDimensions] = useState(DIMENSION_OPTIONS[1]);
  const [isCustomDimensions, setIsCustomDimensions] = useState(false);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [artworkFile, setArtworkFile] = useState(null);
  const [instagramPostUrl, setInstagramPostUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isForSale, setIsForSale] = useState(false);
  const [price, setPrice] = useState('');
  const [isSold, setIsSold] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [filterCat, setFilterCat] = useState('All');

  // Load inquiries from Live Backend API with IndexedDB fallback
  const loadInquiries = async () => {
    setInquiriesLoading(true);
    try {
      // 1. Try loading from Live Backend API first
      try {
        const liveRecords = await inquiryApi.getAll();
        if (Array.isArray(liveRecords) && liveRecords.length > 0) {
          const formatted = liveRecords.map((inq) => ({
            ...inq,
            id: inq._id || inq.id,
            date: inq.createdAt || inq.date || new Date().toISOString()
          }));
          setInquiries(formatted);
          return;
        }
      } catch (apiErr) {
        console.warn('Backend inquiry load notice:', apiErr.message);
      }

      // 2. Fallback to native IndexedDB
      const records = await getInquiries();
      setInquiries(records);
    } catch (e) {
      console.error('Failed to load inquiries:', e);
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      if (/^[0-9a-fA-F]{24}$/.test(id)) {
        await inquiryApi.updateStatus(id, newStatus);
      } else {
        await updateInquiryStatus(id, newStatus);
      }
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, status: newStatus } : inq))
      );
      notify.info('Order Status Updated', `Marked as "${newStatus}".`);
    } catch (e) {
      console.error('Failed to update status:', e);
      notify.error('Update Failed', e.message || 'Could not update inquiry status.');
    }
  };

  const handleDeleteInquiry = (inquiryOrId) => {
    const inq =
      typeof inquiryOrId === 'object' && inquiryOrId !== null
        ? inquiryOrId
        : inquiries.find((i) => i.id === inquiryOrId) || { id: inquiryOrId, name: 'Commission Order' };
    const id = inq.id || inq._id || inquiryOrId;
    const name = inq.name || 'Client Request';
    const photo = inq.referencePhotoUrl ? getFullImageUrl(inq.referencePhotoUrl) : null;

    setDeleteDialog({
      isOpen: true,
      type: 'inquiry',
      id,
      item: inq,
      title: 'Delete Commission Order',
      itemName: `${name}${inq.sketchType ? ` (${inq.sketchType})` : ''}`,
      itemType: 'Commission Order',
      thumbnailUrl: photo,
      isLoading: false,
      warningMessage: 'This client commission request and any associated reference photo will be permanently deleted.'
    });
  };

  // Start editing a sketch
  const handleStartEdit = (art) => {
    const nextMedium = art.medium || '';
    const nextDimensions = art.dimensions || '';

    setEditingId(art.id);
    setTitle(art.title || '');
    setCategory(art.category || 'Realistic Portraits');
    setIsCustomMedium(Boolean(nextMedium && !MEDIUM_OPTIONS.includes(nextMedium)));
    setMedium(nextMedium || MEDIUM_OPTIONS[0]);
    setIsCustomDimensions(Boolean(nextDimensions && !DIMENSION_OPTIONS.includes(nextDimensions)));
    setDimensions(nextDimensions || DIMENSION_OPTIONS[1]);
    setDescription(art.description || '');
    setImageUrl(art.imageUrl || '');
    setImagePreview(art.imageUrl || '');
    setInstagramPostUrl(art.instagramPostUrl || '');
    setIsFeatured(art.isFeatured ?? true);
    setIsForSale(art.isForSale ?? false);
    setPrice(art.price ? art.price.toString() : '');
    setIsSold(art.isSold ?? false);
    setError('');

    // Smooth scroll up to form
    const formEl = document.getElementById('sketch-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Cancel edit mode and clear form
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Realistic Portraits');
    setIsCustomMedium(false);
    setMedium(MEDIUM_OPTIONS[0]);
    setIsCustomDimensions(false);
    setDimensions(DIMENSION_OPTIONS[1]);
    setDescription('');
    setImageUrl('');
    setImagePreview('');
    setArtworkFile(null);
    setInstagramPostUrl('');
    setIsFeatured(true);
    setIsForSale(false);
    setPrice('');
    setIsSold(false);
    setError('');
  };

  // Delete an artwork
  const handleDeleteArtwork = (art) => {
    setDeleteDialog({
      isOpen: true,
      type: 'artwork',
      id: art.id,
      item: art,
      title: 'Delete Artwork',
      itemName: art.title || 'Untitled Artwork',
      itemType: art.category || 'Artwork',
      thumbnailUrl: art.imageUrl ? getFullImageUrl(art.imageUrl) : null,
      isLoading: false,
      warningMessage: 'This artwork and its image file will be permanently deleted from Cloudinary and your portfolio.'
    });
  };

  // Sync portfolio from live MongoDB database
  const handleSyncArtworks = async () => {
    const toastId = notify.loading('Syncing Portfolio...', 'Fetching latest artworks from database.');
    try {
      await refreshArtworks();
      setSuccessMsg('Portfolio synced with live database.');
      notify.update(toastId, {
        type: 'success',
        title: 'Portfolio Synced',
        message: 'Artworks refreshed from live database.'
      });
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Failed to sync with database: ' + err.message);
      notify.update(toastId, {
        type: 'error',
        title: 'Sync Failed',
        message: err.message
      });
    }
  };

  // Handle local file upload for sketches CMS
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        const msg = 'Image file is too large (max 20MB).';
        setError(msg);
        notify.error('Image Too Large', msg);
        return;
      }
      setError('');
      setArtworkFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImagePreview(url);
    setArtworkFile(null);
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (isPublishing) return;

    if (!title.trim()) {
      const msg = 'Artwork Title is required.';
      setError(msg);
      notify.error('Missing Title', msg);
      return;
    }
    if (!imageUrl.trim()) {
      const msg = 'Please provide an artwork image (upload file or enter URL).';
      setError(msg);
      notify.error('Missing Image', msg);
      return;
    }

    const sketchData = {
      title: title.trim(),
      category,
      medium: medium.trim() || 'Graphite & Charcoal on Paper',
      dimensions: dimensions.trim() || 'A3 (29.7 × 42.0 cm)',
      description: description.trim() || 'Original handmade graphite and charcoal portrait study by Tushar Lohar.',
      imageUrl: imageUrl.trim(),
      instagramPostUrl: instagramPostUrl.trim() || 'https://www.instagram.com/artist_tushar_02/',
      isFeatured,
      isForSale,
      price: isForSale && price ? Number(price) : 0,
      isSold: isForSale ? isSold : false,
      year: `${new Date().getFullYear()}`
    };

    const isEditing = Boolean(editingId);
    setIsPublishing(true);
    setError('');
    const toastId = notify.loading(
      isEditing ? 'Saving Changes...' : 'Publishing Sketch...',
      isEditing ? `Updating "${sketchData.title}"...` : `Uploading "${sketchData.title}" to your live portfolio...`
    );

    try {
      const saved = isEditing
        ? await updateArtwork(editingId, sketchData, artworkFile)
        : await addArtwork(sketchData, artworkFile);

      if (saved?._cloudSaved) {
        const doneMsg = isEditing
          ? `"${sketchData.title}" updated successfully!`
          : `"${sketchData.title}" is now published live on your portfolio!`;
        setSuccessMsg(doneMsg);
        notify.update(toastId, {
          type: 'success',
          title: isEditing ? 'Sketch Updated!' : 'Published Live!',
          message: doneMsg
        });
      } else {
        const warnMsg = saved?._error
          ? `Saved locally (${saved._error}).`
          : 'Backend unreachable; saved in local browser storage.';
        setSuccessMsg(`"${sketchData.title}" saved locally.`);
        notify.update(toastId, {
          type: 'warning',
          title: 'Saved Locally Only',
          message: warnMsg,
          duration: 5500
        });
      }

      setArtworkFile(null);
      handleCancelEdit();
      setTimeout(() => {
        setSuccessMsg('');
      }, 4000);
    } catch (err) {
      const errMsg = err?.message || 'Failed to publish sketch.';
      setError(errMsg);
      notify.update(toastId, {
        type: 'error',
        title: 'Publish Failed',
        message: errMsg
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const displayedArtworks = artworks.filter(
    (art) => filterCat === 'All' || art.category === filterCat
  );

  // Video upload handlers
  const handleVideoFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        const msg = 'Video file is too large (maximum allowed size: 100MB).';
        setVideoErrorMsg(msg);
        notify.error('Video Too Large', msg);
        return;
      }
      setVideoErrorMsg('');
      setSelectedVideoFile(file);
      const objUrl = URL.createObjectURL(file);
      setVideoLocalPreview(objUrl);
    }
  };

  const handlePublishVideo = async (e) => {
    e.preventDefault();
    if (!videoTitle.trim()) {
      const msg = 'Video Title is required.';
      setVideoErrorMsg(msg);
      notify.error('Missing Title', msg);
      return;
    }
    if (!selectedVideoFile && !videoUrlInput.trim()) {
      const msg = 'Please upload an MP4 video file or provide a video URL.';
      setVideoErrorMsg(msg);
      notify.error('Missing Video', msg);
      return;
    }

    setVideoPublishing(true);
    setVideoErrorMsg('');
    const publishedTitle = videoTitle.trim();
    const toastId = notify.loading(
      'Uploading Studio Video...',
      `Processing "${publishedTitle}" — please wait...`
    );

    try {
      const saved = await addVideo({
        title: publishedTitle,
        category: videoCategory,
        duration: videoDuration.trim() || '0:45',
        description: videoDescription.trim(),
        videoUrl: videoUrlInput.trim(),
        instagramReelUrl: videoInstaUrl.trim()
      }, selectedVideoFile);

      if (saved?._cloudSaved) {
        notify.update(toastId, {
          type: 'success',
          title: 'Video Published Live!',
          message: `"${publishedTitle}" is now live on your homepage.`
        });
      } else {
        notify.update(toastId, {
          type: 'warning',
          title: 'Video Saved Locally',
          message: saved?._error || 'Backend unreachable; saved in local cache.',
          duration: 5500
        });
      }

      setSuccessMsg(`"${publishedTitle}" video published live on website!`);
      setVideoTitle('');
      setVideoDuration('');
      setVideoDescription('');
      setVideoUrlInput('');
      setSelectedVideoFile(null);
      if (videoLocalPreview) URL.revokeObjectURL(videoLocalPreview);
      setVideoLocalPreview('');
      setVideoInstaUrl('');
    } catch (err) {
      setVideoErrorMsg('Failed to publish video: ' + err.message);
      notify.update(toastId, {
        type: 'error',
        title: 'Video Upload Failed',
        message: err.message
      });
    } finally {
      setVideoPublishing(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const handleDeleteVideo = (id, title) => {
    const vid = videos.find((v) => v.id === id) || { id, title };
    const thumbnail = vid.thumbnailUrl || (vid.posterUrl ? getFullImageUrl(vid.posterUrl) : null);
    setDeleteDialog({
      isOpen: true,
      type: 'video',
      id,
      item: vid,
      title: 'Delete Studio Video',
      itemName: title || vid.title || 'Studio Video',
      itemType: 'Studio Reel / Video',
      thumbnailUrl: thumbnail,
      isLoading: false,
      warningMessage: 'This studio video will be permanently removed from your showcase and Cloudinary storage.'
    });
  };

  // Execute confirmed deletion across any category (Artworks, Videos, Inquiries)
  const handleConfirmDelete = async () => {
    const { type, id, itemName } = deleteDialog;
    if (!type || !id) return;

    setDeleteDialog((prev) => ({ ...prev, isLoading: true }));

    try {
      if (type === 'artwork') {
        await deleteArtwork(id);
        if (editingId === id) {
          handleCancelEdit();
        }
        setSuccessMsg(`"${itemName}" has been permanently deleted.`);
        notify.success('Sketch Deleted', `"${itemName}" permanently removed.`);
      } else if (type === 'video') {
        await deleteVideo(id);
        setSuccessMsg(`Video "${itemName}" has been permanently deleted.`);
        notify.success('Video Deleted', `"${itemName}" permanently removed.`);
      } else if (type === 'inquiry') {
        if (/^[0-9a-fA-F]{24}$/.test(id)) {
          await inquiryApi.delete(id);
        } else {
          await deleteInquiry(id);
        }
        setInquiries((prev) => prev.filter((inq) => inq.id !== id));
        setSuccessMsg(`Commission order for "${itemName}" has been deleted.`);
        notify.success('Order Deleted', `Removed inquiry for "${itemName}".`);
      }
      setTimeout(() => setSuccessMsg(''), 3500);
      setDeleteDialog((prev) => ({ ...prev, isOpen: false, isLoading: false }));
    } catch (err) {
      console.error('Failed to delete item:', err);
      setError(`Failed to delete: ${err.message || 'Unknown error'}`);
      notify.error('Delete Failed', err.message || 'Could not delete item.');
      setDeleteDialog((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const handleToggleSold = async (art) => {
    const res = await toggleSoldStatus(art.id, art.isSold);
    if (res) {
      notify.success(
        !art.isSold ? 'Marked as Sold Out' : 'Marked as Available',
        `"${art.title}" status updated.`
      );
    }
  };

  const handleCloseDeleteDialog = () => {
    if (deleteDialog.isLoading) return;
    setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
  };

  const displayedInquiries = inquiries.filter(
    (inq) => inquiryStatusFilter === 'All' || inq.status === inquiryStatusFilter
  );

  const newInquiryCount = inquiries.filter((inq) => inq.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#06060a] text-slate-200 flex flex-col selection:bg-[#c5a059] selection:text-black">
      {/* Top Studio Header Bar */}
      <header className="sticky top-0 z-40 bg-[#09090f]/95 border-b border-white/10 backdrop-blur-md px-3 sm:px-6 md:px-12 py-3 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-4">
          {/* Top Row on Mobile (Brand + Logout); dissolved on Desktop via lg:contents */}
          <div className="flex items-center justify-between gap-2 w-full lg:contents">
            {/* Brand Title */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-1 lg:flex-initial min-w-0 lg:order-1">
              <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#e8c985] to-[#c5a059] text-black flex items-center justify-center font-bold shadow-md shadow-[#c5a059]/20">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-['Bebas_Neue',sans-serif] text-xl sm:text-2xl tracking-wider text-white truncate leading-none">
                    TUSHAR ARTS STUDIO
                  </span>
                  <span className="hidden sm:inline-block bg-[#c5a059]/15 border border-[#c5a059]/40 text-[#c5a059] text-[10px] font-mono px-2 py-0.5 rounded-full uppercase whitespace-nowrap">
                    CMS DASHBOARD
                  </span>
                </div>
                <span className="sm:hidden text-[10px] font-mono text-slate-500 block leading-tight truncate">
                  @ARTIST_TUSHAR_02
                </span>
                <span className="hidden sm:block text-[10px] font-mono text-slate-500 leading-tight truncate">
                  ARTIST: TUSHAR LOHAR (@ARTIST_TUSHAR_02)
                </span>
              </div>
            </div>

            {/* Right: Logout */}
            <div className="flex items-center shrink-0 lg:order-3">
              <button
                type="button"
                onClick={logoutOwner}
                className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg border border-rose-500/20 transition-colors cursor-pointer whitespace-nowrap"
                title="Logout from Studio"
              >
                <LogOut size={14} className="shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Center Tabs: Full-width adaptive flex on mobile, centered on desktop */}
          <div className="w-full lg:w-auto lg:order-2 flex items-center justify-between lg:justify-start gap-1 sm:gap-1.5 bg-[#141420] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveStudioTab('artworks')}
              className={`flex-auto lg:flex-none flex items-center justify-center gap-1 sm:gap-2 py-2 lg:py-1.5 px-2 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-semibold font-['Space_Grotesk',monospace] transition-all cursor-pointer whitespace-nowrap ${
                activeStudioTab === 'artworks'
                  ? 'bg-gradient-to-r from-[#e8c985] to-[#c5a059] text-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers size={13} className="shrink-0 sm:w-[14px] sm:h-[14px]" />
              <span>Sketches</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0 ${
                  activeStudioTab === 'artworks' ? 'bg-black/20 text-black' : 'bg-white/10 text-slate-400'
                }`}
              >
                {artworks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveStudioTab('videos');
                refreshVideos();
              }}
              className={`flex-auto lg:flex-none flex items-center justify-center gap-1 sm:gap-2 py-2 lg:py-1.5 px-2 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-semibold font-['Space_Grotesk',monospace] transition-all cursor-pointer whitespace-nowrap ${
                activeStudioTab === 'videos'
                  ? 'bg-gradient-to-r from-[#e8c985] to-[#c5a059] text-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <VideoIcon size={13} className="shrink-0 sm:w-[14px] sm:h-[14px]" />
              <span className="sm:hidden">Videos</span>
              <span className="hidden sm:inline">Studio Videos</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0 ${
                  activeStudioTab === 'videos' ? 'bg-black/20 text-black' : 'bg-white/10 text-slate-400'
                }`}
              >
                {videos.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveStudioTab('inquiries');
                loadInquiries();
              }}
              className={`flex-auto lg:flex-none flex items-center justify-center gap-1 sm:gap-2 py-2 lg:py-1.5 px-2 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-semibold font-['Space_Grotesk',monospace] transition-all cursor-pointer relative whitespace-nowrap ${
                activeStudioTab === 'inquiries'
                  ? 'bg-gradient-to-r from-[#e8c985] to-[#c5a059] text-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Inbox size={13} className="shrink-0 sm:w-[14px] sm:h-[14px]" />
              <span className="sm:hidden">Orders</span>
              <span className="hidden sm:inline">Commission Orders</span>
              {newInquiryCount > 0 ? (
                <span className="bg-rose-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-full animate-pulse whitespace-nowrap shrink-0 leading-none">
                  <span className="sm:hidden">{newInquiryCount}</span>
                  <span className="hidden sm:inline">{newInquiryCount} NEW</span>
                </span>
              ) : (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none shrink-0 ${
                    activeStudioTab === 'inquiries' ? 'bg-black/20 text-black' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {inquiries.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 py-6 sm:py-8 space-y-10">
        {/* VIEW 1: Commission Orders & Client Inquiries */}
        {activeStudioTab === 'inquiries' && (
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
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteInquiry}
                    onImageClick={(url, name) => setActiveLightboxImage({ url, name })}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-[#0e0e16] border border-dashed border-white/10 rounded-2xl p-8 space-y-3">
                <div className="w-14 h-14 rounded-full bg-white/5 text-[#c5a059] flex items-center justify-center mx-auto">
                  <Inbox size={26} />
                </div>
                <h3 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide">
                  No Commission Orders Found
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  When visitors or art collectors submit a sketch request with their reference photograph, it will appear here in real-time.
                </p>
              </div>
            )}
          </div>
        )}

        {/* VIEW: Studio Videos & Timelapse Reels CMS */}
        {activeStudioTab === 'videos' && (
          <div className="space-y-12 animate-in fade-in duration-300 text-left">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] tracking-widest uppercase block mb-1">
                  STUDIO IN MOTION
                </span>
                <h1 className="font-['Bebas_Neue',sans-serif] text-3xl sm:text-4xl md:text-5xl text-white tracking-wide leading-none">
                  Studio Videos & Timelapse Reels ({videos.length})
                </h1>
                <p className="text-xs md:text-sm text-slate-400 max-w-xl mt-1">
                  Upload drawing timelapses, speed sketches, and reels. Uploaded videos appear automatically on the homepage showcase.
                </p>
              </div>
            </div>

            {/* Video Error Message */}
            {videoErrorMsg && (
              <div className="p-4 bg-rose-950/70 border border-rose-500/40 rounded-xl text-xs md:text-sm text-rose-300 flex items-center justify-between shadow-xl">
                <span>{videoErrorMsg}</span>
                <button
                  type="button"
                  onClick={() => setVideoErrorMsg('')}
                  className="text-rose-400 hover:text-white font-mono text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* 2-Column Workspace: Form & Live Player Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Video Upload Form */}
              <div className="lg:col-span-7 bg-[#0e0e16] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 space-y-6">
                <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                  <Film size={20} className="text-[#c5a059]" />
                  <h3 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide">
                    Upload New Studio Video
                  </h3>
                </div>

                <form onSubmit={handlePublishVideo} className="space-y-5">
                  {/* Video Title */}
                  <div>
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                      Video Title <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="e.g. Hyper-Realistic Eye Shading Timelapse"
                      className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                    />
                  </div>

                  {/* Category & Duration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={videoCategory}
                        onChange={(e) => setVideoCategory(e.target.value)}
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white outline-none cursor-pointer"
                      >
                        <option value="Process Timelapse">Process Timelapse</option>
                        <option value="Speed Drawing">Speed Drawing</option>
                        <option value="Studio Reel">Studio Reel</option>
                        <option value="Commission Reveal">Commission Reveal</option>
                        <option value="Micro-Texture Study">Micro-Texture Study</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                        Duration (e.g. 0:45)
                      </label>
                      <input
                        type="text"
                        value={videoDuration}
                        onChange={(e) => setVideoDuration(e.target.value)}
                        placeholder="e.g. 0:45 or 1:12"
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Video Description */}
                  <div>
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                      Description & Process Details
                    </label>
                    <textarea
                      rows={2}
                      value={videoDescription}
                      onChange={(e) => setVideoDescription(e.target.value)}
                      placeholder="Brief note on pencils, blending technique, or hours spent..."
                      className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all resize-y"
                    />
                  </div>

                  {/* Video Source Selection (File or URL) */}
                  <div className="bg-[#12121c] border border-white/10 rounded-xl p-5 space-y-4">
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-[#c5a059]">
                      Video Source <span className="text-rose-400">*</span>
                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      {/* Option A: Local File Upload */}
                      <div>
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#c5a059]/50 rounded-xl p-5 cursor-pointer bg-[#181826] transition-all group">
                          <Upload size={24} className="text-[#c5a059] group-hover:scale-110 transition-transform mb-1.5" />
                          <span className="text-xs text-white font-medium text-center">
                            {selectedVideoFile ? selectedVideoFile.name : 'Upload MP4 / WebM File'}
                          </span>
                          <span className="text-[10px] text-slate-500 mt-1">MP4, WebM up to 100MB</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoFileSelect}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Option B: Direct URL */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono text-slate-400 block">
                          OR Paste Video URL:
                        </span>
                        <div className="relative">
                          <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input
                            type="url"
                            value={videoUrlInput}
                            onChange={(e) => {
                              setVideoUrlInput(e.target.value);
                              setSelectedVideoFile(null);
                            }}
                            placeholder="https://your-domain.com/video.mp4"
                            className="w-full bg-[#181826] border border-white/10 focus:border-[#c5a059] rounded-xl py-2.5 pl-10 pr-3 text-xs text-white placeholder-slate-500 outline-none"
                          />
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          Direct video links or CDN URLs supported.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Instagram Reel Link */}
                  <div>
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                      Instagram Reel URL (Optional)
                    </label>
                    <div className="relative">
                      <InstagramIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="url"
                        value={videoInstaUrl}
                        onChange={(e) => setVideoInstaUrl(e.target.value)}
                        placeholder="https://www.instagram.com/reel/C-example123/"
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl py-3 pl-10 pr-3 text-xs md:text-sm text-white placeholder-slate-500 outline-none transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={videoPublishing}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#e8c985] to-[#c5a059] hover:from-[#f5dca2] hover:to-[#e8c985] text-black font-semibold text-sm py-3.5 rounded-xl shadow-xl shadow-[#c5a059]/20 transition-all duration-300 cursor-pointer disabled:opacity-60"
                  >
                    <Film size={18} />
                    <span>{videoPublishing ? 'Uploading & Processing Video...' : 'Publish Video to Homepage'}</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Live Video Player Preview */}
              <div className="lg:col-span-5 bg-[#0e0e16] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 space-y-4">
                <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] tracking-wider uppercase block">
                  ✦ Live Player Preview
                </span>

                <div className="relative aspect-[9/16] max-h-[460px] w-full rounded-2xl overflow-hidden bg-black border border-white/10 flex items-center justify-center mx-auto shadow-2xl">
                  {videoLocalPreview || videoUrlInput ? (
                    <video
                      key={videoLocalPreview || videoUrlInput}
                      src={videoLocalPreview || videoUrlInput}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-500 space-y-2">
                      <VideoIcon size={44} className="mx-auto opacity-30 text-[#c5a059]" />
                      <span className="text-xs font-mono block">Video Preview will appear here</span>
                      <span className="text-[10px] text-slate-600 block">Select a file on the left</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-mono text-[#c5a059] border border-white/10">
                    {videoCategory}
                  </div>
                </div>

                <div>
                  <h4 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide truncate">
                    {videoTitle || 'Your Video Title'}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {videoDescription || 'Video description will appear on the homepage card.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Section: All Published Videos Grid */}
            <div className="bg-[#0e0e16] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-['Bebas_Neue',sans-serif] text-2xl sm:text-3xl text-white tracking-wide leading-none">
                    Published Videos ({videos.length})
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage and play all drawing process videos featured on your site.
                  </p>
                </div>
              </div>

              {videos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {videos.map((vid) => (
                    <div
                      key={vid.id}
                      className="bg-[#12121c] border border-white/10 hover:border-[#c5a059]/40 rounded-2xl overflow-hidden p-3.5 sm:p-4 flex flex-col justify-between transition-all shadow-xl group"
                    >
                      <div className="space-y-3">
                        <div className="relative aspect-[9/16] max-h-72 mx-auto w-full rounded-xl overflow-hidden bg-black">
                          <video
                            src={vid.videoUrl}
                            preload="metadata"
                            controls
                            playsInline
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 bg-black/80 text-[10px] text-[#c5a059] px-2 py-0.5 rounded-full font-mono">
                            {vid.category}
                          </span>
                          {vid.duration && (
                            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                              {vid.duration}
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="font-['Bebas_Neue',sans-serif] text-xl text-white tracking-wide line-clamp-1">
                            {vid.title}
                          </h4>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">
                            {vid.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4">
                        {vid.instagramReelUrl ? (
                          <a
                            href={vid.instagramReelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-[#c5a059] text-xs font-mono flex items-center gap-1"
                          >
                            <span>Instagram Reel</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">Local Studio Video</span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(vid.id, vid.title)}
                          className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-1.5 rounded-lg border border-rose-500/20 transition-colors cursor-pointer"
                          title="Delete this video"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-[#12121c] border border-dashed border-white/10 rounded-xl p-8 space-y-2">
                  <VideoIcon size={36} className="mx-auto text-[#c5a059] opacity-40" />
                  <h4 className="font-['Bebas_Neue',sans-serif] text-2xl text-white">No Videos Uploaded Yet</h4>
                  <p className="text-xs text-slate-400">Use the form above to upload your first drawing timelapse video!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: Portfolio Sketches CMS (Publish, Edit & Manage) */}
        {activeStudioTab === 'artworks' && (
          <div className="space-y-12 animate-in fade-in duration-300 text-left">
            {/* Success Alert Banner */}
            {successMsg && (
              <div className="p-4 bg-emerald-950/70 border border-emerald-500/40 rounded-xl text-sm text-emerald-300 flex items-center justify-between shadow-xl animate-in slide-in-from-top-3 duration-300">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Check size={16} className="text-emerald-400" />
                  </div>
                  <span>{successMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccessMsg('')}
                  className="text-emerald-400 hover:text-emerald-200 text-xs cursor-pointer font-mono"
                >
                  Dismiss ✕
                </button>
              </div>
            )}

            {/* Top Studio Hero Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 text-left">
              <div>
                <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] tracking-widest uppercase block mb-1">
                  FULL-PAGE CREATION STUDIO
                </span>
                <h1 className="font-['Bebas_Neue',sans-serif] text-3xl sm:text-4xl md:text-5xl text-white tracking-wide leading-none">
                  {editingId ? 'Edit Portfolio Sketch' : 'Publish & Manage Sketches'}
                </h1>
                <p className="text-sm text-slate-400 max-w-xl mt-1">
                  {editingId
                    ? 'Modify title, medium, dimensions, image, or Instagram link and click Save to apply changes live.'
                    : 'Add new pencil portraits, link their Instagram posts, or edit existing sketches in your portfolio.'}
                </p>
              </div>
            </div>

            {/* Active Edit Mode Notification Banner */}
            {editingId && (
              <div className="bg-gradient-to-r from-amber-500/15 via-[#c5a059]/15 to-amber-500/15 border border-[#c5a059]/40 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#c5a059]/20 text-[#c5a059] flex items-center justify-center shrink-0">
                    <Pencil size={15} />
                  </div>
                  <div>
                    <span className="text-[10px] font-['Space_Grotesk',monospace] uppercase text-[#c5a059] font-semibold tracking-wider block">
                      EDIT MODE ACTIVE
                    </span>
                    <span className="text-xs text-white">
                      You are editing: <strong>&ldquo;{title || 'Selected Artwork'}&rdquo;</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs px-4 py-2 rounded-lg font-mono transition-colors cursor-pointer flex items-center justify-center gap-1.5 w-fit"
                >
                  <X size={13} />
                  <span>Cancel Edit & Return to New Form</span>
                </button>
              </div>
            )}

            {/* Split Screen Workspace: Form (Left) & Real-Time Card Preview (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start text-left">
              {/* Left Column: Form (Supports both Add & Edit) */}
              <div
                id="sketch-form-section"
                className="lg:col-span-7 bg-[#0e0e16] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 shadow-xl space-y-6 scroll-mt-24"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    {editingId ? (
                      <>
                        <Pencil size={18} className="text-[#c5a059]" />
                        <h3 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide">
                          Edit Sketch: {title || 'Artwork'}
                        </h3>
                        <span className="bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/40 text-[10px] font-mono px-2 py-0.5 rounded-full uppercase ml-1">
                          EDITING
                        </span>
                      </>
                    ) : (
                      <>
                        <Plus size={18} className="text-[#c5a059]" />
                        <h3 className="font-['Bebas_Neue',sans-serif] text-2xl text-white tracking-wide">
                          Add New Sketch Form
                        </h3>
                      </>
                    )}
                  </div>

                  {editingId ? (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="text-xs text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500/25 px-3 py-1.5 rounded-lg border border-rose-500/30 transition-colors cursor-pointer flex items-center gap-1 font-mono font-medium"
                      title="Discard changes and exit edit mode"
                    >
                      <X size={12} />
                      <span>Cancel Edit</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-500 uppercase">
                      Fields marked <span className="text-rose-400">*</span> are required
                    </span>
                  )}
                </div>

                {error && (
                  <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-400" /> {error}
                  </div>
                )}

                <form onSubmit={handlePublish} className="space-y-5">
                  {/* Row 1: Title & Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                        Artwork Title <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Portrait of Resilience"
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white outline-none cursor-pointer"
                      >
                        {ARTWORK_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 2: Medium & Dimensions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <PresetOrCustomSelect
                      label="Medium & Tools"
                      value={medium}
                      isCustom={isCustomMedium}
                      options={MEDIUM_OPTIONS}
                      onSelectPreset={(val) => {
                        setIsCustomMedium(false);
                        setMedium(val);
                      }}
                      onSelectCustom={() => {
                        setIsCustomMedium(true);
                        setMedium('');
                      }}
                      onCustomChange={setMedium}
                      customOptionLabel="Custom Medium (Type Manually)"
                      placeholder="e.g. Mixed Media & Gold Leaf on Canvas"
                    />

                    <PresetOrCustomSelect
                      label="Dimensions"
                      value={dimensions}
                      isCustom={isCustomDimensions}
                      options={DIMENSION_OPTIONS}
                      onSelectPreset={(val) => {
                        setIsCustomDimensions(false);
                        setDimensions(val);
                      }}
                      onSelectCustom={() => {
                        setIsCustomDimensions(true);
                        setDimensions('');
                      }}
                      onCustomChange={setDimensions}
                      customOptionLabel="Custom Size (Type Manually)"
                      placeholder="e.g. 20 × 30 inches"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                      Artwork Description & Notes
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the facial expression, light study, hours invested, or texture details..."
                      className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all resize-y"
                    />
                  </div>

                  {/* Image Source Selection */}
                  <div className="bg-[#12121c] border border-white/10 rounded-xl p-5 space-y-4">
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-[#c5a059]">
                      Artwork Image Source <span className="text-rose-400">*</span>
                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      {/* Option A: Local File Upload */}
                      <div>
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#c5a059]/50 rounded-xl p-5 cursor-pointer bg-[#181826] transition-all group">
                          <Upload size={24} className="text-[#c5a059] group-hover:scale-110 transition-transform mb-1.5" />
                          <span className="text-xs text-white font-medium">Upload From Your Computer</span>
                          <span className="text-[10px] text-slate-500 mt-1">JPG, PNG, WebP up to 5MB</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Option B: Direct Web Image URL */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono text-slate-400 block">
                          OR Paste Image Web Link:
                        </span>
                        <div className="relative">
                          <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input
                            type="url"
                            value={imageUrl.startsWith('data:') ? '' : imageUrl}
                            onChange={handleUrlChange}
                            placeholder="https://your-domain.com/artwork.jpg"
                            className="w-full bg-[#181826] border border-white/10 focus:border-[#c5a059] rounded-xl py-2.5 pl-10 pr-3 text-xs text-white placeholder-slate-500 outline-none"
                          />
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          Supports direct image links from Cloudinary, Imgur, Unsplash, etc.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Instagram Post Link */}
                  <div>
                    <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                      Instagram Post URL
                    </label>
                    <div className="relative">
                      <InstagramIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="url"
                        value={instagramPostUrl}
                        onChange={(e) => setInstagramPostUrl(e.target.value)}
                        placeholder="https://www.instagram.com/p/C-example123/"
                        className="w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl py-3 pl-10 pr-3 text-xs md:text-sm text-white placeholder-slate-500 outline-none transition-all font-mono"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-1">
                      When visitors click &quot;View Original on Instagram&quot;, they will directly open this specific post!
                    </span>
                  </div>

                  {/* Feature Toggle Switch */}
                  <div className="flex items-center justify-between p-4 bg-[#141420] border border-white/10 rounded-xl">
                    <div>
                      <span className="font-['Space_Grotesk',monospace] text-xs font-semibold text-white block">
                        Feature on Homepage Carousel
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Display prominently in the top &quot;Featured Sketches&quot; section on the homepage.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-5 h-5 rounded border-white/20 text-[#c5a059] focus:ring-[#c5a059] bg-[#1a1a28] cursor-pointer"
                    />
                  </div>

                  {/* Selling & Pricing Configuration */}
                  <div className="bg-[#12121c] border border-white/10 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-['Space_Grotesk',monospace] text-xs font-semibold text-white block">
                            Available for Sale (Shop / Store)
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/40 font-bold">
                            COMMERCE
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          Allow collectors and art enthusiasts to purchase this original hand-drawn artwork.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isForSale}
                        onChange={(e) => setIsForSale(e.target.checked)}
                        className="w-5 h-5 rounded border-white/20 text-[#c5a059] focus:ring-[#c5a059] bg-[#1a1a28] cursor-pointer"
                      />
                    </div>

                    {isForSale && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 animate-in fade-in duration-200">
                        <div>
                          <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                            Original Sketch Price (₹ INR) <span className="text-rose-400">*</span>
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c5a059] font-bold text-sm">
                              ₹
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={price}
                              onChange={(e) => setPrice(e.target.value)}
                              placeholder="e.g. 3499"
                              className="w-full bg-[#181826] border border-white/10 focus:border-[#c5a059] rounded-xl py-3 pl-8 pr-3 text-sm text-white placeholder-slate-500 outline-none transition-all font-mono"
                            />
                          </div>
                          <span className="text-[10px] text-slate-500 block mt-1">
                            Set price in Indian Rupees (INR) for this original piece.
                          </span>
                        </div>

                        <div>
                          <label className="block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5">
                            Availability Status
                          </label>
                          <div className="flex items-center justify-between p-3 bg-[#181826] border border-white/10 rounded-xl mt-0.5">
                            <div>
                              <span className="text-xs text-white font-medium block">
                                {isSold ? '🔴 Marked as Sold Out' : '🟢 Available for Purchase'}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {isSold ? 'Shows "Sold Out" to visitors' : 'Shows "Buy Original" WhatsApp checkout'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setIsSold(!isSold)}
                              className={`text-xs px-3 py-1.5 rounded-lg font-mono font-medium border transition-all cursor-pointer ${
                                isSold
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                              }`}
                            >
                              {isSold ? 'Mark Available' : 'Mark Sold'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={isPublishing}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#e8c985] to-[#c5a059] hover:from-[#f5dca2] hover:to-[#e8c985] text-black font-semibold text-sm py-3.5 rounded-xl shadow-xl shadow-[#c5a059]/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                      {isPublishing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>{editingId ? 'Saving Changes...' : 'Uploading & Publishing...'}</span>
                        </>
                      ) : editingId ? (
                        <>
                          <Check size={18} />
                          <span>Save & Update Sketch</span>
                        </>
                      ) : (
                        <>
                          <Plus size={18} />
                          <span>Publish Sketch to Live Portfolio</span>
                        </>
                      )}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="flex items-center justify-center gap-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs px-6 py-3.5 rounded-xl transition-all cursor-pointer font-mono font-semibold"
                        title="Discard changes and exit edit mode"
                      >
                        <X size={14} />
                        <span>Cancel Edit</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Right Column: Real-Time Live Card Preview */}
              <div className="lg:col-span-5 sticky top-28 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] tracking-wider uppercase flex items-center gap-1.5">
                    <Sparkles size={14} /> Real-Time Live Card Preview
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    Visitor Viewport
                  </span>
                </div>

                {/* Exact Replicated Card */}
                <div className="bg-[#111118] border border-white/15 hover:border-[#c5a059]/50 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
                  <div className="relative w-full h-80 bg-black/80 flex items-center justify-center overflow-hidden">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt={title || 'Preview'}
                        className="w-full h-full object-cover contrast-105 block"
                      />
                    ) : (
                      <div className="text-center p-6 text-slate-500">
                        <Upload size={36} className="mx-auto mb-2 opacity-40 text-[#c5a059]" />
                        <span className="text-xs font-mono block">Image Preview will appear here</span>
                        <span className="text-[10px] text-slate-600">Select a file or paste URL on the left</span>
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-black/85 border border-white/15 backdrop-blur-md font-['Space_Grotesk',monospace] text-[10px] tracking-wider text-[#c5a059] px-3 py-1 rounded-full">
                      {category}
                    </div>
                    {isFeatured && (
                      <div className="absolute top-4 right-4 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded-full">
                        FEATURED
                      </div>
                    )}
                    {isForSale && (
                      <div className={`absolute bottom-4 left-4 border text-[11px] font-mono font-bold px-3 py-1 rounded-full backdrop-blur-md shadow-lg ${
                        isSold
                          ? 'bg-rose-950/80 border-rose-500/50 text-rose-300'
                          : 'bg-black/90 border-[#c5a059] text-[#c5a059]'
                      }`}>
                        ₹{price || 0} {isSold ? '• SOLD OUT' : '• FOR SALE'}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 font-['Space_Grotesk',monospace] text-xs text-slate-400 mb-2">
                      <span>{new Date().getFullYear()}</span>
                      <span className="text-[#c5a059]">•</span>
                      <span>{dimensions}</span>
                    </div>

                    <h3 className="font-['Bebas_Neue',sans-serif] text-3xl tracking-wide text-white mb-1.5 leading-tight">
                      {title || 'Your Artwork Title'}
                    </h3>
                    <p className="text-xs text-slate-400 mb-3 truncate font-mono">
                      {medium}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mb-5 line-clamp-2">
                      {description || 'Your description will appear here on the artwork card.'}
                    </p>

                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="font-['Space_Grotesk',monospace] text-xs text-[#c5a059] font-medium">
                        Explore Sketch →
                      </span>
                      <div className="text-slate-400 p-1.5 bg-white/5 border border-white/10 rounded-full">
                        <InstagramIcon size={14} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Guide Tip */}
                <div className="p-4 bg-[#101018] border border-white/10 rounded-xl text-xs text-slate-400 space-y-1">
                  <strong className="text-slate-200 block font-['Space_Grotesk',monospace]">
                    ✦ Instant Publishing & Editing
                  </strong>
                  <p className="leading-relaxed">
                    Changes are saved directly to your live MongoDB &amp; Cloudinary studio and appear on your website immediately.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Section: Visual Portfolio Manager Table */}
            <div className="bg-[#0e0e16] border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 space-y-6 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-['Bebas_Neue',sans-serif] text-2xl sm:text-3xl text-white tracking-wide leading-none">
                    All Portfolio Sketches ({artworks.length})
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Edit, delete, inspect, and manage every sketch in your portfolio.
                  </p>
                </div>

                {/* Actions: Category Filter & Restore Defaults */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal size={14} className="text-[#c5a059]" />
                    <select
                      value={filterCat}
                      onChange={(e) => setFilterCat(e.target.value)}
                      className="bg-[#161622] border border-white/10 text-xs text-slate-200 rounded-lg p-2 outline-none cursor-pointer"
                    >
                      {ARTWORK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleSyncArtworks}
                    className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-lg font-mono transition-colors cursor-pointer"
                    title="Sync artworks with live MongoDB database"
                  >
                    <RotateCcw size={12} />
                    <span>Sync Database</span>
                  </button>
                </div>
              </div>

              {/* Sketches Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {displayedArtworks.map((art) => (
                  <div
                    key={art.id}
                    className={`bg-[#12121c] border rounded-xl overflow-hidden p-3 flex flex-col justify-between transition-all ${
                      editingId === art.id
                        ? 'border-[#c5a059] shadow-lg shadow-[#c5a059]/20 ring-1 ring-[#c5a059]'
                        : 'border-white/10 hover:border-[#c5a059]/40'
                    }`}
                  >
                    <div>
                      <div className="relative w-full h-44 rounded-lg overflow-hidden bg-black/60 mb-3">
                        <img
                          src={art.imageUrl}
                          alt={art.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute top-2 left-2 bg-black/80 text-[10px] text-[#c5a059] px-2 py-0.5 rounded-full font-mono">
                          {art.category}
                        </span>
                        {art.isFeatured && (
                          <span className="absolute top-2 right-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-mono px-1.5 py-0.5 rounded">
                            FEATURED
                          </span>
                        )}
                        {art.isForSale && (
                          <span
                            className={`absolute bottom-2 left-2 text-[9px] font-mono px-2 py-0.5 rounded-full font-bold shadow ${
                              art.isSold
                                ? 'bg-rose-500/80 text-white'
                                : 'bg-[#c5a059] text-black'
                            }`}
                          >
                            ₹{art.price || 0} {art.isSold ? '• SOLD' : '• FOR SALE'}
                          </span>
                        )}
                      </div>

                      <h4 className="font-['Bebas_Neue',sans-serif] text-xl text-white tracking-wide truncate">
                        {art.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate mb-1">
                        {art.medium}
                      </p>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        {art.dimensions} • {art.year}
                      </span>
                    </div>

                    {/* Card Actions: Instagram, Toggle Sold, Edit, Delete */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-3 gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <a
                          href={art.instagramPostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-[#c5a059] text-[11px] font-mono flex items-center gap-0.5"
                        >
                          <span>IG</span>
                          <ExternalLink size={10} />
                        </a>
                        {art.isForSale && (
                          <button
                            type="button"
                            onClick={() => handleToggleSold(art)}
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                              art.isSold
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                            }`}
                            title={art.isSold ? 'Mark artwork as Available' : 'Mark artwork as Sold Out'}
                          >
                            {art.isSold ? 'Set Available' : 'Set Sold'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {editingId === art.id ? (
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="flex items-center gap-1 text-rose-300 hover:text-white bg-rose-500/20 hover:bg-rose-500/40 text-[11px] font-mono px-2 py-1 rounded-lg border border-rose-500/40 transition-colors cursor-pointer"
                            title="Cancel editing this sketch"
                          >
                            <X size={11} />
                            <span>Cancel Edit</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(art)}
                            className="flex items-center gap-1 text-[#c5a059] hover:text-amber-200 bg-[#c5a059]/10 hover:bg-[#c5a059]/20 text-[11px] font-mono px-2 py-1 rounded-lg border border-[#c5a059]/30 transition-colors cursor-pointer"
                            title="Edit this sketch"
                          >
                            <Pencil size={11} />
                            <span>Edit</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteArtwork(art)}
                          className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-1 rounded-lg border border-rose-500/20 transition-colors cursor-pointer"
                          title="Delete this sketch"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fullscreen Photo Lightbox Modal for Commission Inspection */}
      {activeLightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveLightboxImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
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
          </div>
        </div>
      )}
      {/* Reusable Luxury Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteDialog.isOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title={deleteDialog.title}
        itemName={deleteDialog.itemName}
        itemType={deleteDialog.itemType}
        thumbnailUrl={deleteDialog.thumbnailUrl}
        isLoading={deleteDialog.isLoading}
        warningMessage={deleteDialog.warningMessage}
      />
    </div>
  );
}
