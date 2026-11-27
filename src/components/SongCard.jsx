import { Link } from 'react-router-dom'
import { FALLBACK_ARTWORK, getArtworkUrl } from '../services/itunes'

export default function SongCard({ track }) {
	const artist = track.artistName || 'Unknown Artist'
	const title = track.trackName || 'Unknown Track'

	function handleImgError(e) {
		e.currentTarget.src = FALLBACK_ARTWORK
	}

	return (
		<li className="song-card">
			<div className="song-card__artwork">
				{/* alt is empty on purpose: the artist and title are written next to the image */}
				<img
					src={getArtworkUrl(track.artworkUrl100, 150) || FALLBACK_ARTWORK}
					alt=""
					width="72"
					height="72"
					loading="lazy"
					decoding="async"
					onError={handleImgError}
				/>
			</div>
			<div className="song-card__artist">{artist}</div>
			<div className="song-card__title">{title}</div>
			<div className="song-card__action">
				{/* 25+ links say "Details", so the label names the song for screen readers */}
				<Link
					to={`/track/${track.trackId}`}
					className="song-card__link"
					aria-label={`Details for ${title} by ${artist}`}
				>
					Details
				</Link>
			</div>
		</li>
	)
}
