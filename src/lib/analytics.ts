export type AnalyticsParams = Record<string, string | number | boolean | null | undefined>;

type GtagCommand = "config" | "event" | "js" | "set";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (command: GtagCommand, targetId: string | Date, config?: AnalyticsParams) => void;
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

const getPagePath = () => {
  if (typeof window === "undefined") return undefined;
  return `${window.location.pathname}${window.location.search}`;
};

const canTrack = () => typeof window !== "undefined" && Boolean(window.gtag) && Boolean(GA_ID);

export function pageview(url: string) {
  if (!canTrack() || !GA_ID) return;

  window.gtag?.("config", GA_ID, {
    page_path: url,
  });
}

export function event(action: string, params: AnalyticsParams = {}) {
  if (!canTrack()) return;

  window.gtag?.("event", action, {
    ...params,
  });
}

export function trackAmazonClick(bookTitle: string, asin: string) {
  event("amazon_click", {
    book_title: bookTitle,
    asin,
    category: "amazon_affiliate",
    page_path: getPagePath(),
  });
}

export function trackCtaClick(label: string, location: string) {
  event("cta_click", {
    label,
    location,
    page_path: getPagePath(),
  });
}

export function trackOutboundClick(label: string, url: string) {
  event("outbound_click", {
    label,
    url,
    page_path: getPagePath(),
  });
}

export function trackShopDetailClick(shopSlug: string, shopName?: string) {
  event("shop_detail_click", {
    shop_slug: shopSlug,
    shop_name: shopName,
    page_path: getPagePath(),
  });
}

export function trackGoogleMapsClick(shopSlug: string, mapsUrl?: string) {
  event("google_maps_click", {
    shop_slug: shopSlug,
    maps_url: mapsUrl,
    page_path: getPagePath(),
  });
}

export function trackOfficialSiteClick(shopSlug: string, siteUrl?: string) {
  event("official_site_click", {
    shop_slug: shopSlug,
    site_url: siteUrl,
    page_path: getPagePath(),
  });
}

export function trackSubmissionSubmit(ward: string, shopName: string) {
  event("submission_submit", {
    ward,
    shop_name: shopName,
    page_path: getPagePath(),
  });
}

export function trackGuideClick(guideSlug: string, title?: string) {
  event("guide_click", {
    guide_slug: guideSlug,
    title,
    page_path: getPagePath(),
  });
}

export function trackFilterChange(filterType: string, value: string) {
  event("filter_change", {
    filter_type: filterType,
    value,
    page_path: getPagePath(),
  });
}

export function trackSortChange(sortValue: string) {
  event("sort_change", {
    sort_value: sortValue,
    page_path: getPagePath(),
  });
}

export function trackNewsletterSignup(location: string) {
  event("newsletter_signup", {
    location,
    page_path: getPagePath(),
  });
}

export function trackTemplateDownload(label: string) {
  event("template_download", {
    label,
    page_path: getPagePath(),
  });
}

export function trackContactSubmit(location: string) {
  event("contact_submit", {
    location,
    page_path: getPagePath(),
  });
}

export function trackScrollDepth(percent: number) {
  event("scroll_depth", {
    percent,
    page_path: getPagePath(),
  });
}

export function trackArticleReadComplete(slug: string) {
  event("article_read_complete", {
    slug,
    page_path: getPagePath(),
  });
}
