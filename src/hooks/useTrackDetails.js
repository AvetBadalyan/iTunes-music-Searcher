import { useState, useEffect } from 'react';
import { fetchTrackById } from '../services/itunes';

/**
 * Custom hook for fetching single track details
 * @param {string} trackId - The iTunes track ID
 * @returns {Object} Track details state
 */
export function useTrackDetails(trackId) {
  const [track, setTrack] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Set to true by the cleanup when trackId changes, so an old response is ignored.
    let ignore = false;

    async function loadTrack() {
      setIsLoading(true);
      setError(null);

      try {
        const trackData = await fetchTrackById(trackId);
        if (ignore) return;
        setTrack(trackData);
      } catch (err) {
        if (ignore) return;
        setError('Failed to load track details. The track may not exist.');
      }
      setIsLoading(false);
    }

    loadTrack();

    return () => {
      ignore = true;
    };
  }, [trackId]);

  return { track, isLoading, error };
}
