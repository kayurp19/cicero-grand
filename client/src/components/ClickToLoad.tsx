import { useState, type ReactNode } from "react";

/** Keeps a third-party embed off the page until the visitor asks for it. */
export function ClickToLoad({ provider, heading, buttonLabel, link, linkLabel, className = "", children }: {
  provider: string;
  heading: string;
  buttonLabel: string;
  link: string;
  linkLabel: string;
  className?: string;
  children: ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  if (loaded) return <>{children}</>;
  return (
    <div className={`flex flex-col items-center justify-center gap-4 bg-muted px-5 py-10 text-center ${className}`}>
      <p className="font-display text-xl sm:text-2xl text-foreground">{heading}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setLoaded(true)} data-testid="button-load-embed"
          className="inline-flex min-h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background">
          {buttonLabel}
        </button>
        <a href={link} target="_blank" rel="noopener noreferrer" data-testid="link-embed-source"
          className="inline-flex min-h-11 items-center rounded-full border border-foreground px-6 text-sm font-medium text-foreground">
          {linkLabel}
        </a>
      </div>
      <p className="text-xs text-muted-foreground">Showing this here connects your browser to {provider}.</p>
    </div>
  );
}
