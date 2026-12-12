import { useState, useEffect, useCallback } from 'react';
import { authApi, artworkApi, videoApi, getFullImageUrl } from '../api/apiClient';
import { useNotification } from './notificationStore';
import { ArtworkContext } from './artworkStore';

const OWNER_PASSCODE = 'TLARTS@02';
const STORAGE_KEY = 'tlarts_all_artworks_v2';
const VIDEO_STORAGE_KEY = 'tlarts_all_videos_v2';
const AUTH_KEY = 'tlarts_owner_auth';
const TOKEN_KEY = 'tlarts_admin_token';
const VIEW_KEY = 'tlarts_studio_view';
const STUDIO_TAB_KEY = 'tlarts_studio_tab';

function safeGetStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function safeRemoveStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore private-mode storage errors
  }
}

function readCachedArray(key) {
  try {
    const saved = safeGetStorage(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`Error parsing local cache (${key}):`, err);
    return [];
  }
}

function formatArtworkItem(art) {
  return {
    ...art,
    id: art._id || art.id,
    imageUrl: getFullImageUrl(art.imageUrl)
  };
}

function formatVideoItem(v) {
  return {
    ...v,
    id: v._id || v.id,
    videoUrl: getFullImageUrl(v.videoUrl),
    thumbnailUrl: getFullImageUrl(v.thumbnailUrl)
  };
}

async function fetchArtworksOrCache() {
  try {
    const liveArtworks = await artworkApi.getAll();
    if (Array.isArray(liveArtworks)) {
      const formatted = liveArtworks.map(formatArtworkItem);
      safeSetStorage(STORAGE_KEY, JSON.stringify(formatted));
      return formatted;
    }
  } catch (e) {
    console.warn('Backend artworks fetch notice:', e.message);
  }
  return readCachedArray(STORAGE_KEY);
}

async function fetchVideosOrCache() {
  try {
    const liveVideos = await videoApi.getAll();
    if (Array.isArray(liveVideos)) {
      const formatted = liveVideos.map(formatVideoItem);
      safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(formatted));
      return formatted;
    }
  } catch (e) {
    console.warn('Backend videos fetch notice:', e.message);
  }
  return readCachedArray(VIDEO_STORAGE_KEY);
}

