import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { Link } from "react-router";
import AppIcon from "../../components/navigation/AppIcon";
import { appPath } from "../../components/navigation/navigation.config";
import { useMovieActions } from "../../components/movies/MovieActions";
import { useAppContext } from "../../features/app/AppContext";
import HomeQuickActions from "../../features/home/HomeQuickActions";
import { useMotion } from "../../features/motion/MotionProvider";
import { motionTokens } from "../../features/motion/motionTokens";
import { useGsapScope } from "../../features/motion/useGsapScope";
import { useScrollAnimation } from "../../features/motion/useScrollAnimation";
import {
  loadPreferenceRecommendations,
  uniqueShelf,
} from "../../features/home/home.model";
import { useCatalogResource } from "../../features/onboarding/onboarding.hooks";
import type { OnboardingPreferences } from "../../features/onboarding/onboarding.types";
import type {
  CatalogGenre,
  CatalogMovie,
} from "../../services/movieCatalog/movieCatalog.types";
import "../../styles/home.css";
import "../../styles/home-connected.css";

type Intent = "solo" | "friends" | "partner" | "family";
type CollectionFilter = "wishlist" | "watched" | "like" | "dislike";
const intentOptions: { id: Intent; label: string }[] = [
  { id: "solo", label: "Just me" },
  { id: "friends", label: "Friends" },
  { id: "partner", label: "Partner" },
  { id: "family", label: "Family" },
];
const moodLabels: Record<string, string> = {
  wonder: "Wonder",
  adrenaline: "Adrenaline",
  comfort: "Comfort",
  intrigue: "Intrigue",
  laughter: "Laughter",
  reflection: "Reflection",
};
const collectionOptions: { id: CollectionFilter; label: string }[] = [
  { id: "wishlist", label: "Wishlist" },
  { id: "watched", label: "Watched" },
  { id: "like", label: "Liked" },
  { id: "dislike", label: "Disliked" },
];

function runtimeLabel(preferences: OnboardingPreferences | null) {
  switch (preferences?.runtime) {
    case "short":
      return "Up to 90 minutes";
    case "feature":
      return "90–150 minutes";
    case "epic":
      return "150 minutes or more";
    default:
      return "Any runtime";
  }
}

function selectedIntent(preferences: OnboardingPreferences | null): Intent {
  const value = preferences?.company[0];
  return value === "friends" || value === "partner" || value === "family"
    ? value
    : "solo";
}

export function OrbitMovie({
  movie,
  position,
  active,
  onSelect,
  onOpen,
}: {
  movie: CatalogMovie;
  position: number;
  active: boolean;
  onSelect: () => void;
  onOpen: () => void;
}) {
  const offset = position;
  const offsetName = offset === 0 ? "center" : offset < 0 ? `left-${Math.abs(offset)}` : `right-${offset}`;
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      className={`home-orbit-card is-${offsetName}${active ? " is-active" : ""}`}
      aria-label={active ? `Open details for ${movie.title}` : `Select ${movie.title}`}
      onClick={active ? onOpen : onSelect}
      tabIndex={active || Math.abs(offset) === 1 ? 0 : -1}
    >
      {movie.posterUrl && !failed ? (
        <img
          src={movie.posterUrl}
          alt=""
          loading={active ? "eager" : "lazy"}
          decoding="async"
          width="342"
          height="513"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="home-poster-fallback" aria-hidden="true">栞</span>
      )}
      <span className="home-orbit-gloss" aria-hidden="true" />
      <span className="home-orbit-title">{movie.title}</span>
    </button>
  );
}

