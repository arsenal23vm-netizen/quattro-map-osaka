import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ShopExplorer } from "@/components/ShopExplorer";
import { guides } from "@/data/guides";
import { shops as allShops } from "@/data/shops";
import { siteOwnerNote } from "@/data/site";
import { wards } from "@/data/wards";
import { getPublishedShops } from "@/lib/shops";
import { absoluteUrl, buildPageMetadata, siteDescription, siteKeywords, siteName } from "@/lib/seo";
import { getSiteStats } from "@/lib/site-stats";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "大阪でクアトロフォルマッジを探す｜大阪市のピザ・イタリアン専門マップ",
    description:
      "大阪市でクアトロフォルマッジが食べられるピザ屋・イタリアンを、地図、梅田・なんば・心斎橋等の主要エリア、Googleレビュー、アクセス、公式URLから探せる情報サイトです。",
    path: "/",
    absoluteTitle: true,
  }),
  keywords: siteKeywords,
};

export default function Home() {
  const shops = getPublishedShops();
  const siteStats = getSiteStats(allShops);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  // 主要ガイドを検索
  const umedaGuide =
    guides.find((g) => g.station === "梅田駅") ??
    guides.find((g) => g.station === "大阪駅");
  const nambaGuide =
    guides.find((g) => g.station === "なんば駅") ??
    guides.find((g) => g.station === "難波駅");
  const shinsaibashiGuide = guides.find((g) => g.station === "心斎橋駅");
  const lunchGuide = guides.find((g) => g.slug === "lunch");
  const honeyGuide = guides.find((g) => g.slug === "with-honey");
  const verifiedGuide = guides.find((g) => g.slug === "verified");

  const featuredGuides = [
    {
      title: "梅田エリア",
      description: "梅田・大阪駅周辺のクアトロフォルマッジ",
      guide: umedaGuide,
      badge: "主要エリア",
    },
    {
      title: "なんばエリア",
      description: "なんば・難波周辺のクアトロフォルマッジ",
      guide: nambaGuide,
      badge: "主要エリア",
    },
    {
      title: "心斎橋エリア",
      description: "心斎橋・堀江周辺のクアトロフォルマッジ",
      guide: shinsaibashiGuide,
      badge: "主要エリア",
    },
    {
      title: "ランチ営業あり",
      description: "お昼にクアトロフォルマッジが食べられるお店",
      guide: lunchGuide,
      badge: "シーン別",
    },
    {
      title: "はちみつあり",
      description: "甘じょっぱい組み合わせが楽しめるお店",
      guide: honeyGuide,
      badge: "こだわり",
    },
    {
      title: "提供確認済み店",
      description: "公式情報・実食で提供が確認できた安心店",
      guide: verifiedGuide,
      badge: "信頼性",
    },
  ].filter((item) => item.guide !== undefined);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteName,
      url: absoluteUrl("/"),
      description: siteDescription,
      inLanguage: "ja-JP",
      publisher: {
        "@type": "Organization",
        name: "Malbon",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "大阪市のクアトロフォルマッジ掲載店",
      description: "大阪市でクアトロフォルマッジが食べられる候補店の一覧です。",
      numberOfItems: shops.length,
      itemListElement: shops.slice(0, 54).map((shop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/shops/${shop.slug}`),
        name: shop.name,
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="hero-backdrop">
          <Image
            src={`${basePath}/images/quattro-formaggi-hero.png`}
            alt="焼きたてのクアトロフォルマッジ"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">OSAKA · QUATTRO FORMAGGI GUIDE</span>
            <h1>大阪でクアトロフォルマッジを探す</h1>
            <p className="hero-subheading">
              大阪で出会う、<em>4種のチーズ</em>の一枚。
            </p>
            <p>
              クアトロフォルマッジが食べられる大阪市内のピザ屋・イタリアンを、地図・梅田やなんば等の主要駅・エリア・アクセス情報から探せる専門情報サイトです。
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#shops">
                近くのお店を探す
              </a>
              <a className="secondary-button" href="#popular-guides">
                人気エリア・条件から探す ↓
              </a>
            </div>
          </div>
          <div className="hero-sign">
            <span>
              QUATTRO
              <br />
              FORMAGGI
            </span>
            <small>OSAKA CITY GUIDE</small>
          </div>
        </div>
      </section>

      <div className="founder-note">
        <div className="container">
          <span className="founder-mark">M</span>
          <div>
            <b>大阪でクアトロフォルマッジを愛する管理人が立ち上げました。</b>
            <p>{siteOwnerNote}</p>
            <dl className="home-stats" aria-label="掲載状況">
              <div>
                <dt>公開掲載店</dt>
                <dd>{siteStats.publishedCount}件</dd>
              </div>
              <div>
                <dt>確認済み掲載店</dt>
                <dd>{siteStats.verifiedCount}件</dd>
              </div>
              <div>
                <dt>最新確認日</dt>
                <dd>{siteStats.latestVerifiedAt || "記録なし"}</dd>
              </div>
            </dl>
            <Link className="home-standards-link" href="/about">
              掲載・確認の基準を見る →
            </Link>
          </div>
        </div>
      </div>

      <section className="popular-guides-section container" id="popular-guides">
        <span className="eyebrow">POPULAR GUIDES</span>
        <h2>人気エリア・条件から探す</h2>
        <div className="popular-guides-grid">
          {featuredGuides.map((item) => (
            <Link
              key={item.guide!.slug}
              className="popular-guide-card"
              href={`/guides/${item.guide!.slug}`}
            >
              <div className="popular-guide-badge">{item.badge}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="popular-guide-link">ガイドを見る →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="story-section container">
        <div className="story-photo">
          <Image
            src={`${basePath}/images/osaka-pizzeria-interior.png`}
            alt="おしゃれな大阪のピッツェリア"
            fill
            sizes="(max-width: 850px) 100vw, 50vw"
          />
        </div>
        <div className="story-copy">
          <span className="eyebrow">A PERFECT SLICE IN OSAKA</span>
          <h2>
            甘じょっぱい一枚に、
            <br />
            ちゃんと辿り着けるように。
          </h2>
          <p>
            ゴルゴンゾーラの個性、モッツァレラのミルキーさ、焼きたての香ばしさ。お店ごとの違いを楽しめるよう、アクセス・公式URL・地図リンクを整理しています。
          </p>
          <a href="#shops" className="text-link">
            地図と一覧から探す →
          </a>
        </div>
      </section>

      <div className="container">
        <ShopExplorer initialShops={shops} />
        <section className="wards-section">
          <span className="eyebrow">EXPLORE BY AREA</span>
          <h2>大阪市のエリアから探す</h2>
          <div className="ward-links">
            {wards.map((ward) => (
              <Link key={ward.slug} href={`/osaka/${ward.slug}`}>
                <b>{ward.name}</b>
                <span>お店を見る →</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
