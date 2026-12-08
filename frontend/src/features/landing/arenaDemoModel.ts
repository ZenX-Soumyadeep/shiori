import { CURATED_HERO_ARTWORK } from "./heroArtwork";

export const DEMO_MOVIES = CURATED_HERO_ARTWORK;
export const DEMO_MEMBER_COUNT = 4;
export const DEMO_PEER_BAN_APPROVALS = 2;
export const DEMO_BAN_THRESHOLD = Math.floor(DEMO_MEMBER_COUNT / 2) + 1;

export type DemoVote = "YES" | "MAYBE" | "NO";
export type DemoPhase = "nominating" | "voting" | "review" | "locked";

export interface DemoBallotEntry {
  vote: DemoVote | null;
  priority: boolean;
  reason: string;
}

export interface DemoNomination {
  movieId: string;
  source: "member" | "fusion";
}

export interface DemoBanRequest {
  movieId: string;
  status: "pending" | "approved" | "rejected";
}

export interface ArenaDemoState {
  phase: DemoPhase;
  deck: DemoNomination[];
  bannedIds: string[];
  ban: DemoBanRequest | null;
  ballots: Record<string, DemoBallotEntry>;
  notice: string;
}

export type ArenaDemoAction =
  | { type: "nominate"; movieId: string }
  | { type: "fusion" }
  | { type: "request-ban"; movieId: string }
  | { type: "resolve-ban"; approve: boolean }
  | { type: "freeze" }
  | { type: "set-vote"; movieId: string; vote: DemoVote }
  | { type: "toggle-priority"; movieId: string }
  | { type: "set-reason"; movieId: string; reason: string }
  | { type: "review" }
  | { type: "edit" }
  | { type: "lock" }
  | { type: "reset" };

export function movieTitle(movieId: string): string {
  return (
    DEMO_MOVIES.find((movie) => movie.id === movieId)?.title ?? "Sample movie"
  );
}

export function readBallotEntry(
  state: ArenaDemoState,
  movieId: string,
): DemoBallotEntry {
  return (
    state.ballots[movieId] ?? {
      vote: null,
      priority: false,
      reason: "",
    }
  );
}

export function priorityCount(state: ArenaDemoState): number {
  return Object.values(state.ballots).filter((entry) => entry.priority).length;
}

export function answeredCount(state: ArenaDemoState): number {
  return state.deck.filter(
    ({ movieId }) => readBallotEntry(state, movieId).vote !== null,
  ).length;
}

export function hasCompleteDemoBallot(state: ArenaDemoState): boolean {
  return state.deck.length > 0 && answeredCount(state) === state.deck.length;
}

export function createArenaDemoState(): ArenaDemoState {
  return {
    phase: "nominating",
    deck: DEMO_MOVIES.slice(0, 2).map(
      (movie): DemoNomination => ({
        movieId: movie.id,
        source: "member",
      }),
    ),
    bannedIds: [],
    ban: null,
    ballots: {},
    notice: "A local preview with four simulated members.",
  };
}

function canEditEntry(state: ArenaDemoState, movieId: string): boolean {
  return (
    state.phase === "voting" &&
    state.deck.some((item) => item.movieId === movieId)
  );
}

function writeEntry(
  state: ArenaDemoState,
  movieId: string,
  entry: DemoBallotEntry,
): ArenaDemoState {
  return {
    ...state,
    ballots: {
      ...state.ballots,
      [movieId]: entry,
    },
    notice: "",
  };
}

