import { Link } from "react-router";
import LiquidGlassTabBar from "./LiquidGlassTabBar";
import AppIcon from "./AppIcon";
import { useAppContext } from "../../features/app/AppContext";
import { appPath } from "./navigation.config";
export default function AppHeader() {
  const { preview, openUtility } = useAppContext();
  return (
    <header className="aura-header">
      <Link
        className="aura-brand"
        to={appPath(preview, "home")}
        aria-label="SHIORI Home"
      >
        SHIORI <span>栞</span>
      </Link>
      <LiquidGlassTabBar preview={preview} />
      <div className="aura-header-actions">
        {(["search", "concierge", "notifications", "profile"] as const).map(
          (kind) => (
            <button
              type="button"
              key={kind}
              className={`aura-icon-button aura-action-${kind}`}
              onClick={() => openUtility(kind)}
              aria-label={
                kind === "search"
                  ? "Global movie search"
                  : kind === "concierge"
                    ? "AI Concierge"
                    : kind === "notifications"
                      ? "Notifications"
                      : "Your profile"
              }
              aria-keyshortcuts={
                kind === "search" ? "Control+k Meta+k" : undefined
              }
            >
              <AppIcon name={kind} />
            </button>
          ),
        )}
      </div>
    </header>
  );
}
