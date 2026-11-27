import { Component } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

export default class ErrorBoundary extends Component {
	constructor(props) {
		super(props)
		this.state = { hasError: false }
	}

	static getDerivedStateFromError() {
		return { hasError: true }
	}

	componentDidCatch(error, errorInfo) {
		console.error('ErrorBoundary caught an error:', error, errorInfo)
	}

	render() {
		if (this.state.hasError) {
			return (
				<main className="error-boundary">
					<div className="error-boundary__content">
						<Icon
							name="warning"
							className="icon--large"
						/>
						<h1>Something went wrong</h1>
						<p>We're sorry, but an unexpected error occurred.</p>
						<Link
							to="/"
							className="btn btn--primary"
							onClick={() => this.setState({ hasError: false })}
						>
							Back to Home
						</Link>
					</div>
				</main>
			)
		}

		return this.props.children
	}
}
