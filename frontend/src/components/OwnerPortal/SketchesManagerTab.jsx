import { useState } from 'react';
import {
  Plus,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Check,
  Trash2,
  ExternalLink,
  SlidersHorizontal,
  X,
  Pencil,
  RotateCcw,
  Loader2
} from 'lucide-react';
import InstagramIcon from '../common/InstagramIcon';
import MediaDropzone from '../common/MediaDropzone';
import PresetOrCustomSelect from './PresetOrCustomSelect';
import { useNotification } from '../../context/notificationStore';
import { ARTWORK_CATEGORIES, MEDIUM_OPTIONS, DIMENSION_OPTIONS } from '../../data/artworks';
import { compressImageFile } from '../../utils/imageCompression';

export default function SketchesManagerTab({
  artworks,
  addArtwork,
  updateArtwork,
  refreshArtworks,
  onToggleSold,
  onDeleteArtwork
}) {
  const notify = useNotification();

  // Edit State
  const [editingId, setEditingId] = useState(null);

  // Form Fields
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
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [filterCat, setFilterCat] = useState('All');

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
    setCompressionInfo(null);
    setIsCompressingImage(false);
    setInstagramPostUrl('');
    setIsFeatured(true);
    setIsForSale(false);
    setPrice('');
    setIsSold(false);
    setError('');
  };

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
    setArtworkFile(null);
    setCompressionInfo(null);
    setIsCompressingImage(false);
    setInstagramPostUrl(art.instagramPostUrl || '');
    setIsFeatured(art.isFeatured ?? true);
    setIsForSale(art.isForSale ?? false);
    setPrice(art.price ? art.price.toString() : '');
    setIsSold(art.isSold ?? false);
    setError('');

    const formEl = document.getElementById('sketch-form-section');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  const handleImageAccepted = async (file) => {
    setError('');
    setIsCompressingImage(true);
    try {
      const result = await compressImageFile(file, {
        maxDimension: 1920,
        quality: 0.82
      });
      setArtworkFile(result.file);
      setCompressionInfo(result);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(result.file);
    } finally {
      setIsCompressingImage(false);
    }
  };

  const handleClearImage = () => {
    setArtworkFile(null);
    setCompressionInfo(null);
    if (imageUrl.startsWith('data:')) {
      setImageUrl('');
      setImagePreview('');
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImagePreview(url);
    setArtworkFile(null);
    setCompressionInfo(null);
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
      description:
        description.trim() || 'Original handmade graphite and charcoal portrait study by Tushar Lohar.',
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
      isEditing
        ? `Updating "${sketchData.title}"...`
        : `Uploading "${sketchData.title}" to your live portfolio...`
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

  return (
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
            <span>Cancel Edit &amp; Return to New Form</span>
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
                Artwork Description &amp; Notes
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
                <MediaDropzone
                  accept="image/*"
                  maxSizeMB={20}
                  title="Upload From Your Computer"
                  subtitle="JPG, PNG, WebP up to 20MB (auto-compressed)"
                  selectedFile={artworkFile}
                  previewUrl={artworkFile ? imagePreview : ''}
                  previewLabel="Artwork Selected"
                  showImagePreview={Boolean(artworkFile && imagePreview)}
                  isCompressing={isCompressingImage}
                  compressionInfo={compressionInfo}
                  onFileAccepted={handleImageAccepted}
                  onClear={handleClearImage}
                  onValidationError={(msg) => {
                    setError(msg);
                    notify.error('Invalid Image', msg);
                  }}
                />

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
                disabled={isPublishing || isCompressingImage}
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
                    <span>Save &amp; Update Sketch</span>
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
                <div
                  className={`absolute bottom-4 left-4 border text-[11px] font-mono font-bold px-3 py-1 rounded-full backdrop-blur-md shadow-lg ${
                    isSold
                      ? 'bg-rose-950/80 border-rose-500/50 text-rose-300'
                      : 'bg-black/90 border-[#c5a059] text-[#c5a059]'
                  }`}
                >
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
              ✦ Instant Publishing &amp; Editing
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

          {/* Actions: Category Filter & Sync Database */}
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
                      onClick={() => onToggleSold(art)}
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
                    onClick={() =>
                      onDeleteArtwork(art, editingId === art.id ? handleCancelEdit : undefined)
                    }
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
  );
}
