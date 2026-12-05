import * as React from "react";

interface PageMeta {
  title: string;
  description?: string | undefined;
  noIndex?: boolean | undefined;
}

export function usePageMeta({ title, description, noIndex }: PageMeta) {
  React.useEffect(() => {
    document.title = title;

    if (description) {
      const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]',
      );
      meta?.setAttribute("content", description);
      document
        .querySelector<HTMLMetaElement>('meta[property="og:description"]')
        ?.setAttribute("content", description);
      document
        .querySelector<HTMLMetaElement>('meta[name="twitter:description"]')
        ?.setAttribute("content", description);
    }

    document
      .querySelector<HTMLMetaElement>('meta[property="og:title"]')
      ?.setAttribute("content", title);
    document
      .querySelector<HTMLMetaElement>('meta[name="twitter:title"]')
      ?.setAttribute("content", title);

    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    canonical?.setAttribute("href", pageUrl);
    document
      .querySelector<HTMLMetaElement>('meta[property="og:url"]')
      ?.setAttribute("content", pageUrl);

    if (noIndex) {
      let robots = document.querySelector<HTMLMetaElement>(
        'meta[name="robots"]',
      );
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.appendChild(robots);
      }
      robots.content = "noindex, nofollow";
    } else {
      document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.remove();
    }
  }, [description, noIndex, title]);
}
