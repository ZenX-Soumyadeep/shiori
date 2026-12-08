import type { CSSProperties, MouseEventHandler, ReactNode } from "react";

import "../../styles/pane-button.css";

interface SharedProps {
  children: ReactNode;
  className?: string;
}

type PaneButtonProps = SharedProps &
  (
    | {
        href: string;
        pending?: never;
        onClick?: never;
      }
    | {
        href?: never;
        pending?: boolean;
        onClick?: MouseEventHandler<HTMLButtonElement>;
      }
  );

export default function PaneButton(props: PaneButtonProps) {
  const { children, className = "", pending = false } = props;

  const classes = `pane-button ${className}`.trim();

  const content = (
    <>
      <span className="pane-button-grid" aria-hidden="true">
        {Array.from({ length: 16 }, (_, index) => (
          <span
            key={index}
            className="pane-button-tile"
            style={
              {
                "--tile-delay": `${
                  ((index % 8) + Math.floor(index / 8)) * 22
                }ms`,
              } as CSSProperties
            }
          />
        ))}
      </span>

      <span className="pane-button-label">
        <span className="pane-button-copy">
          <span>{children}</span>

          {pending && <span className="pane-button-status">Pending</span>}
        </span>

        <span aria-hidden="true">↗</span>
      </span>
    </>
  );

  if (props.href !== undefined) {
    return (
      <a href={props.href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-disabled={pending || undefined}
      onClick={pending ? undefined : props.onClick}
    >
      {content}
    </button>
  );
}
