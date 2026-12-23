import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CollectionProvider } from './context/CollectionContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { TrailerModal } from './components/TrailerModal';
import { AiChatbot } from './components/AiChatbot';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { TopRatedPage } from './pages/TopRatedPage';
import { GenresPage } from './pages/GenresPage';
import { SchedulePage } from './pages/SchedulePage';
import { WatchlistPage } from './pages/WatchlistPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AnimeDetailPage } from './pages/AnimeDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { AnimeTrailer } from './types/anime';

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeTrailer, setActiveTrailer] = useState<{ trailer: AnimeTrailer; title: string } | null>(null);

  const handlePlayTrailer = (trailer: AnimeTrailer, title: string) => {
    setActiveTrailer({ trailer, title });
  };

  return (
    <ThemeProvider>
      <CollectionProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col">
            <Navbar onOpenSearch={() => setSearchOpen(true)} />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage onPlayTrailer={handlePlayTrailer} />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/top-rated" element={<TopRatedPage />} />
                <Route path="/genres" element={<GenresPage />} />
                <Route path="/schedule" element={<SchedulePage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/anime/:id" element={<AnimeDetailPage onPlayTrailer={handlePlayTrailer} />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>

            <Footer />
            <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
            <TrailerModal
              trailer={activeTrailer?.trailer ?? null}
              title={activeTrailer?.title ?? ''}
              onClose={() => setActiveTrailer(null)}
            />
            <AiChatbot />
          </div>
        </BrowserRouter>
      </CollectionProvider>
    </ThemeProvider>
  );
}
