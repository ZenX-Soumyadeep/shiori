import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { publicAuthError } from "../auth.service";
import { sentinel, type AdminCategory, type AdminInvitation } from "./sentinel.service";
import "../../../styles/auth.css";

/** Minimal real-session verification boundary, not an administrative product dashboard. */
export default function ControlRoom() {
  const navigate=useNavigate();
  const [room,setRoom]=useState<Awaited<ReturnType<typeof sentinel.controlRoom>>|null>(null);
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [password,setPassword]=useState(""),[code,setCode]=useState("");
  const [name,setName]=useState(""),[category,setCategory]=useState<AdminCategory>("MODERATOR");
  const [invitation,setInvitation]=useState<AdminInvitation|null>(null);
  const [recoveryCodes,setRecoveryCodes]=useState<string[]>([]);
  const [retry,setRetry]=useState(0);
  const action=useRef<AbortController|null>(null);
  const identity=useRef<string|null>(null);
  useEffect(()=>{
    let disposed=false,controller:AbortController|null=null,timer=0;
    const clearIdentity=()=>{
      identity.current=null;action.current?.abort();action.current=null;
      setBusy(false);setPassword("");setCode("");setInvitation(null);setRecoveryCodes([]);setName("");setNotice("");
    };
    const load=async()=>{
      controller?.abort();controller=new AbortController();const current=controller;
      try {
        const value=await sentinel.controlRoom(current.signal);
        if(disposed||current.signal.aborted)return;
        if(Date.parse(value.session.expiresAt)<=Date.now()){clearIdentity();setRoom(null);navigate("/admin/login",{replace:true});return;}
        const nextIdentity=`${value.session.accountId}:${value.session.expiresAt}`;
        if(identity.current!==nextIdentity)clearIdentity();
        identity.current=nextIdentity;
        setRoom(value);setError("");
        window.clearTimeout(timer);timer=window.setTimeout(()=>{if(!document.hidden)void load();},Math.min(15000,Math.max(1,Date.parse(value.session.expiresAt)-Date.now())));
      }catch(e){if(disposed||current.signal.aborted)return;clearIdentity();setRoom(null);setError(publicAuthError(e));}
    };
    const visible=()=>{if(!document.hidden)void load();};
    void load();window.addEventListener("focus",visible);document.addEventListener("visibilitychange",visible);
    return()=>{disposed=true;controller?.abort();action.current?.abort();window.clearTimeout(timer);window.removeEventListener("focus",visible);document.removeEventListener("visibilitychange",visible);};
  },[navigate,retry]);
  async function run(task:(signal:AbortSignal)=>Promise<void>) {
    if(action.current)return;const controller=new AbortController();action.current=controller;setBusy(true);setError("");setNotice("");
    try{await task(controller.signal);}catch(e){if(!controller.signal.aborted)setError(publicAuthError(e));}
    finally{if(action.current===controller){action.current=null;if(!controller.signal.aborted)setBusy(false);}}
  }
  return <main className="sentinel-control-room" style={{"--prism-accent":room?.session.category==="MODERATOR"?"var(--cyan)":"var(--amber)"} as React.CSSProperties}>
    <header><Link to="/">SHIORI 栞</Link><p className="prism-eyebrow">SENTINEL · restricted access</p><h1>Control Room</h1></header>
    {!room?<section aria-live="polite"><p>{error||"Verifying the administrative server session…"}</p>{error&&<button className="prism-secondary" onClick={()=>setRetry(value=>value+1)}>Recheck server session</button>}<Link to="/admin/login">Return to administrative sign in</Link></section>:<>
      <section className="sentinel-identity"><h2>{room.session.displayName}</h2><p>{room.session.category==="SUPER_ADMIN"?"Super Admin":"Moderator"}</p><p><code>{room.session.administratorId}</code></p><p>Authenticated with server-verified MFA.</p><p className="prism-help">Absolute session expiry: {new Date(room.session.expiresAt).toLocaleString()}. Idle limits also apply.</p>
        <button className="prism-secondary" disabled={busy} onClick={()=>void run(async signal=>{await sentinel.logout(signal);signal.throwIfAborted();setRoom(null);navigate("/admin/login",{replace:true});})}>Sign out</button>
      </section>
      <section><h2>Authorized capabilities</h2><ul>{room.capabilities.map(capability=><li key={capability}>{capability.replaceAll("_"," ").toLowerCase()}</li>)}</ul><p className="prism-help">Business modules are boundaries only. No analytics or moderation activity is fabricated.</p></section>
      <details><summary>Reverify for sensitive operations</summary><form className="prism-form" onSubmit={e=>{e.preventDefault();void run(async signal=>{await sentinel.reauthenticate(password,code,signal);signal.throwIfAborted();setPassword("");setCode("");setNotice("Identity reverified by the server.");});}}><label className="prism-field">Password<input className="sentinel-input" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.currentTarget.value)} required/></label><label className="prism-field">Fresh authenticator code<input className="sentinel-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.currentTarget.value.replace(/[^0-9]/g,"").slice(0,6))} required/></label><button className="prism-submit" disabled={busy}>Reverify</button></form></details>
      <details><summary>Replace recovery codes</summary><p className="prism-help">Requires recent MFA. Generating a new set invalidates every previous recovery code. Save the returned set privately; it is shown once.</p><button className="prism-secondary" disabled={busy} onClick={()=>void run(async signal=>{const next=await sentinel.recoveryCodes(signal);signal.throwIfAborted();setRecoveryCodes(next);})}>Generate replacement codes</button>{recoveryCodes.length>0&&<><pre className="sentinel-recovery-codes" tabIndex={0} aria-label="New one-time recovery codes">{recoveryCodes.join("\n")}</pre><button className="prism-text-button" onClick={()=>setRecoveryCodes([])}>Dismiss codes</button></>}</details>
      {room.session.category==="SUPER_ADMIN"&&<details><summary>Provision an administrator</summary><p className="prism-help">Requires password and MFA verified within five minutes. The invitation is returned once; no email is sent.</p><form className="prism-form" onSubmit={e=>{e.preventDefault();void run(async signal=>{const next=await sentinel.provision(category,name,signal);signal.throwIfAborted();setInvitation(next);setName("");});}}><label className="prism-field">Display name<input className="sentinel-input" maxLength={100} value={name} onChange={e=>setName(e.currentTarget.value)} required/></label><label className="prism-field">Administrative category<select className="sentinel-input" value={category} onChange={e=>setCategory(e.currentTarget.value as AdminCategory)}><option value="MODERATOR">Moderator</option><option value="SUPER_ADMIN">Super Admin</option></select></label><button className="prism-submit" disabled={busy}>Create private enrollment invitation</button></form>
        {invitation&&<div className="prism-notice" role="status"><p>Administrator ID: <code>{invitation.administratorId}</code></p><p>Expires: {new Date(invitation.expiresAt).toLocaleString()}</p><label className="prism-field">One-time invitation token<input className="sentinel-input" readOnly value={invitation.invitationToken}/></label><p>Deliver directly through an approved private channel. Enrollment address: /admin/enroll. Do not add the token to a URL.</p><button className="prism-text-button" onClick={()=>setInvitation(null)}>Dismiss token</button></div>}
      </details>}
    </>}
    {error&&room&&<p className="prism-notice" data-error="true" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  </main>;
}
