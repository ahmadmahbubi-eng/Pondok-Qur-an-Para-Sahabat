import { useEffect } from 'react';
import { siteConfig } from '../config/siteConfig';

interface SeoOptions {
  title: string;
  description: string;
}

export function usePageSeo({ title, description }: SeoOptions) {
  useEffect(() => {
    const fullTitle = title.includes(siteConfig.abbreviation)
      ? title
      : `${title} — ${siteConfig.institutionTitleCase} (${siteConfig.abbreviation})`;

    document.title = fullTitle;

    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [title, description]);
}
