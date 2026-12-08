# Third-party sources and publication review

This record preserves attribution and open obligations; it is **not licensing clearance** and does not choose a project licence. Keep notices shipped by installed dependencies when distributing them.

## Dependencies inspected

Installed package metadata declares MIT for React, React DOM, React Router, Three.js, React Three Fiber, libphonenumber-js and Vite; Apache-2.0 for TypeScript; OFL-1.1 for `@fontsource/poppins`. Versions are in [the manifest](package.json) and [Bun lock](bun.lock). Transitive notices remain relevant and must be retained in the eventual distribution; this table is not an exhaustive legal review.

Poppins font files are supplied by Fontsource, not copied into ATLAS SVGs. The README art uses generic/system font fallbacks without downloading fonts. Verify the font licence/notice included with the installed package before redistribution.

## PRISM reference components: unresolved

PRISM names Vesper Glass Auth and QR Code Scan Login as references. [AuthGlass](src/features/auth/AuthGlass.tsx) previously pointed to this absent notice file and asserted an MIT adaptation. The original source, copyright text, exact component version and licence grant have **not been supplied or independently verified**. Creating this record does not substantiate that comment. Obtain provenance and required notice text before public redistribution; do not infer permission from availability on a component site.

## AURA references: unresolved reuse rights

The supplied Liquid Glass Tab Bar source/usage and extracted compiled Halo site were inspected for AURA. Current AURA code was independently authored to preserve approved spring/optical principles; the complete Halo bundle is not imported. The local reference files contained no reference-specific licence. Confirm any actual source reuse and its rights before distribution; [AURA provenance](../docs/AURA-V3.md#reference-provenance) records the evidence boundary.

## Movie data and artwork

**This product uses the TMDB API but is not endorsed or certified by TMDB.** The official unmodified logo is in [public credits](public/credits/tmdb-approved.svg) and appears with the notice in Cinema DNA/AURA. API and intended-use/artwork rights remain subject to the provider's applicable terms; an API token is not general artwork redistribution clearance.

Regional subscription/rental/purchase availability comes from **JustWatch via TMDB**. Preserve this attribution, the regional distinction and links to TMDB; listings may change and do not mean SHIORI hosts or streams films.

The four curated local movie images under `public/artwork/` have existing runtime references. Their source/redistribution evidence was not provided. Retain them for preservation, but resolve rights before public distribution. ATLAS documentation does not copy those images or Halo artwork.

Official references: [TMDB attribution](https://www.themoviedb.org/about/logos-attribution), [TMDB FAQ](https://developer.themoviedb.org/docs/faq), [JustWatch attribution requirement](https://developer.themoviedb.org/reference/movie-watch-providers).

## ATLAS assets

The banner and technology badges under [docs/assets](../docs/assets) are original static SVGs created for this repository. They contain no third-party logos, external fonts, script, remote resources or tracking. GitSkins is a presentation inspiration, not a claim that its assets or generator were imported. The team's project-licence decision remains pending.
