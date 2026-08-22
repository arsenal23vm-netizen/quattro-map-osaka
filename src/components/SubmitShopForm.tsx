"use client";

import { useState, type FormEvent } from "react";
import { wards } from "@/data/wards";
import { trackSubmissionSubmit } from "@/lib/analytics";

export function SubmitShopForm() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const submission = {
      shop_name: (formData.get("name") as string)?.trim() ?? "",
      ward: (formData.get("ward") as string)?.trim() ?? "",
      maps_url: (formData.get("mapsUrl") as string)?.trim() || null,
      info: (formData.get("info") as string)?.trim() ?? "",
      source_url: (formData.get("sourceUrl") as string)?.trim() || null,
      comment: (formData.get("comment") as string)?.trim() || null,
      email: (formData.get("email") as string)?.trim() || null,
    };

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    try {
      if (supabaseUrl && supabaseAnonKey) {
        const response = await fetch(`${supabaseUrl}/rest/v1/shop_submissions`, {
          method: "POST",
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(submission),
        });

        if (!response.ok) {
          throw new Error("送信中にエラーが発生しました。");
        }
      } else {
        // Supabase未設定環境ではlocalStorageへバックアップ保存
        try {
          const stored = JSON.parse(localStorage.getItem("quattro_submissions") || "[]");
          stored.push({ ...submission, submitted_at: new Date().toISOString() });
          localStorage.setItem("quattro_submissions", JSON.stringify(stored));
        } catch {
          // localStorage非対応環境では無視
        }
      }

      // GA4計測
      trackSubmissionSubmit(submission.ward, submission.shop_name);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "送信に失敗しました。時間をおいて再試行してください。");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="success">
        <span>✓</span>
        <h2>情報を受け付けました</h2>
        <p>内容を確認し、掲載データの更新・確認に役立てます。ご協力ありがとうございます！</p>
      </div>
    );
  }

  return (
    <form className="submit-form" onSubmit={handleSubmit}>
      {error && <p className="form-error" style={{ color: "#e05a47", margin: "0 0 16px", fontWeight: "bold" }}>{error}</p>}
      <label>
        店名<span>必須</span>
        <input name="name" required placeholder="例：Pizzeria Osaka" disabled={submitting} />
      </label>
      <label>
        エリア・区<span>必須</span>
        <select name="ward" required defaultValue="" disabled={submitting}>
          <option value="" disabled>
            区を選択
          </option>
          {wards.map((ward) => (
            <option key={ward.slug} value={ward.name}>
              {ward.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Google Maps URL
        <input name="mapsUrl" type="url" placeholder="https://maps.google.com/..." disabled={submitting} />
      </label>
      <label>
        クアトロフォルマッジ提供・修正情報<span>必須</span>
        <textarea
          name="info"
          required
          rows={4}
          placeholder="メニュー名、価格、はちみつの有無、提供状況など"
          disabled={submitting}
        />
      </label>
      <label>
        確認できるURL
        <input name="sourceUrl" type="url" placeholder="公式メニューやSNS投稿のURL" disabled={submitting} />
      </label>
      <label>
        補足コメント
        <textarea name="comment" rows={3} placeholder="補足や修正してほしい内容" disabled={submitting} />
      </label>
      <label>
        投稿者メールアドレス <small>任意・公開されません</small>
        <input name="email" type="email" placeholder="you@example.com" disabled={submitting} />
      </label>
      <button className="primary-button" type="submit" disabled={submitting}>
        {submitting ? "送信中..." : "情報を送信する"}
      </button>
      <p className="form-note">
        ※ご提供いただいた情報は管理人が確認の上、順次掲載データに反映いたします。
      </p>
    </form>
  );
}
