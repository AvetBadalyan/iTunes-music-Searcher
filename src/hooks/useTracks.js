import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchTrendingSongs, searchTracks } from '../services/itunes'
import { useDebounce } from './useDebounce'

const PAGE_SIZE = 50
const MIN_SEARCH_LENGTH = 2

/**
 * Custom hook for managing track search and trending songs.
 * The search term is stored in the URL (`?q=`) so results survive navigation
 * to a track detail page and back, and are shareable/bookmarkable.
 * @returns {Object} Track state and handlers
 */
export function useTracks() {
	const [searchParams, setSearchParams] = useSearchParams()
	// The input is controlled by local state (instant typing). The URL is only
	// read once at start and kept up to date for sharing/bookmarking.
	const [searchTerm, setSearchTermState] = useState(searchParams.get('q') ?? '')

	function setSearchTerm(value) {
		setSearchTermState(value)
		const next = new URLSearchParams(searchParams)
		if (value) {
			next.set('q', value)
		} else {
			next.delete('q')
		}
		// replace: typing should not add a history entry for every keystroke
		setSearchParams(next, { replace: true })
	}

	const [tracks, setTracks] = useState([])
	const [trendingTracks, setTrendingTracks] = useState([])
	const [trendingFailed, setTrendingFailed] = useState(false)
	const [isTrendingLoading, setIsTrendingLoading] = useState(true)
	const [isFetching, setIsFetching] = useState(false)
	const [isLoadingMore, setIsLoadingMore] = useState(false)
	const [error, setError] = useState(null)
	const [offset, setOffset] = useState(0)
	const [hasMore, setHasMore] = useState(false)

	const debouncedSearchTerm = useDebounce(searchTerm, 400)
	const query = debouncedSearchTerm.trim()

	// Fetch trending songs on mount
	useEffect(() => {
		let ignore = false

		async function loadTrending() {
			try {
				const trending = await fetchTrendingSongs()
				if (ignore) return
				setTrendingTracks(trending)
			} catch (err) {
				if (ignore) return
				// Not shown as a big error: trending is secondary content, search still works
				setTrendingFailed(true)
			} finally {
				if (!ignore) setIsTrendingLoading(false)
			}
		}
		loadTrending()

		return () => {
			ignore = true
		}
	}, [])

	// Search when the debounced term changes
	useEffect(() => {
		// Set to true by the cleanup when the term changes again, so an older,
		// slower response cannot overwrite the newer results.
		let ignore = false

		async function performSearch() {
			if (query.length < MIN_SEARCH_LENGTH) {
				setTracks([])
				setHasMore(false)
				setOffset(0)
				setError(null)
				setIsFetching(false)
				return
			}

			setIsFetching(true)
			setError(null)

			try {
				const { results, hasMore: more } = await searchTracks(
					query,
					0,
					PAGE_SIZE
				)
				if (ignore) return
				setTracks(results)
				setHasMore(more)
				setOffset(0)
				setIsFetching(false)
			} catch (err) {
				if (ignore) return
				setError('Failed to search tracks. Please try again.')
				setTracks([])
				setHasMore(false)
				setIsFetching(false)
			}
		}

		performSearch()

		return () => {
			ignore = true
		}
	}, [query])

	// Load more results
	async function loadMore() {
		if (isLoadingMore || !hasMore) return

		setIsLoadingMore(true)
		setError(null)
		const nextOffset = offset + PAGE_SIZE

		try {
			const { results, hasMore: more } = await searchTracks(
				query,
				nextOffset,
				PAGE_SIZE
			)
			setTracks(prev => [...prev, ...results])
			setHasMore(more)
			setOffset(nextOffset)
		} catch (err) {
			// Keep already-loaded tracks and the Load More button so the user can retry.
			setError('Failed to load more tracks. Please try again.')
		} finally {
			setIsLoadingMore(false)
		}
	}

	// Determine what to display
	const isSearching = searchTerm.trim().length >= MIN_SEARCH_LENGTH
	// True while the debounce timer is still running (the user is typing)
	const isWaitingForDebounce = searchTerm.trim() !== query
	const isLoading = isSearching && (isFetching || isWaitingForDebounce)
	// What the song list waits for: the search results, or the trending songs
	const isListLoading = isSearching ? isLoading : isTrendingLoading
	const displayTracks = isSearching ? tracks : trendingTracks
	const showTrendingLabel = !isSearching && trendingTracks.length > 0

	return {
		searchTerm,
		setSearchTerm,
		tracks: displayTracks,
		isLoading,
		isListLoading,
		isLoadingMore,
		error,
		hasMore: isSearching ? hasMore : false,
		loadMore,
		isSearching,
		showTrendingLabel,
		trendingFailed,
		resultCount: isSearching ? tracks.length : 0
	}
}
