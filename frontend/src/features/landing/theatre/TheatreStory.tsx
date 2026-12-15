import type { RefObject } from "react";
import { THEATRE_STORY } from "./theatre.model";

const STORY_ART = ["artwork-desert.jpg", "artwork-anime.jpg", "artwork-space.jpg"];

export default function TheatreStory({
  storyRef,
  index,
}: {
  storyRef: RefObject<HTMLElement | null>;
  index: number;
}) {
  const item = THEATRE_STORY[index] ?? THEATRE_STORY[0];

  return (
    <section ref={storyRef} id="story" className="theatre-story" aria-label="How SHIORI helps groups choose">
      <div className="theatre-story-sticky">
        <div className="theatre-story-copy" aria-live="polite" aria-atomic="true">
          <span className="theatre-story-label">{item.label}</span>
          <h2>
            {item.title[0]}
            <br />
            {item.title[1]}
          </h2>
          <p>{item.description}</p>
          <div className="theatre-story-number">
            {String(index + 1).padStart(2, "0")} / 06
          </div>
        </div>
        <div
          className={`theatre-story-art${index >= 3 ? " is-solved" : ""}`}
          aria-hidden="true"
        >
          {STORY_ART.map((image) => (
            <figure key={image}>
              <img
                src={`${import.meta.env.BASE_URL}theatre/${image}`}
                alt=""
                onError={(event) => { event.currentTarget.dataset.failed = "true"; }}
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