function CatalogueCard({
  movie,
  onOpen,
}: {
  movie: CatalogMovie;
  onOpen: (id: number) => void;
}) {
  const action = useMovieActions(movie.id);
  const [failed, setFailed] = useState(false);
  return (
    <article className="home-catalogue-card">
      <button
        className="home-catalogue-poster"
        type="button"
        aria-label={`Movie details: ${movie.title}${movie.year ? ` (${movie.year})` : ""}`}
        onClick={() => onOpen(movie.id)}
      >
        {movie.posterUrl && !failed ? (
          <img
            src={movie.posterUrl}
            alt=""
            loading="lazy"
            decoding="async"
            width="342"
            height="513"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="home-poster-fallback" aria-hidden="true">栞</span>
        )}
      </button>
      <div className="home-catalogue-copy">
        <strong>{movie.title}</strong>
        <span>{movie.year || "Catalogue title"}</span>
        <button
          type="button"
          className="home-save-button"
          aria-label={`${action.value.wishlist ? "Remove" : "Add"} ${movie.title} ${action.value.wishlist ? "from" : "to"} wishlist`}
          aria-pressed={!!action.value.wishlist}
          disabled={!action.available || action.pending}
          title={action.available ? "Save to your wishlist" : "Account movie service is not connected"}
          onClick={() => action.toggle("wishlist")}
        >{action.value.wishlist ? "Saved" : "Save title"}</button>
      </div>
    </article>
  );
}

