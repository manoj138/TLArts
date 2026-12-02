import { createContext, useContext } from 'react';

export const ArtworkContext = createContext(null);

/**
 * Access the portfolio artworks, videos, and Owner Studio actions.
 */
export function useArtworks() {
  const context = useContext(ArtworkContext);
  if (!context) {
    throw new Error('useArtworks must be used within an ArtworkProvider');
  }
  return context;
}
