import { AuthProblem } from "../auth.service";

export type AdminCategory = "SUPER_ADMIN" | "MODERATOR";
export interface AdminSession {
  status: "AUTHENTICATED";
  accountId: string;
  administratorId: string;
  displayName: string;
  category: AdminCategory;
  authenticatedAt: string;
  mfaAt: string;
  expiresAt: string;
}
export interface AdminChallenge { status: "MFA_REQUIRED"; challengeId: string; expiresAt: string }
export interface AdminEnrollment extends Omit<AdminChallenge, "status"> { status: "ENROLLMENT_REQUIRED"; manualSecret: string; modules: boolean[][] }
export interface AdminInvitation { accountId: string; administratorId: string; invitationToken: string; expiresAt: string }
export class SentinelProblem extends AuthProblem {
  constructor(public readonly code: string) {
    super(({ INVALID_CODE: "That authenticator code was not accepted. Use a fresh code.", INVALID_CHALLENGE: "This verification request expired or was cancelled. Start again.", RATE_LIMITED: "Too many attempts. Wait five minutes before trying again.", REAUTH_REQUIRED: "Verify your password and a fresh authenticator code again.", PASSWORD_POLICY: "Use at least 15 characters and no more than 72 UTF-8 bytes.", ACCESS_DENIED: "This operation is not available to your administrative identity.", FINAL_SUPER_ADMIN: "The final active Super Admin cannot be suspended or revoked.", INVALID_CREDENTIALS: "The supplied credentials could not be verified." } as Record<string,string>)[code] ?? "Administrative access is unavailable. Please try again later.");
  }
}
const object = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new SentinelProblem("UNAVAILABLE");
  return value as Record<string, unknown>;
};
const string = (value: unknown): value is string => typeof value === "string" && value.length > 0;
const time = (value: unknown): value is string => string(value) && Number.isFinite(Date.parse(value));
export function adminSession(value: unknown): AdminSession {
  const v = object(value);
  if (v.status !== "AUTHENTICATED" || !string(v.accountId) || !string(v.administratorId) || !string(v.displayName) || !["SUPER_ADMIN","MODERATOR"].includes(String(v.category)) || !time(v.authenticatedAt) || !time(v.mfaAt) || !time(v.expiresAt)) throw new SentinelProblem("UNAVAILABLE");
  return v as unknown as AdminSession;
}
export function administratorIdValid(value: string): boolean {
  const suffix = value.slice(3);
  return /^(SA@|MD@)[A-Za-z0-9@#$%&*!_\-]{9,13}$/.test(value) && /[A-Z]/.test(suffix) && /[a-z]/.test(suffix) && /[0-9]/.test(suffix) && /[@#$%&*!_\-]/.test(suffix);
}
const challenge = (value: unknown): AdminChallenge => {
  const v=object(value);
  if(v.status!=="MFA_REQUIRED" || !string(v.challengeId) || !time(v.expiresAt)) throw new SentinelProblem("UNAVAILABLE");
  return v as unknown as AdminChallenge;
};
const enrollment = (value: unknown): AdminEnrollment => {
  const v=object(value), modules=v.modules;
  if(v.status!=="ENROLLMENT_REQUIRED" || !string(v.challengeId) || !time(v.expiresAt) || !string(v.manualSecret) || !Array.isArray(modules) || modules.length<21 || modules.length>185 || !modules.every(row=>Array.isArray(row)&&row.length===modules.length&&row.every(cell=>typeof cell==="boolean"))) throw new SentinelProblem("UNAVAILABLE");
  return v as unknown as AdminEnrollment;
};
const invitation = (value: unknown): AdminInvitation => {
  const v=object(value);
  if(!string(v.accountId)||!string(v.administratorId)||!string(v.invitationToken)||!time(v.expiresAt)) throw new SentinelProblem("UNAVAILABLE");
  return v as unknown as AdminInvitation;
};
function codes(value: unknown): string[] {
  const v=object(value);
  if(!Array.isArray(v.recoveryCodes)||v.recoveryCodes.length!==10||!v.recoveryCodes.every(c=>typeof c==="string"&&/^[A-Za-z0-9_-]{43}$/.test(c))) throw new SentinelProblem("UNAVAILABLE");
  return v.recoveryCodes;
}

/** Dedicated real HTTP adapter. No member-adapter replacement, fixture session or browser persistence. */
export function createSentinelAdapter(fetcher: typeof fetch = (...args) => fetch(...args)) {
  async function request(path: string, signal: AbortSignal, body?: unknown): Promise<unknown> {
    signal=AbortSignal.any([signal,AbortSignal.timeout(15000)]);
    const headers: Record<string,string>={ Accept: "application/json" };
    if(body!==undefined) {
      const csrf = await fetcher("/api/admin/auth/csrf",{credentials:"same-origin",cache:"no-store",signal});
      if(!csrf.ok) throw new SentinelProblem("UNAVAILABLE");
      const token=object(await csrf.json());
      if(token.headerName!=="X-SENTINEL-CSRF" || !string(token.token)) throw new SentinelProblem("UNAVAILABLE");
      headers["X-SENTINEL-CSRF"]=token.token; headers["Content-Type"]="application/json";
    }
    signal.throwIfAborted();
    const response=await fetcher(`/api/admin${path}`,{method:body===undefined?"GET":"POST",credentials:"same-origin",cache:"no-store",headers,signal,...(body===undefined?{}:{body:JSON.stringify(body)})});
    signal.throwIfAborted();
    if(!response.ok) {
      if(response.status===401 && path==="/auth/session") return null;
      let code="UNAVAILABLE";
      try {const v=object(await response.json()); if(typeof v.status==="string") code=v.status;} catch { /* Public generic error only. */ }
      throw new SentinelProblem(code);
    }
    if(response.status===204) return null;
    const result: unknown=await response.json(); signal.throwIfAborted(); return result;
  }
  return {
    async login(administratorId:string,password:string,category:AdminCategory,signal:AbortSignal) {return challenge(await request("/auth/login",signal,{administratorId,password,category}));},
    async verify(challengeId:string,code:string,signal:AbortSignal) {return adminSession(await request("/auth/mfa/verify",signal,{challengeId,code}));},
    async cancel(challengeId:string,signal:AbortSignal) {await request("/auth/mfa/cancel",signal,{challengeId});},
    async session(signal:AbortSignal) {const result=await request("/auth/session",signal);return result===null?null:adminSession(result);},
    async controlRoom(signal:AbortSignal) {
      const value=object(await request("/control-room",signal));const session=adminSession(value.session);
      if(!Array.isArray(value.capabilities)||!value.capabilities.every(v=>typeof v==="string"))throw new SentinelProblem("UNAVAILABLE");
      return {session,capabilities:value.capabilities as string[]};
    },
    async logout(signal:AbortSignal) {await request("/auth/logout",signal,{});if(await this.session(signal))throw new SentinelProblem("UNAVAILABLE");},
    async startEnrollment(invitationToken:string,password:string,signal:AbortSignal) {return enrollment(await request("/auth/enrollment/start",signal,{invitationToken,password}));},
    async finishEnrollment(challengeId:string,code:string,signal:AbortSignal) {return codes(await request("/auth/enrollment/verify",signal,{challengeId,code}));},
    async recover(administratorId:string,password:string,recoveryCode:string,signal:AbortSignal) {return invitation(await request("/auth/recovery",signal,{administratorId,password,recoveryCode}));},
    async reauthenticate(password:string,code:string,signal:AbortSignal) {await request("/auth/reauthenticate",signal,{password,code});},
    async provision(category:AdminCategory,displayName:string,signal:AbortSignal) {return invitation(await request("/identities",signal,{category,displayName}));},
    async recoveryCodes(signal:AbortSignal) {return codes(await request("/auth/recovery-codes",signal,{}));},
  };
}
export const sentinel = createSentinelAdapter();
export type SentinelAdapter = ReturnType<typeof createSentinelAdapter>;
