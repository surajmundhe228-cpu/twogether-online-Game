import { Link } from "react-router-dom";
import { Section } from "../components/SiteLayout";

export default function NotFound() {
  return (
    <Section className="py-24 text-center">
      <p className="font-display text-6xl font-extrabold text-fuchsia-300">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold">This page is not in the room.</h1>
      <p className="mt-2 text-sm text-muted">Check the link, or start something new together.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link className="btn btn-primary" to="/">Go home</Link>
        <Link className="btn btn-secondary" to="/join">Join a room</Link>
      </div>
    </Section>
  );
}
