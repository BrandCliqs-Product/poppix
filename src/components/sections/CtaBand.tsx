import { LINKS } from "@/data/landing";
import { BrandMark } from "../ui/BrandMark";
import { PlaceholderLink } from "../ui/PlaceholderLink";

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="container cta-inner reveal">
        <BrandMark className="cta-mark" />
        <div>
          <h2>
            Are you ready to <span className="pop-word">POP?</span>
          </h2>
          <p>Join the space built for the marketing world.</p>
        </div>
        <div className="cta-actions">
          <PlaceholderLink
            href={LINKS.signup}
            name="Sign Up"
            className="btn btn-dark btn-lg"
          >
            Sign Up
          </PlaceholderLink>
          <PlaceholderLink
            href={LINKS.getApp}
            name="Get the App"
            className="btn btn-dark-outline btn-lg"
          >
            Get the App
          </PlaceholderLink>
        </div>
      </div>
    </section>
  );
}
