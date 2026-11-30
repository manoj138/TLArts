import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ARTWORKS_DATA } from '../data/artworks';
import { DEFAULT_VIDEOS } from '../data/videos';
import { authApi, artworkApi, videoApi, getFullImageUrl } from '../api/apiClient';
import { useNotification } from './notificationStore';

const ArtworkContext = createContext();

const OWNER_PASSCODE = 'TLARTS@02';
const STORAGE_KEY = 'tlarts_all_artworks_v2';
const VIDEO_STORAGE_KEY = 'tlarts_all_videos_v2';
const AUTH_KEY = 'tlarts_owner_auth';
const TOKEN_KEY = 'tlarts_admin_token';
const VIEW_KEY = 'tlarts_studio_view';
const STUDIO_TAB_KEY = 'tlarts_studio_tab';

export function ArtworkProvider({ children }) {
  const notify = useNotification();
  const [artworks, setArtworks] = useState([]);
  const [videos, setVideos] = useState([]);
  const [isOwner, setIsOwner] = useState(() => localStorage.getItem(AUTH_KEY) === 'true');
  const [currentView, setCurrentViewState] = useState(() => {
    const authed = localStorage.getItem(AUTH_KEY) === 'true';
    const savedView = localStorage.getItem(VIEW_KEY);
    return authed && savedView === 'studio' ? 'studio' : 'portfolio';
  }); // 'portfolio' | 'studio'
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [videosLoading, setVideosLoading] = useState(false);

  const setCurrentView = useCallback((view) => {
    setCurrentViewState(view);
    if (view === 'studio') {
      localStorage.setItem(VIEW_KEY, 'studio');
    } else {
      localStorage.removeItem(VIEW_KEY);
    }
  }, []);

  // Fetch videos from live backend API
  const refreshVideos = useCallback(async () => {
    try {
      setVideosLoading(true);
      const liveVideos = await videoApi.getAll();
      if (Array.isArray(liveVideos)) {
        const formatted = liveVideos.map((v) => ({
          ...v,
          id: v._id || v.id,
          videoUrl: getFullImageUrl(v.videoUrl),
          thumbnailUrl: getFullImageUrl(v.thumbnailUrl)
        }));
        setVideos(formatted);
        localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(formatted));
        return;
      }
    } catch (e) {
      console.warn('Backend videos fetch notice:', e.message);
    } finally {
      setVideosLoading(false);
    }

    try {
      const saved = localStorage.getItem(VIDEO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setVideos(parsed);
          return;
        }
      }
    } catch (err) {
      console.error('Error parsing local videos:', err);
    }
    setVideos([]);
  }, []);

  // Fetch artworks from live backend API
  const refreshArtworks = useCallback(async () => {
    try {
      setIsLoading(true);
      const liveArtworks = await artworkApi.getAll();
      if (Array.isArray(liveArtworks)) {
        const formatted = liveArtworks.map((art) => ({
          ...art,
          id: art._id || art.id,
          imageUrl: getFullImageUrl(art.imageUrl)
        }));
        setArtworks(formatted);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formatted));
        return;
      }
    } catch (e) {
      console.warn('Backend artworks fetch notice:', e.message);
    } finally {
      setIsLoading(false);
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setArtworks(parsed);
          return;
        }
      }
    } catch (err) {
      console.error('Error parsing local artworks:', err);
    }
    setArtworks([]);
  }, []);

  // Check auth session & load artworks on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const storedAuth = localStorage.getItem(AUTH_KEY) === 'true';

    if (token) {
      authApi.getMe()
        .then(() => setIsOwner(true))
        .catch((err) => {
          // Clear expired/invalid JWT token so 401 doesn't repeat on every refresh
          if (err?.response?.status === 401 || !storedAuth) {
            localStorage.removeItem(TOKEN_KEY);
          }
          if (storedAuth) {
            setIsOwner(true);
          } else {
            localStorage.removeItem(VIEW_KEY);
            setCurrentView('portfolio');
          }
        });
    }

    refreshArtworks();
    refreshVideos();
  }, [refreshArtworks, refreshVideos, setCurrentView]);

  // Login verification via Backend API with offline fallback
  const verifyPasscode = async (enteredPasscode) => {
    const code = enteredPasscode.trim();
    try {
      const response = await authApi.login({ passcode: code });
      if (response && response.data && response.data.token) {
        localStorage.setItem(TOKEN_KEY, response.data.token);
        localStorage.setItem(AUTH_KEY, 'true');
        setIsOwner(true);
        setIsAuthModalOpen(false);
        setCurrentView('studio');
        return { success: true };
      }
    } catch (apiError) {
      console.warn('Backend login attempt error, checking fallback passcode:', apiError.message);
      // Offline / Direct fallback for owner passcode
      if (code === OWNER_PASSCODE) {
        localStorage.setItem(AUTH_KEY, 'true');
        setIsOwner(true);
        setIsAuthModalOpen(false);
        setCurrentView('studio');
        return { success: true };
      }
      const errMsg = apiError.response?.data?.message || 'Incorrect Passcode. Access Denied.';
      return { success: false, error: errMsg };
    }

    if (code === OWNER_PASSCODE) {
      localStorage.setItem(AUTH_KEY, 'true');
      setIsOwner(true);
      setIsAuthModalOpen(false);
      setCurrentView('studio');
      return { success: true };
    }
    return { success: false, error: 'Incorrect Passcode. Access Denied.' };
  };

  const openStudio = () => {
    if (isOwner) {
      setCurrentView('studio');
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const closeStudio = () => {
    setCurrentView('portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logoutOwner = () => {
    setIsOwner(false);
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STUDIO_TAB_KEY);
    setCurrentView('portfolio');
    notify.info('Logged Out', 'Exited Owner Studio safely.');
  };

  // Add new artwork (supports File upload or direct image URL)
  const addArtwork = async (newArt, imageFile = null) => {
    let backendError = '';
    try {
      const formData = new FormData();
      formData.append('title', newArt.title || 'Untitled Sketch');
      formData.append('category', newArt.category || 'Realistic Portraits');
      formData.append('medium', newArt.medium || 'Graphite & Charcoal');
      if (newArt.dimensions) formData.append('dimensions', newArt.dimensions);
      if (newArt.year) formData.append('year', newArt.year.toString());
      if (newArt.description) formData.append('description', newArt.description);
      if (newArt.instagramPostUrl) formData.append('instagramPostUrl', newArt.instagramPostUrl);
      if (typeof newArt.isFeatured !== 'undefined') formData.append('isFeatured', newArt.isFeatured);
      if (typeof newArt.isForSale !== 'undefined') formData.append('isForSale', newArt.isForSale);
      if (typeof newArt.price !== 'undefined') formData.append('price', newArt.price);
      if (typeof newArt.isSold !== 'undefined') formData.append('isSold', newArt.isSold);

      if (imageFile instanceof File || imageFile instanceof Blob) {
        formData.append('image', imageFile);
      } else if (newArt.imageUrl) {
        formData.append('imageUrl', newArt.imageUrl);
      }

      const created = await artworkApi.create(formData);
      if (created) {
        const formatted = {
          ...created,
          id: created._id || created.id,
          imageUrl: getFullImageUrl(created.imageUrl),
          _cloudSaved: true
        };
        setArtworks((prev) => [formatted, ...prev]);
        return formatted;
      }
    } catch (e) {
      backendError = e.response?.data?.message || e.message || 'Backend error';
      console.warn('Backend artwork create failed, falling back to local memory:', backendError);
    }

    // Local fallback
    const artworkEntry = {
      id: `sketch-${Date.now()}`,
      slug: (newArt.title || 'custom-sketch').toLowerCase().replace(/\s+/g, '-'),
      year: newArt.year || `${new Date().getFullYear()}`,
      ...newArt,
      _cloudSaved: false,
      _error: backendError
    };

    setArtworks((prev) => {
      const updated = [artworkEntry, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    return artworkEntry;
  };

  // Update existing artwork
  const updateArtwork = async (id, updatedFields, newImageFile = null) => {
    let backendError = '';
    try {
      const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
      if (isMongoId) {
        const formData = new FormData();
        Object.keys(updatedFields).forEach((key) => {
          if (updatedFields[key] !== undefined && updatedFields[key] !== null) {
            formData.append(key, updatedFields[key]);
          }
        });
        if (newImageFile instanceof File || newImageFile instanceof Blob) {
          formData.append('image', newImageFile);
        }

        const updated = await artworkApi.update(id, formData);
        if (updated) {
          const formatted = {
            ...updated,
            id: updated._id || updated.id,
            imageUrl: getFullImageUrl(updated.imageUrl),
            _cloudSaved: true
          };
          setArtworks((prev) => prev.map((art) => (art.id === id ? formatted : art)));
          return formatted;
        }
      }
    } catch (e) {
      backendError = e.response?.data?.message || e.message || 'Backend error';
      console.warn('Backend artwork update failed, updating locally:', backendError);
    }

    let localUpdated = null;
    setArtworks((prev) => {
      const updated = prev.map((art) => {
        if (art.id !== id) return art;
        localUpdated = { ...art, ...updatedFields, _cloudSaved: false, _error: backendError };
        return localUpdated;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    return localUpdated || { id, ...updatedFields, _cloudSaved: false, _error: backendError };
  };

  // Delete artwork
  const deleteArtwork = async (id) => {
    try {
      const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
      if (isMongoId) {
        await artworkApi.delete(id);
      }
    } catch (e) {
      console.warn('Backend artwork delete failed, deleting locally:', e.message);
    }

    setArtworks((prev) => {
      const updated = prev.filter((art) => art.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Quick toggle Sold Out status
  const toggleSoldStatus = async (id, currentSoldStatus) => {
    return await updateArtwork(id, { isSold: !currentSoldStatus });
  };

  // Add new studio timelapse / reel video
  const addVideo = async (newVid, videoFile = null) => {
    let backendError = '';
    try {
      const formData = new FormData();
      formData.append('title', newVid.title || 'Studio Timelapse');
      if (newVid.category) formData.append('category', newVid.category);
      if (newVid.duration) formData.append('duration', newVid.duration);
      if (newVid.description) formData.append('description', newVid.description);
      if (newVid.instagramReelUrl) formData.append('instagramReelUrl', newVid.instagramReelUrl);

      if (videoFile instanceof File || videoFile instanceof Blob) {
        formData.append('video', videoFile);
      } else if (newVid.videoUrl) {
        formData.append('videoUrl', newVid.videoUrl);
      }

      const created = await videoApi.create(formData);
      if (created) {
        const formatted = {
          ...created,
          id: created._id || created.id,
          videoUrl: getFullImageUrl(created.videoUrl),
          thumbnailUrl: getFullImageUrl(created.thumbnailUrl),
          _cloudSaved: true
        };
        setVideos((prev) => [formatted, ...prev]);
        return formatted;
      }
    } catch (e) {
      backendError = e.response?.data?.message || e.message || 'Backend error';
      console.warn('Backend video create failed, adding locally:', backendError);
    }

    const vidEntry = {
      id: `vid-${Date.now()}`,
      ...newVid,
      _cloudSaved: false,
      _error: backendError
    };
    setVideos((prev) => {
      const updated = [vidEntry, ...prev];
      localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    return vidEntry;
  };

  // Delete studio video
  const deleteVideo = async (id) => {
    try {
      if (/^[0-9a-fA-F]{24}$/.test(id)) {
        await videoApi.delete(id);
      }
    } catch (e) {
      console.warn('Backend video delete failed, removing locally:', e.message);
    }

    setVideos((prev) => {
      const updated = prev.filter((v) => v.id !== id);
      localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Reset / Clear local portfolio cache
  const resetToDefaultArtworks = () => {
    setArtworks([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <ArtworkContext.Provider
      value={{
        artworks,
        videos,
        videosLoading,
        refreshVideos,
        addVideo,
        deleteVideo,
        isOwner,
        currentView,
        setCurrentView,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isLoading,
        refreshArtworks,
        openStudio,
        closeStudio,
        verifyPasscode,
        logoutOwner,
        addArtwork,
        updateArtwork,
        deleteArtwork,
        toggleSoldStatus,
        deleteCustomArtwork: deleteArtwork,
        resetToDefaultArtworks
      }}
    >
      {children}
    </ArtworkContext.Provider>
  );
}

export function useArtworks() {
  const context = useContext(ArtworkContext);
  if (!context) {
    throw new Error('useArtworks must be used within an ArtworkProvider');
  }
  return context;
}
