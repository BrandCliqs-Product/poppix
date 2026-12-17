"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { useLanding } from "@/context/LandingContext";

interface PlaceholderLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href?: string | null;
  name: string;
  children: ReactNode;
}

export function PlaceholderLink({
  href,
  name,
  children,
  onClick,
  ...rest
}: PlaceholderLinkProps) {
  const { showToast } = useLanding();

  if (href) {
    return (
      <a href={href} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <a
      href="#"
      data-placeholder={name}
      {...rest}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        onClick?.(e);
        showToast(`${name} is coming soon.`);
      }}
    >
      {children}
    </a>
  );
}
