import { useState, useEffect } from 'react';
import DeleteConfirmModal from '../common/DeleteConfirmModal';
import StudioHeader from './StudioHeader';
import SketchesManagerTab from './SketchesManagerTab';
import VideosManagerTab from './VideosManagerTab';
import InquiriesManagerTab from './InquiriesManagerTab';
import { useArtworks } from '../../context/artworkStore';
import { useNotification } from '../../context/notificationStore';
import { getInquiries, updateInquiryStatus, deleteInquiry } from '../../utils/inquiryStorage';
import { inquiryApi, getFullImageUrl } from '../../api/apiClient';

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
    updateVideo,
    deleteVideo,
    refreshVideos,
    refreshArtworks,
    logoutOwner
  } = useArtworks();

  // Active Main Studio Tab (persisted across refresh)
  const [activeStudioTab, setActiveStudioTabState] = useState(() => {
    const saved = localStorage.getItem('tlarts_studio_tab');
    return saved === 'videos' || saved === 'inquiries' ? saved : 'artworks';
  });

  const setActiveStudioTab = (tab) => {
    setActiveStudioTabState(tab);
    localStorage.setItem('tlarts_studio_tab', tab);
  };

  // Commission Inquiries State (Backend API + IndexedDB fallback)
  const [inquiries, setInquiries] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  // Reusable Luxury Delete Confirmation Dialog State
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    type: null, // 'artwork' | 'video' | 'inquiry'
    id: null,
    title: '',
    itemName: '',
    itemType: '',
    thumbnailUrl: null,
    isLoading: false,
    warningMessage: null,
    onAfterConfirm: null
  });

  // Fetch inquiries from Live Backend API with IndexedDB fallback
  const fetchInquiries = async () => {
    try {
      const liveRecords = await inquiryApi.getAll();
      if (Array.isArray(liveRecords) && liveRecords.length > 0) {
        return liveRecords.map((inq) => ({
          ...inq,
          id: inq._id || inq.id,
          date: inq.createdAt || inq.date || new Date().toISOString()
        }));
      }
    } catch (apiErr) {
      console.warn('Backend inquiry load notice:', apiErr.message);
    }
    return getInquiries();
  };

  const loadInquiries = async () => {
    setInquiriesLoading(true);
    try {
      const records = await fetchInquiries();
      setInquiries(records);
    } catch (e) {
      console.error('Failed to load inquiries:', e);
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchInquiries()
      .then((records) => {
        if (!cancelled) setInquiries(records);
      })
      .catch((e) => {
        console.error('Failed to load inquiries:', e);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectTab = (tab) => {
    setActiveStudioTab(tab);
    if (tab === 'videos') {
      refreshVideos();
    } else if (tab === 'inquiries') {
      loadInquiries();
    }
  };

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

  const handleRequestDeleteInquiry = (inquiryOrId) => {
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
      title: 'Delete Commission Order',
      itemName: `${name}${inq.sketchType ? ` (${inq.sketchType})` : ''}`,
      itemType: 'Commission Order',
      thumbnailUrl: photo,
      isLoading: false,
      warningMessage:
        'This client commission request and any associated reference photo will be permanently deleted.',
      onAfterConfirm: null
    });
  };

  const handleRequestDeleteArtwork = (art, onAfterConfirm) => {
    setDeleteDialog({
      isOpen: true,
      type: 'artwork',
      id: art.id,
      title: 'Delete Artwork',
      itemName: art.title || 'Untitled Artwork',
      itemType: art.category || 'Artwork',
      thumbnailUrl: art.imageUrl ? getFullImageUrl(art.imageUrl) : null,
      isLoading: false,
      warningMessage:
        'This artwork and its image file will be permanently deleted from Cloudinary and your portfolio.',
      onAfterConfirm: onAfterConfirm || null
    });
  };

  const handleRequestDeleteVideo = (id, title, onAfterConfirm) => {
    const vid = videos.find((v) => v.id === id) || { id, title };
    const thumbnail = vid.thumbnailUrl || (vid.posterUrl ? getFullImageUrl(vid.posterUrl) : null);
    setDeleteDialog({
      isOpen: true,
      type: 'video',
      id,
      title: 'Delete Studio Video',
      itemName: title || vid.title || 'Studio Video',
      itemType: 'Studio Reel / Video',
      thumbnailUrl: thumbnail,
      isLoading: false,
      warningMessage:
        'This studio video will be permanently removed from your showcase and Cloudinary storage.',
      onAfterConfirm: onAfterConfirm || null
    });
  };

  const handleConfirmDelete = async () => {
    const { type, id, itemName, onAfterConfirm } = deleteDialog;
    if (!type || !id) return;

    setDeleteDialog((prev) => ({ ...prev, isLoading: true }));

    try {
      if (type === 'artwork') {
        await deleteArtwork(id);
        onAfterConfirm?.();
        notify.success('Sketch Deleted', `"${itemName}" permanently removed.`);
      } else if (type === 'video') {
        await deleteVideo(id);
        onAfterConfirm?.();
        notify.success('Video Deleted', `"${itemName}" permanently removed.`);
      } else if (type === 'inquiry') {
        if (/^[0-9a-fA-F]{24}$/.test(id)) {
          await inquiryApi.delete(id);
        } else {
          await deleteInquiry(id);
        }
        setInquiries((prev) => prev.filter((inq) => inq.id !== id));
        notify.success('Order Deleted', `Removed inquiry for "${itemName}".`);
      }
      setDeleteDialog((prev) => ({ ...prev, isOpen: false, isLoading: false, onAfterConfirm: null }));
    } catch (err) {
      console.error('Failed to delete item:', err);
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

  const newInquiryCount = inquiries.filter((inq) => inq.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#06060a] text-slate-200 flex flex-col selection:bg-[#c5a059] selection:text-black">
      <StudioHeader
        activeTab={activeStudioTab}
        onSelectTab={handleSelectTab}
        artworksCount={artworks.length}
        videosCount={videos.length}
        inquiriesCount={inquiries.length}
        newInquiryCount={newInquiryCount}
        onLogout={logoutOwner}
      />

      {/* Main Studio Workspace Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 py-6 sm:py-8 space-y-10">
        {activeStudioTab === 'inquiries' && (
          <InquiriesManagerTab
            inquiries={inquiries}
            inquiriesLoading={inquiriesLoading}
            onStatusChange={handleStatusChange}
            onDeleteInquiry={handleRequestDeleteInquiry}
          />
        )}

        {activeStudioTab === 'videos' && (
          <VideosManagerTab
            videos={videos}
            addVideo={addVideo}
            updateVideo={updateVideo}
            onDeleteVideo={handleRequestDeleteVideo}
          />
        )}

        {activeStudioTab === 'artworks' && (
          <SketchesManagerTab
            artworks={artworks}
            addArtwork={addArtwork}
            updateArtwork={updateArtwork}
            refreshArtworks={refreshArtworks}
            onToggleSold={handleToggleSold}
            onDeleteArtwork={handleRequestDeleteArtwork}
          />
        )}
      </main>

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