function ChatDialog({
  open,
  preview,
  onClose,
  movies,
  genres,
  preferences,
}: {
  open: boolean;
  preview: boolean;
  onClose: () => void;
  movies: CatalogMovie[];
  genres: CatalogGenre[];
  preferences: OnboardingPreferences | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<{ author: "you" | "demo"; text: string }[]>([]);
  const available = preview;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);
  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" });
  }, [messages]);
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !available) return;
    const lower = message.toLowerCase();
    const runtimeRequest = /under two|2 hours|120 min|short|quick|90 min/.test(lower);
    const requestedGenre = genres.find((genre) => lower.includes(genre.name.toLowerCase()));
    const preferredIds = requestedGenre ? [requestedGenre.id] : preferences?.genreIds ?? [];
    const candidates = movies.filter((movie) => requestedGenre
      ? movie.genreIds.includes(requestedGenre.id)
      : !preferredIds.length || movie.genreIds.some((genreId) => preferredIds.includes(genreId)),
    ).filter((movie) => !runtimeRequest || (movie.runtime !== undefined && movie.runtime <= 120));
    const titles = candidates.slice(0, 3).map((movie) => movie.title);
    const response = /friend|group|together|partner|family|room/.test(lower)
      ? "Cinema Arena needs its connected room service before a real group decision can start. I can still help you explore the current catalogue together."
      : titles.length
        ? `From the current catalogue${requestedGenre ? ` in ${requestedGenre.name}` : preferredIds.length ? " matching your saved genre preferences when available" : ""}: ${titles.join(", ")}. This is a local catalogue shortlist, not an AI recommendation.`
        : movies.length
          ? "I could not find a loaded catalogue title matching that request. Try a genre name or open catalogue search."
          : "The catalogue is unavailable right now, so I cannot suggest a title. Retry the catalogue when it is available.";
    setMessages((current) => [...current, { author: "you", text: message }, { author: "demo", text: `Development demonstration · ${response}` }]);
    setDraft("");
  };
  return (
    <dialog
      ref={dialog}
      className="home-chat-dialog"
      aria-labelledby="home-chat-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      <header>
        <div>
          <p className="home-kicker">AI Concierge</p>
          <h2 id="home-chat-title">Find a story together.</h2>
        </div>
        <button type="button" className="home-icon-button" aria-label="Close AI Concierge" onClick={() => dialog.current?.close()}>
          ×
        </button>
      </header>
      {available ? (
        <p className="home-preview-label">Development demonstration · replies are scripted and are not AI recommendations.</p>
      ) : (
        <p className="home-unavailable-note">AI Concierge is unavailable until the approved server service is connected. Your message is not sent.</p>
      )}
      <div className="home-chat-messages" ref={scroll} aria-live="polite">
        {!messages.length && (
          <div className="home-chat-welcome">
            <span aria-hidden="true">✦</span>
            <p>{available ? "Ask for a genre or shorter runtime to get a shortlist from the current catalogue." : "The chat interface is ready. Connect the approved AI service to start a conversation."}</p>
          </div>
        )}
        {messages.map((message, index) => (
          <p className={`home-chat-message is-${message.author}`} key={`${index}-${message.author}`}>
            {message.author === "demo" && <small>DEMO RESPONSE</small>}
            {message.text}
          </p>
        ))}
      </div>
      <div className="home-chat-prompts" aria-label="Suggested prompts">
        {["With friends tonight", "Under two hours", genres[0]?.name ?? "Find something for tonight"].map((prompt) => (
          <button
            type="button"
            key={prompt}
            disabled={!available}
            onClick={() => setDraft(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
      <form className="home-chat-form" onSubmit={send}>
        <label className="member-sr-only" htmlFor="home-chat-input">Message AI Concierge</label>
        <input
          id="home-chat-input"
          maxLength={300}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={!available}
          placeholder={available ? "Write a message…" : "AI service unavailable"}
        />
        <button type="submit" disabled={!available || !draft.trim()}>Send</button>
      </form>
    </dialog>
  );
}

function ViewingContextDialog({
  open,
  selected,
  onSelect,
  onClose,
}: {
  open: boolean;
  selected: Intent;
  onSelect: (intent: Intent) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      className="home-chat-dialog home-context-dialog"
      aria-labelledby="home-context-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      <header>
        <div>
          <p className="home-kicker">Start a movie night</p>
          <h2 id="home-context-title">Who are you watching with?</h2>
        </div>
        <button type="button" className="home-icon-button" aria-label="Close viewing context" onClick={() => dialog.current?.close()}>×</button>
      </header>
      <p className="home-context-description">Choose a viewing context to shape this Home session. This does not create a room or schedule a plan.</p>
      <div className="home-context-options" role="group" aria-label="Viewing context">
        {intentOptions.map((option) => (
          <button
            className="home-capsule"
            type="button"
            key={option.id}
            aria-pressed={selected === option.id}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <button className="home-capsule home-capsule-primary home-context-done" type="button" onClick={() => dialog.current?.close()}>
        Continue to movies
      </button>
    </dialog>
  );
}

function CinemaDnaTimeline({
  genres,
  loading,
  error,
  selectedGenre,
  onSelect,
  onPreferences,
  onRetry,
}: {
  genres: CatalogGenre[];
  loading: boolean;
  error: string;
  selectedGenre: number | null;
  onSelect: (genreId: number) => void;
  onPreferences: () => void;
  onRetry: () => void;
}) {
  return (
    <section className="home-section home-dna-section" aria-labelledby="home-dna-title">
      <div className="home-panel home-dna-panel">
        <header className="home-section-card-heading">
          <div>
            <p className="home-kicker">Cinema DNA</p>
            <h2 id="home-dna-title">Saved genres</h2>
            <p>Choose a saved genre to explore matching movies.</p>
          </div>
          <button type="button" className="home-text-link" onClick={onPreferences}>Edit User Preferences ↗</button>
        </header>
        {genres.length ? (
          <ol className="home-dna-branches" aria-label="Saved genre branches">
            {genres.map((genre, index) => (
              <li className={selectedGenre === genre.id ? "is-selected" : ""} key={genre.id}>
                <span className="home-dna-node" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span className="home-dna-branch" aria-hidden="true" />
                <button type="button" aria-pressed={selectedGenre === genre.id} onClick={() => onSelect(genre.id)}>
                  <strong>{genre.name}</strong>
                  <span>Explore {genre.name} movies <span aria-hidden="true">↗</span></span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="home-dna-empty" role="status">
            <strong>{loading ? "Loading your genre branches…" : error ? "Your genres are unavailable right now." : "Choose genres to build your branches."}</strong>
            <p>{loading ? "Saved preferences are being matched with the catalogue." : error ? error : "Your Cinema DNA appears here after you select genres in User Preferences."}</p>
            <div>
              {error && <button type="button" className="home-text-link" onClick={onRetry}>Retry genres ↻</button>}
              <button type="button" className="home-text-link" onClick={onPreferences}>Set User Preferences ↗</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  const {
    preview,
    profile,
    preferences,
    preferenceError,
    openDetails,
    openUtility,
  } = useAppContext();
  const popular = useCatalogResource<CatalogMovie[]>("member-popular", [], (catalog, signal) =>
    catalog.popular(signal),
  );
  const genres = useCatalogResource<CatalogGenre[]>("member-genres", [], (catalog, signal) =>
    catalog.genres(signal),
  );
  const preferencesKey = JSON.stringify(preferences);
  const personalized = !!preferences && (
    preferences.genreIds.length > 0 ||
    preferences.languageCodes.length > 0 ||
    preferences.providerIds.length > 0 ||
    preferences.runtime !== "any"
  );
  const preferenceMovies = useCatalogResource<CatalogMovie[]>(
    `member-preferences-${preferencesKey}`,
    [],
    (catalog, signal) => loadPreferenceRecommendations(catalog, preferences, signal),
  );
  const preferenceGenres = useMemo(
    () => (preferences?.genreIds ?? [])
      .map((id) => genres.data.find((genre) => genre.id === id))
      .filter((genre): genre is CatalogGenre => !!genre),
    [genres.data, preferences?.genreIds],
  );
  const availableGenres = useMemo(
    () => preferenceGenres.length ? preferenceGenres : genres.data.slice(0, 4),
    [genres.data, preferenceGenres],
  );
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [intent, setIntent] = useState<Intent>(() => selectedIntent(preferences));
  const [contextOpen, setContextOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>("wishlist");
  const [chatOpen, setChatOpen] = useState(false);
  const genreDiscovery = useCatalogResource<CatalogMovie[]>(
    `member-genre-${selectedGenre ?? "none"}`,
    [],
    (catalog, signal) => selectedGenre === null
      ? Promise.resolve([])
      : catalog.discover(selectedGenre, signal),
  );
  const catalogueMovies = useMemo(
    () => uniqueShelf([...genreDiscovery.data, ...preferenceMovies.data, ...popular.data], [], 18),
    [genreDiscovery.data, popular.data, preferenceMovies.data],
  );
  const selectedCatalogue = selectedGenre === null ? catalogueMovies : genreDiscovery.data;
  const homeRoot = useRef<HTMLDivElement>(null);
  const {
    backgroundPaused,
    setBackgroundPaused,
    setScrollPaused,
  } = useMotion();
  const constellation = useRef<HTMLDivElement>(null);
  const preloaded = useRef(new Map<number, Promise<boolean>>());
  const selectionRequest = useRef(0);

  useGsapScope(() => {
    const root = homeRoot.current;
    if (!root) return;
    gsap.from(".home-hero-copy", {
      y: 18,
      autoAlpha: 0,
      duration: 0.8,
      ease: "power2.out",
    });
    gsap.from(".home-orbit", {
      y: 14,
      autoAlpha: 0,
      duration: 0.9,
      delay: 0.08,
      ease: "power2.out",
    });
  }, homeRoot);
  useScrollAnimation(homeRoot, ".home-content > .home-section", motionTokens.homeReveal);

  useEffect(() => {
    setScrollPaused("home-dialog", chatOpen || contextOpen);
    return () => {
      setScrollPaused("home-dialog", false);
    };
  }, [chatOpen, contextOpen, setScrollPaused]);

  useEffect(() => {
    if (preferences) setIntent(selectedIntent(preferences));
  }, [preferences]);
  useEffect(() => {
    if (selectedGenre === null && preferenceGenres[0])
      setSelectedGenre(preferenceGenres[0].id);
    else if (selectedGenre !== null && !genres.data.some((genre) => genre.id === selectedGenre))
      setSelectedGenre(preferenceGenres[0]?.id ?? null);
  }, [genres.data, preferenceGenres, selectedGenre]);
  const discoveryMovies = useMemo(() => {
    return selectedGenre === null ? catalogueMovies : genreDiscovery.data;
  }, [catalogueMovies, genreDiscovery.data, selectedGenre]);
  const exactGenreMatches = selectedGenre === null ? catalogueMovies.length : genreDiscovery.data.length;
  const orbitMovies = discoveryMovies.slice(0, 9);
  const currentIndex = activeIndex % Math.max(1, orbitMovies.length);
  const selectedMovie = orbitMovies[currentIndex] ?? null;
  useEffect(() => {
    const target = homeRoot.current?.querySelector<HTMLElement>(".home-orbit-card.is-center img");
    if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      target,
      { autoAlpha: 0.55, scale: 1.035 },
      { autoAlpha: 1, scale: 1, duration: 0.72, ease: "power2.out", clearProps: "opacity,transform,visibility" },
    );
    return () => {
      tween.kill();
    };
  }, [currentIndex, selectedMovie?.id]);
  const preloadArtwork = useCallback((movie: CatalogMovie) => {
    if (!movie.posterUrl) return Promise.resolve(true);
    const existing = preloaded.current.get(movie.id);
    if (existing) return existing;
    const image = new Image();
    image.decoding = "async";
    image.src = movie.posterUrl;
    const decoded = image.decode().then(() => true).catch(() => false);
    preloaded.current.set(movie.id, decoded);
    while (preloaded.current.size > 18)
      preloaded.current.delete(preloaded.current.keys().next().value!);
    return decoded;
  }, []);
  const selectMovie = useCallback(async (index: number) => {
    if (!orbitMovies.length) return;
    const normalized = ((index % orbitMovies.length) + orbitMovies.length) % orbitMovies.length;
    const movie = orbitMovies[normalized];
    if (!movie) return;
    const request = ++selectionRequest.current;
    await preloadArtwork(movie);
    if (selectionRequest.current !== request) return;
    setActiveIndex(normalized);
  }, [orbitMovies, preloadArtwork]);
  const selectGenre = useCallback((genreId: number) => {
    selectionRequest.current += 1;
    setSelectedGenre(genreId);
    setActiveIndex(0);
    requestAnimationFrame(() => document.querySelector(".home-movie-shelf")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);
  const orbitalCards = useMemo(() => {
    if (!orbitMovies.length) return [];
    return [-2, -1, 1, 2, 0].map((offset) => ({
      movie: orbitMovies[(currentIndex + offset + orbitMovies.length) % orbitMovies.length]!,
      offset,
    }));
  }, [currentIndex, orbitMovies]);

  useEffect(() => {
    const queue = [0, 1, -1, 2].map((offset) =>
      orbitMovies[(currentIndex + offset + orbitMovies.length) % Math.max(1, orbitMovies.length)],
    ).filter((movie): movie is CatalogMovie => !!movie && !!movie.posterUrl);
    for (const movie of queue) void preloadArtwork(movie);
  }, [currentIndex, orbitMovies, preloadArtwork]);
  const movieCount = orbitMovies.length;
  const selectedGenreName = availableGenres.find((genre) => genre.id === selectedGenre)?.name;
  const selectedCompany = intentOptions.find((option) => option.id === intent)?.label ?? "Just me";
  const runtime = runtimeLabel(preferences);
  const modesCopy: Record<Intent, string> = {
    solo: "Tonight’s picks start with your preferences.",
    friends: "Choose together in Cinema Arena when its room service is connected.",
    partner: "Find a movie to enjoy together.",
    family: "Find a movie for everyone.",
  };

  const moveMovie = (step: number) => void selectMovie(currentIndex + step);
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--home-tilt-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}deg`);
    event.currentTarget.style.setProperty("--home-tilt-y", `${-((event.clientY - bounds.top) / bounds.height - 0.5) * 12}deg`);
  };
  const onOpticalPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      ".home-capsule, .home-quick-trigger, .home-catalogue-poster",
    );
    if (!target) return;
    const bounds = target.getBoundingClientRect();
    target.style.setProperty("--home-x", `${event.clientX - bounds.left}px`);
    target.style.setProperty("--home-y", `${event.clientY - bounds.top}px`);
  };

  return (
    <div
      ref={homeRoot}
      className="member-home home-connected"
      data-motion-paused={backgroundPaused || chatOpen || contextOpen}
      onPointerMove={onOpticalPointerMove}
    >
      <div className="home-content">
        <div className="home-topline">
          <span>{`Welcome back${profile?.displayName ? `, ${profile.displayName}` : ""}.`}</span>
        </div>
        {preferenceError && (
          <p className="home-inline-state" role="status">{preferenceError} The catalogue remains available for open discovery.</p>
        )}
        <section id="home-intent" className="home-hero" aria-label="Choose your viewing plans">
          <div className="home-hero-copy">
            <p className="home-kicker">Your cinema. Your people.</p>
            <h1>Make tonight <em>count.</em></h1>
            <p className="home-hero-description">{modesCopy[intent]}</p>
            <button type="button" className="home-capsule home-capsule-primary home-start-night" onClick={() => setContextOpen(true)}>
              Start a movie night <span aria-hidden="true">↗</span>
            </button>
            {!!availableGenres.length && (
              <div className="home-context-filters">
                <span>Genre</span>
                <div className="home-pill-group home-genre-pills" aria-label="Filter by genre">
                  {availableGenres.slice(0, 4).map((genre) => (
                    <button
                      className="home-capsule home-capsule-small"
                      type="button"
                      key={genre.id}
                      aria-pressed={selectedGenre === genre.id}
                      onClick={() => void selectGenre(genre.id)}
                    >
                      {genre.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!!preferences?.moodIds.length && (
              <div className="home-context-filters">
                <span>Saved moods</span>
                <div className="home-pill-group home-genre-pills" aria-label="Saved mood preferences">
                  {preferences.moodIds.map((mood) => (
                    <span className="home-capsule home-capsule-small home-capsule-label" key={mood} title="The current catalogue service does not filter by mood.">
                      {moodLabels[mood] ?? mood}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <p className="home-runtime-note">Runtime · {runtime}</p>
            <div className="home-hero-actions">
              <button
                type="button"
                className="home-capsule home-capsule-primary"
                disabled={!selectedMovie}
                onClick={() => selectedMovie && openDetails(selectedMovie.id)}
              >
                Explore this movie <span aria-hidden="true">↗</span>
              </button>
              <button
                type="button"
                className="home-capsule"
                disabled={!movieCount}
                onClick={() => {
                  if (movieCount > 1) {
                    void selectMovie(
                      (currentIndex + 1 + Math.floor(Math.random() * (movieCount - 1))) % movieCount,
                    );
                  } else if (movieCount === 1) void selectMovie(currentIndex);
                }}
              >
                Surprise me
              </button>
            </div>
            <p className="home-discovery-note">
              {personalized ? "Based on your saved preferences." : "Browse movies or set your preferences."}
              {selectedGenre !== null && exactGenreMatches === 0 && !genreDiscovery.loading ? " No catalogue titles were returned for this genre." : ""}
              {!!preferences?.moodIds.length ? " Mood preferences are shown for context; TMDB does not filter by mood." : ""}
            </p>
          </div>
          <div
            className={`home-orbit${selectedMovie ? "" : " is-empty"}`}
            ref={constellation}
            onPointerMove={onPointerMove}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty("--home-tilt-x", "0deg");
              event.currentTarget.style.setProperty("--home-tilt-y", "0deg");
            }}
            aria-label="Interactive movie selection"
          >
            <div className="home-orbit-ring" aria-hidden="true"><i /><b /></div>
            <div className="home-orbit-cards">
              {orbitalCards.map(({ movie, offset }) => (
                <OrbitMovie
                  key={`${movie.id}-${orbitMovies.length >= 5 ? "unique" : offset}`}
                  movie={movie}
                  position={offset}
                  active={offset === 0}
                  onSelect={() => {
                    const index = orbitMovies.findIndex((item) => item.id === movie.id);
                    if (index >= 0) void selectMovie(index);
                  }}
                  onOpen={() => openDetails(movie.id)}
                />
              ))}
              {!selectedMovie && (
                <div className="home-orbit-empty" role="status">
                  {(selectedGenre !== null ? genreDiscovery.loading : popular.loading || preferenceMovies.loading) ? (
                    "Loading catalogue artwork…"
                  ) : (
                    <>
                      <p>{selectedGenre !== null ? genreDiscovery.error || "No titles were returned for this genre." : preferenceMovies.error || popular.error || "Movie artwork appears when the catalogue is available."}</p>
                      {(selectedGenre !== null ? genreDiscovery.error : preferenceMovies.error || popular.error) && (
                        <button type="button" className="home-text-link" onClick={() => {
                          if (selectedGenre !== null) genreDiscovery.retry();
                          else {
                            popular.retry();
                            preferenceMovies.retry();
                          }
                        }}>Retry catalogue ↻</button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="home-orbit-controls">
              <button type="button" className="home-icon-button" aria-label="Previous movie" disabled={movieCount < 2} onClick={() => moveMovie(-1)}>‹</button>
              <div>
                <strong>{selectedMovie?.title ?? "Catalogue"}</strong>
                <span>{selectedMovie ? [selectedMovie.year, selectedGenreName].filter(Boolean).join(" · ") : "TMDB catalogue"}</span>
              </div>
              <button type="button" className="home-icon-button" aria-label="Next movie" disabled={movieCount < 2} onClick={() => moveMovie(1)}>›</button>
            </div>
          </div>
        </section>

        <section className="home-section home-progress" aria-labelledby="home-progress-title">
          <header className="home-section-heading">
            <div>
              <h2 id="home-progress-title">Pick up where you left off.</h2>
            </div>
            <button type="button" className="home-text-link" onClick={() => openUtility("notifications")}>Activity ↗</button>
          </header>
          <div className="home-status-grid">
            <StatusCard
              icon="arena"
              title="Cinema Arena"
              status="Room activity unavailable"
              heading="Your shared decisions"
              copy="Rooms, invitations and voting appear when Cinema Arena is connected."
              action="Open Cinema Arena"
              to={appPath(preview, "arena")}
            />
            <StatusCard
              icon="planner"
              title="Next movie night"
              status="Planner service unavailable"
              heading="Make a plan together"
              copy="Movie-night events appear when Planner is connected."
              action="Open Planner"
              to={appPath(preview, "planner")}
            />
            <StatusCard
              icon="social"
              title="Social"
              status="Friend activity unavailable"
              heading="Your cinema circle"
              copy="Friend invitations and activity need the Social service."
              action="Open Social"
              to={appPath(preview, "social")}
            />
          </div>
        </section>
        <CinemaDnaTimeline
          genres={preferenceGenres}
          loading={genres.loading}
          error={genres.error}
          selectedGenre={selectedGenre}
          onSelect={(genreId) => void selectGenre(genreId)}
          onPreferences={() => openUtility("profile")}
          onRetry={genres.retry}
        />

        <section className="home-section home-journey-section" aria-label="Cinema journey and library">
          <article className="home-panel home-journey-panel">
            <div className="home-section-card-heading">
              <div>
                <p className="home-kicker">Your cinema journey</p>
                <h3>Recent activity</h3>
              </div>
              <Link to={appPath(preview, "discover")} className="home-text-link">Explore movies ↗</Link>
            </div>
            <div className="home-timeline" aria-live="polite">
              <div className="home-empty-history">
                <span aria-hidden="true">◷</span>
                <strong>No activity yet.</strong>
                <p>Your decisions and memories will appear here.</p>
              </div>
            </div>
          </article>
          <article className="home-panel home-library-panel">
            <div className="home-section-card-heading">
              <div>
                <p className="home-kicker">Your library</p>
                <h3>Stories to keep.</h3>
              </div>
              <Link to={appPath(preview, "library")} className="home-text-link">Open ↗</Link>
            </div>
            <div className="home-filter-row home-library-filters" role="group" aria-label="Library collections">
              {collectionOptions.map((option) => (
                <button
                  type="button"
                  className="home-capsule home-capsule-small"
                  key={option.id}
                  aria-pressed={collectionFilter === option.id}
                  onClick={() => setCollectionFilter(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="home-library-empty" aria-live="polite">
              <span aria-hidden="true">▤</span>
              <strong>No saved titles yet.</strong>
              <p>Your saved movies will appear here.</p>
            </div>
            <p className="home-library-note">{collectionOptions.find((option) => option.id === collectionFilter)?.label}</p>
          </article>
        </section>


        <section className="home-section home-movie-shelf" aria-labelledby="home-catalogue-title">
          <header className="home-section-heading">
            <div>
              <p className="home-kicker">TMDB catalogue</p>
              <h2 id="home-catalogue-title">Stories for {selectedCompany.toLowerCase()}.</h2>
              <p>Movies from the TMDB catalogue.</p>
            </div>
            <Link className="home-text-link" to={appPath(preview, "discover")}>Explore catalogue ↗</Link>
          </header>
          {(selectedGenre !== null && genreDiscovery.loading) || (selectedGenre === null && (popular.loading || preferenceMovies.loading)) ? (
            <div className="home-catalogue-grid" role="status" aria-label="Loading catalogue artwork">
              {Array.from({ length: 5 }, (_, index) => <div className="home-catalogue-skeleton" key={index} />)}
            </div>
          ) : selectedCatalogue.length ? (
            <div className="home-catalogue-grid">
              {selectedCatalogue.slice(0, 5).map((movie) => (
                <CatalogueCard key={movie.id} movie={movie} onOpen={openDetails} />
              ))}
            </div>
          ) : (
            <div className="home-inline-state" role="status">
              <span>{selectedGenre !== null ? genreDiscovery.error || "No movies were returned for this genre. Try another saved genre." : preferenceMovies.error || popular.error || "No catalogue titles are available right now."}</span>
              {selectedGenre !== null
                ? <button type="button" className="home-text-link" onClick={genreDiscovery.retry}>Retry genre ↻</button>
                : <button type="button" className="home-text-link" onClick={popular.retry}>Retry catalogue ↻</button>}
            </div>
          )}
          {preferenceError && <p className="home-support-note">Preference discovery is unavailable; popular catalogue titles remain a general selection.</p>}
        </section>

        <footer className="home-footer">
          <span>SHIORI 栞 · Your cinema. Your people.</span>
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">Movie data and images by TMDB ↗</a>
          <button type="button" className="home-motion-button" onClick={() => setBackgroundPaused(!backgroundPaused)}>
            {backgroundPaused ? "Resume background motion" : "Pause background motion"}
          </button>
        </footer>
      </div>
      <HomeQuickActions
        preview={preview}
        onAskAi={() => setChatOpen(true)}
        onStartMovieNight={() => setContextOpen(true)}
      />
      <ViewingContextDialog
        open={contextOpen}
        selected={intent}
        onSelect={setIntent}
        onClose={() => setContextOpen(false)}
      />
      <ChatDialog open={chatOpen} preview={preview} onClose={() => setChatOpen(false)} movies={catalogueMovies} genres={genres.data} preferences={preferences} />
    </div>
  );
}

function StatusCard({
  icon,
  title,
  status,
  heading,
  copy,
  action,
  to,
}: {
  icon: "arena" | "planner" | "social";
  title: string;
  status: string;
  heading: string;
  copy: string;
  action: string;
  to: string;
}) {
  return (
    <article className="home-panel home-status-card">
      <div className="home-status-top">
        <span className="home-status-icon"><AppIcon name={icon} /></span>
        <span>{title}</span>
        <small>{status}</small>
      </div>
      <h3>{heading}</h3>
      <p>{copy}</p>
      <Link to={to} className="home-text-link">{action} ↗</Link>
    </article>
  );
}
