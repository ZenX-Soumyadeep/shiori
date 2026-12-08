# Product

Status recorded 2026-12-08. This document owns product intent and business rules; implementation/evidence lives in [ARCHITECTURE](ARCHITECTURE.md) and [ACCEPTANCE](ACCEPTANCE.md).

## Approved identity and purpose

**SHIORI 栞 — Your Cinema. Your People.** A collaborative movie discovery, recommendation, decision-making, planning and tracking web application. Individual taste and shared decisions both matter.

Target core navigation: **Home | Discover | Cinema Arena | Social | Planner | Library**. AURA implements the shell/Home; the other five destinations are boundaries, not complete modules. Current route/access scope is recorded in [ARCHITECTURE](ARCHITECTURE.md).

The existing [academic scope baseline](PROJECT_SCOPE.md) contributes personal preference profiles, viewing history, groups, regional streaming availability and simulated membership/payments. Its named capabilities include Cinema Fingerprint, Taste Fusion, fairness-aware recommendations, Consensus Repair and Group Mem. These names describe intended capabilities, not deployed services. AI Fusion is the approved Arena recommendation entry point; exact algorithms remain unspecified.

## Cinema Arena: approved production behavior

1. Members nominate movies manually. AI Fusion supplies collective-preference recommendations; an adaptive shortlist forms the candidate deck.

2. Request Ban removes a movie only when a strict majority of eligible members approve. Resolve nominations and bans before freezing the voting deck.

3. Each member privately votes **YES**, **MAYBE** or **NO** on shortlisted movies. Up to **two Priority Picks** are allowed across the deck, only on YES votes. Vote reasons are optional.

4. Like, Dislike, Wishlist and Watched are personal movie actions independent of Arena ballots.

5. Members may edit before explicit **Vote Lock**. Only backend validation and acknowledgement lock a ballot for the current round; locked ballots cannot be modified. Individual votes stay private during active voting and the voting deadline remains visible.

6. The backend evaluates submitted ballots after voting closes. Zero accepted movies triggers bounded repair with alternatives, then No Match if consensus still fails. One accepted movie is selected directly. Multiple accepted movies send the two highest-ranked eligible movies to Final Cut.

7. Final Cut uses a private head-to-head vote with one vote per eligible member. The backend determines the collective winner. A tie enters bounded tie resolution; the host cannot pick an arbitrary winner.

8. Members collectively determine the result. The backend validates and locks it. The host confirms that winner to proceed to movie-night planning without replacing it. Every member receives the final selection.

The Java backend is authoritative for eligibility, room state, ballot constraints, deadlines, results and transitions. Production acceptance thresholds, ranking formula, exact tie-resolution policy and incomplete-ballot handling require approval before implementation. The landing Arena is an explicitly simulated preview, not an implementation of those unspecified formulas.

## Product boundaries

- Public landing implementation/visual approval and PRISM's reported manual acceptance are recorded separately from live services in [ACCEPTANCE](ACCEPTANCE.md).

- Cinema DNA's four-act specification and AURA V3's shell/Home specification were supplied and approved on 2026-12-08. Their frontend implementations keep real account persistence behind injected boundaries. AURA provides catalogue discovery and personal-action interfaces, not fabricated activity or operational authentication. Full non-Home modules still need acceptance, specifications and coordinated contracts; navigation labels do not authorize their implementation.

- Membership plans, prices and limits remain pending. The legacy academic scope uses simulated payments, not real financial transactions.

- No movie hosting/distribution, integrated streaming, synchronized watch parties or native mobile application is in the current academic scope. Regional availability is discovery information.

Pending choices are centralized in [DECISIONS](DECISIONS.md); milestone sequencing is in [ROADMAP](ROADMAP.md).
