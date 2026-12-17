interface BrandMarkProps {
  className?: string;
  title?: string;
}

export function BrandMark({ className = "", title }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path
        d="M14 4h36a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H26L12 60V47.5A10 10 0 0 1 4 38V14A10 10 0 0 1 14 4z"
        fill="#2d2d2b"
        stroke="#97c459"
        strokeWidth="3"
      />
      <path
        d="M24 14h10c6 0 9.5 3 9.5 8s-3.5 8-9.5 8h-5v9h-5z M29 18.5v7h5c2.8 0 4.3-1.3 4.3-3.5s-1.5-3.5-4.3-3.5z"
        fill="#fff"
        fillRule="evenodd"
      />
    </svg>
  );
}