export function ArtworkProvider({ children }) {
  const notify = useNotification();
  const [artworks, setArtworks] = useState(() => readCachedArray(STORAGE_KEY));
  const [videos, setVideos] = useState(() => readCachedArray(VIDEO_STORAGE_KEY));
  const [isOwner, setIsOwner] = useState(() => safeGetStorage(AUTH_KEY) === 'true');
  const [currentView, setCurrentViewState] = useState(() => {
    const authed = safeGetStorage(AUTH_KEY) === 'true';
    const savedView = safeGetStorage(VIEW_KEY);
    return authed && savedView === 'studio' ? 'studio' : 'portfolio';
  }); // 'portfolio' | 'studio'
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videosLoading, setVideosLoading] = useState(true);

  const setCurrentView = useCallback((view) => {
    setCurrentViewState(view);
    if (view === 'studio') {
      safeSetStorage(VIEW_KEY, 'studio');
    } else {
      safeRemoveStorage(VIEW_KEY);
    }
  }, []);

  // Manual refresh triggers for Owner Studio actions
  const refreshVideos = useCallback(async () => {
    setVideosLoading(true);
    try {
      const items = await fetchVideosOrCache();
      setVideos(items);
    } finally {
      setVideosLoading(false);
    }
  }, []);

  const refreshArtworks = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await fetchArtworksOrCache();
      setArtworks(items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check auth session & load artworks/videos on mount
  useEffect(() => {
    let cancelled = false;
    const token = safeGetStorage(TOKEN_KEY);
    const storedAuth = safeGetStorage(AUTH_KEY) === 'true';

    if (token) {
      authApi.getMe()
        .then(() => {
          if (!cancelled) setIsOwner(true);
        })
        .catch((err) => {
          // Clear expired/invalid JWT token so 401 doesn't repeat on every refresh
          if (err?.response?.status === 401 || !storedAuth) {
            safeRemoveStorage(TOKEN_KEY);
          }
          if (cancelled) return;
          if (storedAuth) {
            setIsOwner(true);
          } else {
            safeRemoveStorage(VIEW_KEY);
            setCurrentView('portfolio');
          }
        });
    }

    fetchArtworksOrCache()
      .then((items) => {
        if (!cancelled) setArtworks(items);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    fetchVideosOrCache()
      .then((items) => {
        if (!cancelled) setVideos(items);
      })
      .finally(() => {
        if (!cancelled) setVideosLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [setCurrentView]);

  // Login verification via Backend API with offline fallback
  const verifyPasscode = async (enteredPasscode) => {
    const code = enteredPasscode.trim();
    try {
      const response = await authApi.login({ passcode: code });
      if (response && response.data && response.data.token) {
        safeSetStorage(TOKEN_KEY, response.data.token);
        safeSetStorage(AUTH_KEY, 'true');
        setIsOwner(true);
        setIsAuthModalOpen(false);
        setCurrentView('studio');
        return { success: true };
      }
    } catch (apiError) {
      console.warn('Backend login attempt error, checking fallback passcode:', apiError.message);
      // Offline / Direct fallback for owner passcode
      if (code === OWNER_PASSCODE) {
        safeSetStorage(AUTH_KEY, 'true');
        setIsOwner(true);
        setIsAuthModalOpen(false);
        setCurrentView('studio');
        return { success: true };
      }
      const errMsg = apiError.response?.data?.message || 'Incorrect Passcode. Access Denied.';
      return { success: false, error: errMsg };
    }

    if (code === OWNER_PASSCODE) {
      safeSetStorage(AUTH_KEY, 'true');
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
    safeRemoveStorage(AUTH_KEY);
    safeRemoveStorage(TOKEN_KEY);
    safeRemoveStorage(STUDIO_TAB_KEY);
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
          ...formatArtworkItem(created),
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
      safeSetStorage(STORAGE_KEY, JSON.stringify(updated));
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
            ...formatArtworkItem(updated),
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
      safeSetStorage(STORAGE_KEY, JSON.stringify(updated));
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
      safeSetStorage(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Quick toggle Sold Out status
  const toggleSoldStatus = async (id, currentSoldStatus) => {
    return await updateArtwork(id, { isSold: !currentSoldStatus });
  };

  const buildVideoFormData = (fields, videoFile = null) => {
    const formData = new FormData();
    if (fields.title !== undefined) formData.append('title', fields.title || 'Studio Timelapse');
    if (fields.category !== undefined) formData.append('category', fields.category);
    if (fields.duration !== undefined) formData.append('duration', fields.duration);
    if (fields.description !== undefined) formData.append('description', fields.description);
    if (fields.instagramReelUrl !== undefined) {
      formData.append('instagramReelUrl', fields.instagramReelUrl);
    }

    if (videoFile instanceof File || videoFile instanceof Blob) {
      formData.append('video', videoFile);
    } else if (fields.videoUrl) {
      formData.append('videoUrl', fields.videoUrl);
    }
    return formData;
  };

  // Add new studio timelapse / reel video
  const addVideo = async (newVid, videoFile = null) => {
    let backendError = '';
    try {
      const formData = buildVideoFormData(
        {
          title: newVid.title || 'Studio Timelapse',
          category: newVid.category,
          duration: newVid.duration,
          description: newVid.description,
          instagramReelUrl: newVid.instagramReelUrl,
          videoUrl: newVid.videoUrl
        },
        videoFile
      );

      const created = await videoApi.create(formData);
      if (created) {
        const formatted = {
          ...formatVideoItem(created),
          _cloudSaved: true
        };
        setVideos((prev) => {
          const updated = [formatted, ...prev];
          safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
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
      safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    return vidEntry;
  };

  // Update existing studio timelapse / reel video
  const updateVideo = async (id, updatedFields, newVideoFile = null) => {
    let backendError = '';
    try {
      const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
      if (isMongoId) {
        const formData = buildVideoFormData(updatedFields, newVideoFile);
        const updated = await videoApi.update(id, formData);
        if (updated) {
          const formatted = {
            ...formatVideoItem(updated),
            _cloudSaved: true
          };
          setVideos((prev) => {
            const next = prev.map((v) => (v.id === id ? formatted : v));
            safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(next));
            return next;
          });
          return formatted;
        }
      }
    } catch (e) {
      backendError = e.response?.data?.message || e.message || 'Backend error';
      console.warn('Backend video update failed, updating locally:', backendError);
    }

    let localUpdated = null;
    setVideos((prev) => {
      const next = prev.map((v) => {
        if (v.id !== id) return v;
        localUpdated = { ...v, ...updatedFields, _cloudSaved: false, _error: backendError };
        return localUpdated;
      });
      safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return localUpdated || { id, ...updatedFields, _cloudSaved: false, _error: backendError };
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
      safeSetStorage(VIDEO_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Reset / Clear local portfolio cache
  const resetToDefaultArtworks = () => {
    setArtworks([]);
    safeRemoveStorage(STORAGE_KEY);
  };

  return (
    <ArtworkContext.Provider
      value={{
        artworks,
        videos,
        videosLoading,
        refreshVideos,
        addVideo,
        updateVideo,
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
