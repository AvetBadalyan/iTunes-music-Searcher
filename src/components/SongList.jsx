import Icon from './Icon'
import SongCard from './SongCard'
import SongCardSkeleton from './SongCardSkeleton'

export default function SongList({
	tracks,
	isLoading,
	hasMore,
	isLoadingMore,
	onLoadMore,
	error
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

	let loadMoreLabel = 'Load More'
	if (error) {
		loadMoreLabel = 'Retry'
	}

	return (
		<div className="song-list">
			<ul role="list">
				{tracks.map((track, index) => (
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
	)
}
