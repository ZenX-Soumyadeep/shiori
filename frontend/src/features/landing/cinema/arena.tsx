import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { FALLBACK_ARTWORK, type LandingArtwork } from "./artwork";
import { selectDemoPair, type DemoPair } from "./arena.model";

type Vote = "YES" | "MAYBE" | "NO";
const VOTES: Vote[] = ["YES", "MAYBE", "NO"];

export default function Arena({ pair, onVoteStart, onReset }: {
  pair: DemoPair | null;
  onVoteStart: () => void;
  onReset: () => void;
}) {
  const candidates = pair ?? selectDemoPair(FALLBACK_ARTWORK)!;
  const [votes, setVotes] = useState<[Vote | null, Vote | null]>([null, null]);
  const [locked, setLocked] = useState(false);
  const [finalVote, setFinalVote] = useState<number | null>(null);
  const [finalLocked, setFinalLocked] = useState(false);
  const [status, setStatus] = useState("Choose YES, MAYBE or NO for both example candidates.");
  const [finalStatus, setFinalStatus] = useState("Select one title in this sample head-to-head round.");
  const finalPanel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!locked) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    finalPanel.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
  }, [locked]);

  function vote(index: 0 | 1, value: Vote) {
    if (locked) return;
    onVoteStart();
    const next: [Vote | null, Vote | null] = [...votes];
    next[index] = value;
    setVotes(next);
    setStatus(`${next.filter(Boolean).length} of 2 choices selected.`);
  }
  function lock() {
    if (!votes[0] || !votes[1]) return;
    setLocked(true);
    setStatus("Demo ballot locked. Decision Conclusion: in this example, the group has shortlisted both titles.");
  }
  function reset() {
    setVotes([null, null]);
    setLocked(false);
    setFinalVote(null);
    setFinalLocked(false);
    setStatus("Choose YES, MAYBE or NO for both example candidates.");
    setFinalStatus("Select one title in this sample head-to-head round.");
    onReset();
  }
  function lockFinal() {
    if (finalVote === null || finalLocked) return;
    setFinalLocked(true);
    setFinalStatus(`Your private demo vote: ${candidates[finalVote]?.title ?? ""}. A real collective winner requires the group’s ballots.`);
  }

  return (
    <section id="arena" className="section arena" aria-labelledby="arena-title">
      <div className="reveal">
        <span className="kicker">Cinema Arena</span>
        <h2 id="arena-title">Everyone gets<br /><em>a say.</em></h2>
        <p>Human nominations and AI Fusion feed the shortlist. Vote privately, lock your ballot and see how an example Final Cut works.</p>
        <Link className="primary" to="/register">Start your movie night ↗</Link>
      </div>
      <div className="ballot reveal">
        <div className="candidates">
          {candidates.map((candidate: LandingArtwork, index) => <div className="candidate" key={`${candidate.key}:${index}`}>
            <img src={candidate.posterUrl || candidate.backdropUrl} alt={candidate.isFallback ? "Illustrative film artwork" : `${candidate.title} poster`} />
            <div className="candidate-title"><small>{index === 0 ? "AI Fusion" : "Human nomination"}</small><strong>{candidate.title}</strong></div>
            <div className="votes" role="group" aria-label={`Example vote for ${candidate.title}`}>
              {VOTES.map((value) => <button key={value} type="button" disabled={locked} aria-pressed={votes[index] === value} onClick={() => vote(index as 0 | 1, value)}>{value}</button>)}
            </div>
          </div>)}
        </div>
        <p className="status" role="status" aria-live="polite">{status}</p>
        <button type="button" className="primary" disabled={locked || !votes[0] || !votes[1]} onClick={lock}>Vote Lock</button>
        <button type="button" className="outline" onClick={reset}>Reset demo</button>
        {locked && <div ref={finalPanel} className="final-cut-demo">
          <h3>Final Cut</h3>
          <p>One head-to-head vote. This example assumes both titles qualify after Decision Conclusion.</p>
          <div className="final-options" role="group" aria-label="Example Final Cut choice">
            {candidates.map((candidate, index) => <button key={candidate.key} className="final-option" type="button" disabled={finalLocked} aria-pressed={finalVote === index} onClick={() => setFinalVote(index)}><span>{index === 0 ? "AI Fusion" : "Human nomination"}</span><strong>{candidate.title}</strong></button>)}
          </div>
          <button type="button" className="primary" disabled={finalVote === null || finalLocked} onClick={lockFinal}>Lock final choice</button>
          <p className="status" role="status" aria-live="polite">{finalStatus}</p>
        </div>}
      </div>
    </section>
  );
}
