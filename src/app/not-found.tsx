import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="pp-auth-wrap">
      <div className="pp-card pp-empty">
        <Compass className="icon pp-empty-icon" />
        <h1>Page not found</h1>
        <p>
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <div className="pp-row-gap">
          <Link href="/feed" className="btn btn-primary">
            Go to Pop Space
          </Link>
          <Link href="/" className="btn btn-outline">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
