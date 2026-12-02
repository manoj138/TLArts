import { lazy, Suspense, useState } from 'react';
import Navbar from './components/Navbar/Navbar';
import HeroScroll from './components/HeroScroll/HeroScroll';
import ArtistIntroduction from './components/ArtistIntroduction/ArtistIntroduction';
import FeaturedVideos from './components/FeaturedVideos/FeaturedVideos';
import SketchGallery from './components/SketchGallery/SketchGallery';
import CreativeProcess from './components/CreativeProcess/CreativeProcess';
import InstagramSection from './components/InstagramSection/InstagramSection';
import EnquirySection from './components/EnquirySection/EnquirySection';
import Footer from './components/Footer/Footer';
import ErrorBoundary from './components/common/ErrorBoundary';
import { NotificationProvider } from './context/NotificationContext';
import { ArtworkProvider } from './context/ArtworkContext';
import { useArtworks } from './context/artworkStore';
import './App.css';

const ArtworkModal = lazy(() => import('./components/ArtworkModal/ArtworkModal'));
const OwnerAuthModal = lazy(() => import('./components/OwnerPortal/OwnerAuthModal'));
const OwnerStudioPage = lazy(() => import('./components/OwnerPortal/OwnerStudioPage'));
const OwnerFloatingBar = lazy(() => import('./components/OwnerPortal/OwnerFloatingBar'));

function StudioLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#06060a] text-slate-300 flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#c5a059]/25 border-t-[#c5a059] animate-spin" />
      <span className="font-['Space_Grotesk',monospace] text-xs tracking-widest uppercase text-[#c5a059]">
        Loading Owner Studio...
      </span>
    </div>
  );
}

function AppContent() {
  const { currentView, isOwner, isAuthModalOpen } = useArtworks();
  const [selectedArtwork, setSelectedArtwork] = useState(null);

  const handleSelectArtwork = (artwork) => {
    setSelectedArtwork(artwork);
  };

  const handleCloseModal = () => {
    setSelectedArtwork(null);
  };

  // Dedicated Full-Page Owner Studio CMS view
  if (currentView === 'studio') {
    return (
      <Suspense fallback={<StudioLoadingFallback />}>
        <OwnerStudioPage />
      </Suspense>
    );
  }

  return (
    <div className="app-container">
      {/* Editorial Fixed Navbar */}
      <Navbar />

      {/* CRITICAL: Preserved Hero Scrolling Canvas Animation (Untouched) */}
      <HeroScroll />

      {/* Main Portfolio Sections */}
      <main id="main-portfolio" className="main-content">
        {/* 1. Drawing Timelapses & Reels Video Showcase (Uploaded by Admin) */}
        <FeaturedVideos />

        {/* 2. Complete Sketch Gallery with Search & Category Filters */}
        <SketchGallery onSelectArtwork={handleSelectArtwork} />

        {/* 3. Artist Introduction & Philosophy */}
        <ArtistIntroduction />

        {/* 4. The 5-Stage Creative Sketching Process */}
        <CreativeProcess />

        {/* 5. Official Instagram Connection (@artist_tushar_02) */}
        <InstagramSection />

        {/* 6. Custom Sketch Commission Booking Interface */}
        <EnquirySection />

        {/* 7. Footer */}
        <Footer />
      </main>

      {/* Artwork Curatorial Modal with Direct Instagram Link */}
      {selectedArtwork && (
        <Suspense fallback={null}>
          <ArtworkModal
            artwork={selectedArtwork}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}

      {/* Secret Owner Portal Passcode Modal & Floating Bar */}
      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <OwnerAuthModal />
        </Suspense>
      )}
      {isOwner && (
        <Suspense fallback={null}>
          <OwnerFloatingBar />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <ArtworkProvider>
          <AppContent />
        </ArtworkProvider>
      </NotificationProvider>
    </ErrorBoundary>
  );
}
