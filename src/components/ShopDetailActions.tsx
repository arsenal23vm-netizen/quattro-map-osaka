"use client";

import {
  trackGoogleMapsClick,
  trackOfficialSiteClick,
  trackOutboundClick,
} from "@/lib/analytics";
import type { Shop } from "@/types/shop";

export function ShopDetailActions({ shop }: { shop: Shop }) {
  return (
    <aside className="side-card">
      <h2>店舗情報</h2>
      <p>{shop.address}</p>
      {shop.googleMapsUrl && (
        <a
          className="primary-button"
          href={shop.googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackGoogleMapsClick(shop.slug, shop.googleMapsUrl!)}
        >
          Google Mapsで開く
        </a>
      )}
      <div className="side-links">
        {shop.googleMapsUrl && (
          <a
            href={shop.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackGoogleMapsClick(shop.slug, shop.googleMapsUrl!)}
          >
            Google Mapsの写真・レビュー →
          </a>
        )}
        {shop.websiteUrl && (
          <a
            href={shop.websiteUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackOfficialSiteClick(shop.slug, shop.websiteUrl!)}
          >
            店舗公式サイト →
          </a>
        )}
        {shop.instagramUrl && (
          <a
            href={shop.instagramUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackOutboundClick(`${shop.name} Instagram`, shop.instagramUrl!)
            }
          >
            Instagram →
          </a>
        )}
        {shop.sourceUrls?.slice(0, 3).map((url, index) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackOutboundClick(`${shop.name} 情報源${index + 1}`, url)
            }
          >
            情報源{index + 1} →
          </a>
        ))}
      </div>
    </aside>
  );
}
