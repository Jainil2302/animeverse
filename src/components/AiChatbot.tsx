import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Info,
  Loader2,
  Send,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { askAnimeVerseAI, INITIAL_SUGGESTIONS } from '../services/aiAssistant';
import type { AnimeSummary } from '../types/anime';
import { useCollection } from '../context/CollectionContext';
import { formatFormat, formatScore } from '../utils/format';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  anime?: AnimeSummary[];
  suggestedPrompts?: string[];
  actionLink?: { label: string; to: string };
}

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Konnichiwa! 👋 I'm **AnimeVerse AI**, your live anime discovery guide. Ask me for recommendations by mood, genre, similar titles, what's airing today, or your watchlist stats!",
  suggestedPrompts: INITIAL_SUGGESTIONS.slice(0, 4),
};

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const endRef = useRef<HTMLDivElement>(null);
  const { watchlist, favorites } = useCollection();

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const reply = await askAnimeVerseAI(trimmed, {
        watchlist,
        favoritesCount: favorites.length,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: reply.text,
          anime: reply.anime,
          suggestedPrompts: reply.suggestedPrompts,
          actionLink: reply.actionLink,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: "Oops — the live anime API hit a brief hiccup. Please try asking again in a moment!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[80] flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div
          className="flex h-[min(580px,78vh)] w-[min(390px,calc(100vw-2.25rem))] flex-col overflow-hidden rounded-3xl surface-card border border-[var(--border-strong)] shadow-2xl shadow-violet-950/35 animate-fade-up"
          role="dialog"
          aria-label="AnimeVerse AI Assistant"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-extrabold leading-tight flex items-center gap-1.5">
                  AnimeVerse AI
                  <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                </h3>
                <p className="text-[10px] font-medium text-white/85">
                  Live AniList recommendation guide
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([WELCOME_MSG])}
                title="Reset chat"
                aria-label="Reset chat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* AI Terms Disclosure Banner */}
          <div className="flex items-start gap-2 border-b border-[var(--border-subtle)] bg-violet-500/[0.06] px-3.5 py-2 text-[10px] leading-snug text-[var(--text-muted)]">
            <Info className="h-3.5 w-3.5 text-violet-400 shrink-0 mt-0.5" />
            <span>
              AI-assisted discovery powered by live public anime data. Recommendations are automated and for informational use.
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-3.5 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md'
                      : 'rounded-bl-sm bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                </div>

                {/* Anime Cards */}
                {msg.anime && msg.anime.length > 0 && (
                  <div className="mt-2 grid w-full grid-cols-1 gap-2">
                    {msg.anime.map((a) => (
                      <Link
                        key={a.id}
                        to={`/anime/${a.id}`}
                        onClick={() => setOpen(false)}
                        className="group flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1.5 transition hover:border-violet-500/50 hover:bg-violet-500/5"
                      >
                        <img
                          src={a.coverImage}
                          alt={a.title}
                          className="h-14 w-10 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-display text-xs font-bold text-[var(--text-primary)] group-hover:text-violet-400">
                            {a.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-0.5 font-bold text-amber-400">
                              <Star className="h-2.5 w-2.5 fill-amber-400" />
                              {formatScore(a.score)}
                            </span>
                            <span>{formatFormat(a.format)}</span>
                            {a.episodes && <span>{a.episodes} ep</span>}
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] mr-1 shrink-0 group-hover:text-violet-400" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.actionLink && (
                  <Link
                    to={msg.actionLink.to}
                    onClick={() => setOpen(false)}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-bold text-violet-400 hover:bg-violet-500/25 transition"
                  >
                    {msg.actionLink.label}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}

                {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.suggestedPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => sendMessage(p)}
                        className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-500 dark:text-violet-300 transition hover:bg-violet-500/20 cursor-pointer"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pl-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-400" />
                Searching live anime database...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'dark fantasy like Berserk'..."
              className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md transition hover:brightness-110 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close AnimeVerse AI Guide' : 'Open AnimeVerse AI Guide'}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-rose-500 text-white shadow-2xl shadow-violet-600/45 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
      >
        {!open && (
          <span className="pointer-events-none absolute inset-0 rounded-full bg-violet-500 animate-pulse-ring" />
        )}
        {open ? (
          <X className="h-6 w-6 relative z-10" />
        ) : (
          <Sparkles className="h-6 w-6 relative z-10 transition-transform group-hover:rotate-12" />
        )}
      </button>
    </div>
  );
}
