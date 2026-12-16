import Icon from './Icon'

export default function SearchInput({
	value,
	onChange,
	isLoading,
	resultCount,
	isSearching,
	hasError
}) {
	return (
		<div className="search-input">
			<div className="search-input__wrapper">
				<Icon
					name="search"
					className="search-input__icon"
				/>
				<label
					htmlFor="track-search"
					className="visually-hidden"
				>
					Search by artist, song, or album
				</label>
				<input
					id="track-search"
					type="search"
					placeholder="Search by artist, song, or album..."
					value={value}
					onChange={e => onChange(e.target.value)}
					className="search-input__field"
					autoComplete="off"
				/>
				{isLoading && isSearching && (
					<Icon
						name="spinner"
						className="icon--spin search-input__spinner"
					/>
				)}
			</div>

			<div
				className="search-input__status"
				aria-live="polite"
			>
				{!isSearching && (
					<span className="search-input__hint">
						Type at least 2 characters to search
					</span>
				)}
				{isLoading && isSearching && <span className="search-input__hint">Searching...</span>}
				{isSearching && !isLoading && !hasError && resultCount === 0 && (
					<span className="search-input__no-results">No results found</span>
				)}
				{isSearching && !isLoading && resultCount > 0 && (
					<span className="search-input__count">
						Found {resultCount} track{resultCount !== 1 ? 's' : ''} 🎼
					</span>
				)}
			</div>
		</div>
	)
}