export function arenaDemoReducer(
  state: ArenaDemoState,
  action: ArenaDemoAction,
): ArenaDemoState {
  switch (action.type) {
    case "reset":
      return createArenaDemoState();

    case "nominate": {
      const validMovie = DEMO_MOVIES.some(
        (movie) => movie.id === action.movieId,
      );

      if (
        state.phase !== "nominating" ||
        !validMovie ||
        state.bannedIds.includes(action.movieId) ||
        state.deck.some((item) => item.movieId === action.movieId)
      ) {
        return state;
      }

      return {
        ...state,
        deck: [...state.deck, { movieId: action.movieId, source: "member" }],
        notice: `${movieTitle(action.movieId)} was nominated.`,
      };
    }

    case "fusion": {
      if (state.phase !== "nominating") return state;

      const additions = DEMO_MOVIES.filter(
        (movie) =>
          !state.bannedIds.includes(movie.id) &&
          !state.deck.some((item) => item.movieId === movie.id),
      ).map(
        (movie): DemoNomination => ({
          movieId: movie.id,
          source: "fusion",
        }),
      );

      return {
        ...state,
        deck: [...state.deck, ...additions],
        notice: additions.length
          ? "Sample AI Fusion suggestions added. No AI request was made."
          : "All available sample movies are already nominated or banned.",
      };
    }

    case "request-ban": {
      if (
        state.phase !== "nominating" ||
        state.ban?.status === "pending" ||
        !state.deck.some((item) => item.movieId === action.movieId)
      ) {
        return state;
      }

      return {
        ...state,
        ban: {
          movieId: action.movieId,
          status: "pending",
        },
        notice: "A sample ban request is waiting for your response.",
      };
    }

    case "resolve-ban": {
      if (state.phase !== "nominating" || state.ban?.status !== "pending") {
        return state;
      }

      const approvals = DEMO_PEER_BAN_APPROVALS + (action.approve ? 1 : 0);

      const approved = approvals >= DEMO_BAN_THRESHOLD;
      const movieId = state.ban.movieId;

      return {
        ...state,
        ban: {
          movieId,
          status: approved ? "approved" : "rejected",
        },
        deck: approved
          ? state.deck.filter((item) => item.movieId !== movieId)
          : state.deck,
        bannedIds: approved ? [...state.bannedIds, movieId] : state.bannedIds,
        notice: approved
          ? `${approvals} of ${DEMO_MEMBER_COUNT} approved. ${movieTitle(movieId)} was removed from this sample deck.`
          : `${approvals} of ${DEMO_MEMBER_COUNT} approved. A strict majority was not reached; the movie stays.`,
      };
    }

    case "freeze": {
      if (
        state.phase !== "nominating" ||
        state.deck.length === 0 ||
        state.ban?.status === "pending"
      ) {
        return state;
      }

      const ballots: Record<string, DemoBallotEntry> = {};

      for (const { movieId } of state.deck) {
        ballots[movieId] = {
          vote: null,
          priority: false,
          reason: "",
        };
      }

      return {
        ...state,
        phase: "voting",
        ballots,
        notice: "The sample deck is frozen. Your practice ballot is private.",
      };
    }

    case "set-vote": {
      if (!canEditEntry(state, action.movieId)) return state;

      const entry = readBallotEntry(state, action.movieId);

      return writeEntry(state, action.movieId, {
        ...entry,
        vote: action.vote,
        priority: action.vote === "YES" && entry.priority,
      });
    }

    case "toggle-priority": {
      if (!canEditEntry(state, action.movieId)) return state;

      const entry = readBallotEntry(state, action.movieId);

      if (entry.vote !== "YES") {
        return {
          ...state,
          notice: "Priority Picks are available only for YES votes.",
        };
      }

      if (!entry.priority && priorityCount(state) >= 2) {
        return {
          ...state,
          notice: "You can use up to two Priority Picks across the deck.",
        };
      }

      return writeEntry(state, action.movieId, {
        ...entry,
        priority: !entry.priority,
      });
    }

    case "set-reason": {
      if (!canEditEntry(state, action.movieId)) return state;

      return writeEntry(state, action.movieId, {
        ...readBallotEntry(state, action.movieId),
        reason: action.reason,
      });
    }

    case "review":
      if (state.phase !== "voting" || !hasCompleteDemoBallot(state)) {
        return state;
      }

      return {
        ...state,
        phase: "review",
        notice: "Review your practice ballot before confirming Vote Lock.",
      };

    case "edit":
      return state.phase === "review"
        ? {
            ...state,
            phase: "voting",
            notice: "Your ballot is editable again.",
          }
        : state;

    case "lock": {
      const validPriorities =
        priorityCount(state) <= 2 &&
        Object.values(state.ballots).every(
          (entry) => !entry.priority || entry.vote === "YES",
        );

      if (
        state.phase !== "review" ||
        !hasCompleteDemoBallot(state) ||
        !validPriorities
      ) {
        return state;
      }

      return {
        ...state,
        phase: "locked",
        notice:
          "Simulated acknowledgement received. Your demo ballot is locked.",
      };
    }
  }
}
