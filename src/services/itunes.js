const BASE_URL = 'https://itunes.apple.com';
const RSS_URL = `${BASE_URL}/us/rss/topsongs/limit=25/json`;

// Shown when a track has no artwork or the artwork fails to load (a music note on a dark square).
export const FALLBACK_ARTWORK =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect width=%22100%22 height=%22100%22 fill=%22%23262626%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2244%22 text-anchor=%22middle%22 dominant-baseline=%22central%22%3E%F0%9F%8E%B5%3C/text%3E%3C/svg%3E';

/**
 * Fetch trending/top songs from iTunes RSS feed
 */
export async function fetchTrendingSongs() {
  const response = await fetch(RSS_URL);

  if (!response.ok) {
    throw new Error('Failed to fetch trending songs');
  }

  const data = await response.json();

  if (!data.feed?.entry) {
    return [];
  }

  return data.feed.entry.map((item) => ({
    trackId: item.id.attributes['im:id'],
    trackName: item['im:name'].label,
    artistName: item['im:artist'].label,
    artworkUrl100: item['im:image'][2].label,
  }));
}

/**
 * Search for tracks by term
 */
export async function searchTracks(term, offset = 0, limit = 50) {
  const url = `${BASE_URL}/search?term=${encodeURIComponent(term)}&media=music&limit=${limit}&offset=${offset}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to search tracks');
  }

  const data = await response.json();

  return {
    results: data.results || [],
    hasMore: (data.results?.length || 0) >= limit,
  };
}

/**
 * Fetch single track details by ID
 */
export async function fetchTrackById(trackId) {
  const url = `${BASE_URL}/lookup?id=${encodeURIComponent(trackId)}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch track details');
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error('Track not found');
  }

  return data.results[0];
}

/**
 * Convert milliseconds to readable duration string
 */
export function formatDuration(millis) {
  if (!millis) return 'Unavailable';

  const minutes = Math.floor(millis / 60000);
  const seconds = Math.floor((millis % 60000) / 1000);

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format release date to readable string
 */
export function formatReleaseDate(dateString) {
  if (!dateString) return 'Unavailable';

  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format the track price. iTunes sends -1 (or 0) when a track is not for sale.
 */
export function formatPrice(price) {
  if (!price || price < 0) return null;
  return `$${price.toFixed(2)}`;
}

/**
 * Build an artwork URL of the wanted size.
 * Apple's image URLs end in "/100x100bb.jpg". We swap the size and ask for WebP,
 * which is much smaller than the PNG the RSS feed returns.
 */
export function getArtworkUrl(url, size) {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\.\w+$/, `/${size}x${size}bb.webp`);
}
