import type { CountryCode } from "libphonenumber-js";

export type AuthFormMode = "signin" | "signup" | "forgot" | "reset" | "admin";

export type AuthView = AuthFormMode | "qr";

export type AuthIdentifier =
  | { kind: "email"; value: string }
  | { kind: "phone"; value: string };

export interface AuthDraft {
  fullName: string;
  email: string;
  identifier: string;
  phone: string;
  country: CountryCode;
}

export interface PasswordPolicy {
  minLength: number;
  maxLength: number;
}

export type ServerSession =
  | {
      kind: "member";
      userId: string;
      onboardingComplete: boolean;
    }
  | {
      kind: "admin";
      userId: string;
    };

export type AdminSignInResult =
  | { next: "session" }
  | { next: "mfa"; challengeId: string };

export type QrStatus = "waiting" | "scanned" | "confirmed" | "expired";

export interface QrChallenge {
  id: string;
  /** Absolute expiry time, normalized by the adapter to milliseconds. */
  expiresAt: number;
  /** Prefer modules; the renderer adds a four-module quiet zone. */
  modules?: boolean[][];
  /** Alternatively, a same-origin URL or PNG/WebP data URL. */
  imageSrc?: string;
}

export interface QrUpdate {
  challengeId: string;
  status: QrStatus;
}

export interface AuthAdapter {
  /**
   * Must query the backend's current session.
   * Never synthesize this from localStorage or submitted credentials.
   */
  getServerSession(signal: AbortSignal): Promise<ServerSession | null>;

  memberSignIn(
    input: {
      identifier: AuthIdentifier;
      password: string;
    },
    signal: AbortSignal,
  ): Promise<void>;

  register(
    input: {
      fullName: string;
      email: string;
      phoneE164: string;
      password: string;
      acceptedTerms: true;
    },
    signal: AbortSignal,
  ): Promise<void>;

  requestPasswordReset(
    input: { email: string },
    signal: AbortSignal,
  ): Promise<void>;

  /**
   * Pure extraction of the approved backend's reset-link context.
   * Query parameter names are deliberately not assumed here.
   */
  readResetContext(url: URL): string | null;

  resetPassword(
    input: {
      context: string;
      newPassword: string;
    },
    signal: AbortSignal,
  ): Promise<void>;

  /**
   * Backend-controlled Google OAuth.
   * The adapter owns initiation and returns to /login after completion.
   */
  beginGoogle(signal: AbortSignal): Promise<void>;

  adminSignIn(
    input: { email: string; password: string },
    signal: AbortSignal,
  ): Promise<AdminSignInResult>;

  /**
   * Optional front door for your approved MFA experience.
   * It must complete real backend/provider verification.
   */
  continueAdminMfa?(challengeId: string, signal: AbortSignal): Promise<void>;

  qr: {
    /**
     * The server must rotate/revoke previous challenges for this browser.
     */
    create(signal: AbortSignal): Promise<QrChallenge>;
    read(challengeId: string, signal: AbortSignal): Promise<QrUpdate>;
  };

  /** Existing, approved authenticated destinations supplied at integration. */
  destinations: {
    memberOnboarding: string;
    memberDashboard: string;
    adminDashboard: string;
  };

  termsUrl: string;
  passwordPolicy?: PasswordPolicy;
}
