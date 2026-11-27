import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'

export default function NotFoundPage() {
	useEffect(() => {
		document.title = 'Page not found | iTunes Music Searcher'
	}, [])

	return (
		<main className="error-boundary">
			<div className="error-boundary__content">
				<Icon name="error" className="icon--large" />
				<h1>Page not found</h1>
				<p>The page you are looking for does not exist.</p>
				<Link to="/" className="btn btn--primary">
					Back to Home
				</Link>
			</div>
		</main>
	)
}
