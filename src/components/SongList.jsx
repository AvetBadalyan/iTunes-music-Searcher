import Icon from './Icon'
import SongCard from './SongCard'
import SongCardSkeleton from './SongCardSkeleton'
import TopResult from './TopResult'

export default function SongList({
	tracks,
	isLoading,
	hasMore,
	isLoadingMore,
	onLoadMore,
	error,
	isSearching,
}) {
	// Initial loading — show skeletons.
	if (isLoading) {
		return (
			<div className="song-list" aria-busy="true">
				<ul role="list">
					{Array.from({ length: 10 }).map((_, index) => (
						<SongCardSkeleton key={index} />
					))}
				</ul>
			</div>
		)
	}

	// Error with no tracks to fall back on — full error state.
	if (error && (!tracks || tracks.length === 0)) {
		return (
			<div
				className="song-list__error"
				role="alert"
			>
				<Icon name="error" />
				<p>{error}</p>
			</div>
		)
	}

	if (!tracks || tracks.length === 0) {
		return null
	}

	// When searching, pin the first result as a Top Result card and show the
	// rest in the normal list below (skipping it to avoid a duplicate row).
	const topResult = isSearching ? tracks[0] : null
	const listTracks = topResult ? tracks.slice(1) : tracks

	let loadMoreLabel = 'Load More'
	if (error) {
		loadMoreLabel = 'Retry'
	}

	return (
		<>
			{topResult && <TopResult track={topResult} />}

			{listTracks.length > 0 && (
				<div className="song-list">
					<ul role="list">
						{listTracks.map((track, index) => (
							<SongCard
								key={track.trackId || index}
								track={track}
							/>
						))}
					</ul>

					{/* Inline error (e.g. a failed "load more") keeps existing results + retry visible. */}
					{error && (
						<div
							className="song-list__inline-error"
							role="alert"
						>
							<Icon name="error" />
							<span>{error}</span>
						</div>
					)}

					{hasMore && (
						<div className="song-list__load-more">
							<button
								type="button"
								className="btn btn--secondary"
								onClick={onLoadMore}
								disabled={isLoadingMore}
							>
								{isLoadingMore ? (
									<>
										<Icon
											name="spinner"
											className="icon--spin"
										/>
										Loading...
									</>
								) : (
									loadMoreLabel
								)}
							</button>
						</div>
					)}
				</div>
			)}
		</>
	)
}
