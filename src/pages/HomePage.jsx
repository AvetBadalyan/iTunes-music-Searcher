import { useEffect } from 'react';
import Header from '../components/Header';
import SearchInput from '../components/SearchInput';
import SongList from '../components/SongList';
import { useTracks } from '../hooks/useTracks';

export default function HomePage() {
  const {
    searchTerm,
    setSearchTerm,
    tracks,
    isLoading,
    isListLoading,
    isLoadingMore,
    error,
    hasMore,
    loadMore,
    isSearching,
    showTrendingLabel,
    trendingFailed,
    resultCount,
  } = useTracks();

  // The detail page changes the tab title, so set it back when we return.
  useEffect(() => {
    document.title = 'iTunes Music Searcher';
  }, []);

  return (
    <div className="home-page">
      <div className="container">
        <header>
          <Header />
        </header>
        <main className="main">
          <section className="hero">
            <h1 className="hero__title">Discover new music every day.</h1>
            <p className="hero__subtitle">
              Get playlists and albums inspired by the artists and genres you're
              listening to. 1 month free, then $9.99/month
            </p>
          </section>

          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            isLoading={isLoading}
            resultCount={resultCount}
            isSearching={isSearching}
          />

          {showTrendingLabel && (
            <h2 className="trending-label">Trending right now</h2>
          )}

          {trendingFailed && !isSearching && (
            <p className="trending-error">
              Trending songs could not be loaded. Try searching instead.
            </p>
          )}

          <SongList
            tracks={tracks}
            isLoading={isListLoading}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={loadMore}
            error={error}
          />
        </main>
      </div>
    </div>
  );
}
