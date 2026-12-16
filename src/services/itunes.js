const BASE_URL = 'https://itunes.apple.com'
const RSS_URL = `${BASE_URL}/us/rss/topsongs/limit=25/json`

// Shown when a track has no artwork or the artwork URL fails to load.
export const FALLBACK_ARTWORK =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect width=%22100%22 height=%22100%22 fill=%22%23262626%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2244%22 text-anchor=%22middle%22 dominant-baseline=%22central%22%3E%F0%9F%8E%B5%3C/text%3E%3C/svg%3E'

/**
 * Fetch the current top 25 songs from the iTunes RSS feed.
 * Returns a simplified shape that matches what SongCard expects.
 */
export async function fetchTrendingSongs() {
  const response = await fetch(RSS_URL)

  if (!response.ok) {
    throw new Error('Failed to fetch trending songs')
  }

  const data = await response.json()

  if (!data.feed?.entry) {
    return []
  }

  return data.feed.entry.map((item) => ({
    trackId: item.id.attributes['im:id'],
    trackName: item['im:name'].label,
    artistName: item['im:artist'].label,
    artworkUrl100: item['im:image'][2].label,
  }))
}

/**
 * Search iTunes for tracks matching a text term.
 * The API has no paging (it ignores `offset`) and returns at most 200 results,
 * so callers ask for a bigger `limit` to get more.
 * Returns the tracks and whether the response was full (so more may exist).
 */
export async function searchTracks(term, limit) {
  const url = `${BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&limit=${limit}`

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Failed to search tracks')
  }

  const data = await response.json()

  const results = data.results || []

  // Drop entries without an ID (they cannot link to a detail page) and duplicates.
  const seen = new Set()
  const tracks = results.filter((track) => {
    if (!track.trackId || seen.has(track.trackId)) return false
    seen.add(track.trackId)
    return true
  })

  // The API gives no total, so a full response means there may be more.
  return { tracks, hasMore: results.length >= limit }
}

/**
 * Fetch the full details for a single track by its iTunes ID.
 */
export async function fetchTrackById(trackId) {
  const url = `${BASE_URL}/lookup?id=${encodeURIComponent(trackId)}`

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Failed to fetch track details')
  }

  const data = await response.json()

  if (!data.results || data.results.length === 0) {
    throw new Error('Track not found')
  }

  return data.results[0]
}

/**
 * Convert milliseconds to a "minutes:seconds" string, e.g. "3:45".
 */
export function formatDuration(millis) {
  if (!millis) return 'Unavailable'

  const minutes = Math.floor(millis / 60000)
  const seconds = Math.floor((millis % 60000) / 1000)

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/**
 * Format a date string from the iTunes API into a readable date.
 */
export function formatReleaseDate(dateString) {
  if (!dateString) return 'Unavailable'

  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Format a track price. iTunes sends -1 when a track is not for individual sale.
 */
export function formatPrice(price) {
  if (!price || price < 0) return null
  return `$${price.toFixed(2)}`
}

/**
 * Rewrite an iTunes artwork URL to request a specific pixel size in WebP format.
 * Apple's URLs end in something like "/100x100bb.jpg" — we swap the size and format.
 */
export function getArtworkUrl(url, size) {
  if (!url) return null
  return url.replace(/\/\d+x\d+bb\.\w+$/, `/${size}x${size}bb.webp`)
}
