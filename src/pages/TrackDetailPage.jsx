import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { useTrackDetails } from '../hooks/useTrackDetails'
import {
	FALLBACK_ARTWORK,
	formatDuration,
	formatPrice,
	formatReleaseDate,
	getArtworkUrl
} from '../services/itunes'

export default function TrackDetailPage() {
	const { trackId } = useParams()
	const navigate = useNavigate()
	const location = useLocation()
	const { track, isLoading, error } = useTrackDetails(trackId)

	// Start at the top of the page when a track opens (the list page may be scrolled down).
	useEffect(() => {
		window.scrollTo(0, 0)
	}, [trackId])

	// Show the song in the browser tab.
	useEffect(() => {
		if (track) {
			document.title = `${track.trackName} - ${track.artistName} | iTunes Music Searcher`
		}
	}, [track])

	// Go back to the previous page (preserving search results). Fall back to the
	// home page when there is no React Router history to return to (e.g. a shared
	// deep link opened in a new tab). location.key is 'default' for direct URL
	// access and a unique string for navigations driven by React Router.
	function handleGoBack() {
		if (location.key !== 'default') {
			navigate(-1)
		} else {
			navigate('/')
		}
	}

	let content
	if (isLoading) {
		content = (
			<div
				className="track-detail__loading"
				role="status"
			>
				<Icon
					name="spinner"
					className="icon--spin icon--large"
				/>
				<p>Loading track details...</p>
			</div>
		)
	} else if (error) {
		content = (
			<div
				className="track-detail__error"
				role="alert"
			>
				<Icon
					name="error"
					className="icon--large"
				/>
				<h1>Track unavailable</h1>
				<p>{error}</p>
				<Link
					to="/"
					className="btn btn--primary"
				>
					Back to Home
				</Link>
			</div>
		)
	} else {
		content = <TrackInfo track={track} />
	}

	return (
		<div className="track-detail">
			<div className="track-detail__content">
				<header className="track-detail__header">
					<Link
						to="/"
						className="track-detail__logo"
					>
						iTunes Music Searcher
					</Link>
					<button
						type="button"
						onClick={handleGoBack}
						className="track-detail__back"
					>
						<Icon name="back" />
						Back
					</button>
				</header>
				<main className="track-detail__main-content">{content}</main>
			</div>
		</div>
	)
}

function TrackInfo({ track }) {
	const title = track.trackName || 'Unknown Track'
	const artist = track.artistName || 'Unknown Artist'

	const links = [
		{ url: track.artistViewUrl, icon: 'user', text: 'Artist on Apple Music' },
		{
			url: track.collectionViewUrl,
			icon: 'album',
			text: 'Collection on Apple Music'
		},
		{ url: track.trackViewUrl, icon: 'music', text: 'Track on Apple Music' }
	]

	return (
		<>
			<h1 className="track-detail__title">
				{artist} — {title}
			</h1>

			<div className="track-detail__main">
				<div className="track-detail__artwork">
					<img
						src={getArtworkUrl(track.artworkUrl100, 400) || FALLBACK_ARTWORK}
						alt={`Album artwork for ${title} by ${artist}`}
						width="400"
						height="400"
						onError={e => {
							e.currentTarget.src = FALLBACK_ARTWORK
						}}
					/>
				</div>
				<dl className="track-detail__info">
					<InfoRow
						label="Track Price"
						value={formatPrice(track.trackPrice)}
					/>
					<InfoRow
						label="Release Date"
						value={formatReleaseDate(track.releaseDate)}
					/>
					<InfoRow
						label="Duration"
						value={formatDuration(track.trackTimeMillis)}
					/>
					<InfoRow
						label="Country"
						value={track.country}
					/>
					<InfoRow
						label="Currency"
						value={track.currency}
					/>
					<InfoRow
						label="Genre"
						value={track.primaryGenreName}
					/>
					<InfoRow
						label="Collection"
						value={track.collectionName}
					/>
				</dl>
			</div>

			{track.previewUrl && (
				<div className="track-detail__preview">
					<p className="track-detail__preview-label">Preview</p>
					<audio
						className="track-detail__audio"
						src={track.previewUrl}
						aria-label={`Preview of ${title}`}
						controls
					/>
				</div>
			)}

			<nav
				className="track-detail__links"
				aria-label="External links"
			>
				{links
					.filter(link => link.url)
					.map(link => (
						<a
							key={link.text}
							href={link.url}
							target="_blank"
							rel="noreferrer"
							className="track-detail__link"
						>
							<Icon name={link.icon} />
							{link.text}
							<span className="visually-hidden"> (opens in a new tab)</span>
						</a>
					))}
			</nav>
		</>
	)
}

function InfoRow({ label, value }) {
	return (
		<div className="track-detail__row">
			<dt className="track-detail__label">{label}</dt>
			<dd className="track-detail__value">{value || 'Unavailable'}</dd>
		</div>
	)
}
