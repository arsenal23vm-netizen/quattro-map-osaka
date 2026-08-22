"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trackShopDetailClick } from "@/lib/analytics";
import type { Shop } from "@/types/shop";

type MapsApi = {
  Map: new (element: HTMLElement, options: object) => MapInstance;
  InfoWindow: new () => InfoInstance;
  marker: {
    AdvancedMarkerElement?: new (options: object) => MarkerInstance;
    PinElement?: new (options: object) => PinInstance;
  };
  Marker?: new (options: object) => MarkerInstance;
};
type MapInstance = object;
type InfoInstance = { setContent: (value: string) => void; open: (options: object) => void };
type MarkerInstance = { addListener: (event: string, callback: () => void) => void };
type PinInstance = { element: HTMLElement };

declare global {
  interface Window {
    google?: { maps: MapsApi & { importLibrary: (name: string) => Promise<unknown> } };
  }
}

export function MapView({ shops }: { shops: Shop[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!key || !ref.current) return;
    let active = true;

    const render = async () => {
      try {
        await window.google?.maps.importLibrary("marker");
        if (!active || !ref.current || !window.google) return;

        const map = new window.google.maps.Map(ref.current, {
          center: { lat: 34.6863, lng: 135.5001 },
          zoom: 12,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
        });
        const info = new window.google.maps.InfoWindow();
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

        shops
          .filter((shop) => shop.latitude !== undefined && shop.longitude !== undefined)
          .forEach((shop) => {
            const isVerified =
              shop.verificationStatus === "verified_official" ||
              shop.verificationStatus === "verified_review";

            const statusText =
              shop.verificationStatus === "verified_official"
                ? "公式確認済み"
                : shop.verificationStatus === "verified_review"
                  ? "口コミ確認"
                  : "提供状況を確認中";

            const statusColor = isVerified ? "#15803d" : "#ca8a04";

            let marker: MarkerInstance;

            if (
              window.google?.maps?.marker?.AdvancedMarkerElement &&
              window.google?.maps?.marker?.PinElement
            ) {
              const pin = new window.google.maps.marker.PinElement({
                background: isVerified ? "#15803d" : "#e05a47",
                borderColor: "#ffffff",
                glyphColor: "#ffffff",
              });
              marker = new window.google.maps.marker.AdvancedMarkerElement({
                map,
                position: { lat: shop.latitude!, lng: shop.longitude! },
                title: shop.name,
                content: pin.element,
              });
            } else {
              marker = new window.google!.maps.marker.AdvancedMarkerElement!({
                map,
                position: { lat: shop.latitude!, lng: shop.longitude! },
                title: shop.name,
              });
            }

            marker.addListener("click", () => {
              const ratingText = shop.googleRating ? ` ★${shop.googleRating.toFixed(1)}` : "";
              info.setContent(
                `<div class="map-pop" style="padding:4px;font-family:inherit;">
                  <b style="font-size:14px;color:#1e293b;">${shop.name}</b>${ratingText}<br>
                  <span style="display:inline-block;margin:4px 0;font-size:11px;padding:2px 6px;border-radius:4px;background:${statusColor}15;color:${statusColor};font-weight:600;">${statusText}</span><br>
                  <span style="font-size:12px;color:#64748b;">${shop.nearestStation ?? shop.ward}</span><br>
                  <a href="${basePath}/shops/${shop.slug}" style="display:inline-block;margin-top:6px;font-size:12px;color:#e05a47;font-weight:bold;text-decoration:underline;">詳細・メニューを見る →</a>
                </div>`,
              );
              info.open({ map, anchor: marker });
            });
          });
      } catch {
        setError(true);
      }
    };

    if (window.google) {
      void render();
    } else {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&libraries=marker&callback=Function.prototype`;
      script.async = true;
      script.onload = () => void render();
      script.onerror = () => setError(true);
      document.head.appendChild(script);
    }

    return () => {
      active = false;
    };
  }, [key, shops]);

  if (!key || error) {
    return (
      <div className="google-embed">
        <iframe
          title="大阪市のクアトロフォルマッジ検索地図"
          src="https://www.google.com/maps?q=%E3%82%AF%E3%82%A2%E3%83%88%E3%83%AD%E3%83%95%E3%82%A9%E3%83%AB%E3%83%9E%E3%83%83%E3%82%B8+%E5%A4%A7%E9%98%AA%E5%B8%82&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="map-fallback-note">
          <strong>大阪市全域の広域検索マップを表示中</strong>
          <span>
            ※各店舗の正確な位置・営業時間・最新メニューは、下記の一覧カードおよび個別店舗ページで確認できます。
          </span>
          <Link href="/submit">掲載・情報の修正依頼はこちら →</Link>
        </div>
      </div>
    );
  }

  return <div ref={ref} className="map" role="region" aria-label="店舗マップ" />;
}
