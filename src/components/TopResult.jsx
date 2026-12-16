import { Link } from 'react-router-dom'
import { FALLBACK_ARTWORK, getArtworkUrl } from '../services/itunes'

// Map the iTunes `kind` field to a human-readable badge label.
// Trending RSS tracks have no `kind`, so the badge is omitted for them.
const KIND_LABELS = {
	song: 'Song',
	'music-video': 'Music Video',
}

export default function TopResult({ track }) {
	const artist = track.artistName || 'Unknown Artist'
	const title = track.trackName || 'Unknown Track'
	const kind = KIND_LABELS[track.kind] ?? null

	return (
		<section
			className="top-result"
			aria-labelledby="top-result-heading"
		>
			<h2
				id="top-result-heading"
				className="top-result__heading"
			>
				Top Result
			</h2>
			<div className="top-result__card">
				<div className="top-result__artwork">
					<img
						src={getArtworkUrl(track.artworkUrl100, 300) || FALLBACK_ARTWORK}
						alt=""
						width="160"
						height="160"
						loading="eager"
						decoding="async"
						onError={e => {
							e.currentTarget.src = FALLBACK_ARTWORK
						}}
					/>
				</div>
				<div className="top-result__info">
					<h3 className="top-result__title">{title}</h3>
					<p className="top-result__artist">{artist}</p>
					{kind && <span className="top-result__type">{kind}</span>}
					<Link
						to={`/track/${track.trackId}`}
						className="btn btn--primary top-result__btn"
						aria-label={`Details for ${title} by ${artist}`}
					>
						Details
					</Link>
				</div>
			</div>
		</section>
	)
}
