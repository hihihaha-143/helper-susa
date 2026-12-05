import * as React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  onClick?: () => void;
}

export const Logo = React.forwardRef<HTMLAnchorElement, LogoProps>(
  ({ className, onClick }, ref) => (
    <Link
      ref={ref}
      to="/"
      onClick={onClick}
      className={cn(
        "group inline-flex items-baseline rounded-sm font-semibold tracking-[-0.075em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
      aria-label="susa~"
    >
      <span>susa</span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block text-fig-soft transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:rotate-[8deg] group-focus-visible:-translate-y-0.5 group-focus-visible:rotate-[8deg] motion-reduce:transform-none"
      >
        ~
      </span>
    </Link>
  ),
);
Logo.displayName = "Logo";
