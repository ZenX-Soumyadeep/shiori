import { Link } from "react-router";

import "./navbar.css";

export default function Navbar({ suspended = false }: { suspended?: boolean }) {
  return (
    <header className="cinema-nav">
      <a className="cinema-brand" href="#opening" aria-label="SHIORI home">
        <img src={`${import.meta.env.BASE_URL}landing/shiori-mark.svg`} alt="" />
        <span>SHIORI</span>
      </a>

      <div className="cinema-nav-actions" inert={suspended}>
        <Link className="cinema-nav-signin" to="/login">
          Sign in
        </Link>
        <Link className="cinema-nav-start" to="/register">
          GET STARTED <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
