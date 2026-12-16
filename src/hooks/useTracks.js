import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchTrendingSongs, searchTracks } from '../services/itunes'
import { useDebounce } from './useDebounce'

const PAGE_SIZE = 50
// The iTunes API never returns more than 200 songs for a query
const MAX_RESULTS = 200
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
	// How many of the fetched results are shown; "Load More" reveals the next page.
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
	// True once every result the API can give for this query has been fetched
	const [hasFetchedAll, setHasFetchedAll] = useState(false)

	const debouncedSearchTerm = useDebounce(searchTerm, 400)
	const query = debouncedSearchTerm.trim()
	// Lets loadMore check that the query has not changed while it was waiting
	const latestQuery = useRef(query)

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

		latestQuery.current = query

		async function performSearch() {
			setVisibleCount(PAGE_SIZE)
			setHasFetchedAll(false)
			setIsLoadingMore(false)

			if (query.length < MIN_SEARCH_LENGTH) {
				setTracks([])
				setError(null)
				setIsFetching(false)
				return
			}

			setIsFetching(true)
			setError(null)

			try {
				// Fetch one page first so results appear quickly
				const { tracks: results, hasMore } = await searchTracks(query, PAGE_SIZE)
				if (ignore) return
				setTracks(results)
				setHasFetchedAll(!hasMore)
			} catch (err) {
				if (ignore) return
				setError('Failed to search tracks. Please try again.')
				setTracks([])
			}
			setIsFetching(false)
		}

		performSearch()

		return () => {
			ignore = true
		}
	}, [query])

	// Show the next page. The API has no paging (it ignores `offset`), so the
	// first "Load More" fetches all results once; later clicks only reveal them.
	async function loadMore() {
		if (hasFetchedAll) {
			setVisibleCount(count => count + PAGE_SIZE)
			return
		}
		if (isLoadingMore) return

		const requestedQuery = query
		setIsLoadingMore(true)
		setError(null)

		try {
			const { tracks: results } = await searchTracks(requestedQuery, MAX_RESULTS)
			// Ignore the response if the user searched for something else meanwhile
			if (latestQuery.current !== requestedQuery) return
			// The API may order the bigger result set differently, so keep the
			// tracks already on screen in place and append only the new ones.
			setTracks(prev => {
				const shownIds = new Set(prev.map(track => track.trackId))
				return [...prev, ...results.filter(track => !shownIds.has(track.trackId))]
			})
			setHasFetchedAll(true)
			setVisibleCount(count => count + PAGE_SIZE)
		} catch (err) {
			if (latestQuery.current !== requestedQuery) return
			// Keep the loaded tracks and the button so the user can retry
			setError('Failed to load more tracks. Please try again.')
		}
		setIsLoadingMore(false)
	}

	// Determine what to display
	const isSearching = searchTerm.trim().length >= MIN_SEARCH_LENGTH
	// True while the debounce timer is still running (the user is typing)
	const isWaitingForDebounce = searchTerm.trim() !== query
	const isLoading = isSearching && (isFetching || isWaitingForDebounce)
	// What the song list waits for: the search results, or the trending songs
	const isListLoading = isSearching ? isLoading : isTrendingLoading
	const displayTracks = isSearching ? tracks.slice(0, visibleCount) : trendingTracks
	const showTrendingLabel = !isSearching && trendingTracks.length > 0

	// True when the user has loaded more and reached the end of a long list
	const reachedEnd =
		isSearching &&
		!isLoading &&
		hasFetchedAll &&
		tracks.length > PAGE_SIZE &&
		visibleCount >= tracks.length

	return {
		searchTerm,
		setSearchTerm,
		tracks: displayTracks,
		isLoading,
		isListLoading,
		isLoadingMore,
		error,
		hasMore: isSearching && (visibleCount < tracks.length || !hasFetchedAll),
		loadMore,
		isSearching,
		showTrendingLabel,
		trendingFailed,
		resultCount: isSearching ? tracks.length : 0,
		reachedEnd
	}
}
