import { Link } from 'react-router-dom'
import Icon from './Icon'

export default function Header() {
	return (
		<Link
			to="/"
			className="header"
			aria-label="iTunes Music Searcher home"
		>
			<Icon name="apple" />
			<span>Music</span>
		</Link>
	)
}
