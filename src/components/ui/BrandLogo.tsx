import { BrandMark } from "./BrandMark";

interface BrandLogoProps {
  onClick?: () => void;
}

export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <a
      href="#home"
      className="brand"
      aria-label="Poppix AI home"
      onClick={onClick}
    >
      <BrandMark className="brand-mark" />
      <span className="brand-word">
        Pop<span className="lime">pix</span>
      </span>
      <span className="brand-ai">AI</span>
    </a>
  );
}
