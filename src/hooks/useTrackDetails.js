import { useState, useEffect } from 'react'
import { fetchTrackById } from '../services/itunes'

/**
 * Fetches the full details for a single iTunes track by ID.
 * @param {string} trackId - The iTunes track ID (from URL params)
 * @returns {{ track, isLoading, error }}
 */
export function useTrackDetails(trackId) {
  const [track, setTrack] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Prevents a stale response from overwriting the state if trackId changes
    // before the previous fetch completes.
    let ignore = false

    async function loadTrack() {
      setIsLoading(true)
      setError(null)

      try {
        const trackData = await fetchTrackById(trackId)
        if (ignore) return
        setTrack(trackData)
      } catch (err) {
        if (ignore) return
        setError('Failed to load track details. The track may not exist.')
      }
      setIsLoading(false)
    }

    loadTrack()

    return () => {
      ignore = true
    }
  }, [trackId])

  return { track, isLoading, error }
}
