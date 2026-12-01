"use client";
// app/admin/import/page.tsx
//
// Bulk Import — paste public image URLs (one per line, e.g. from the
// funnypfps R2 bucket) and import them as wallpapers with every required
// field filled: slug, title, SEO altText, meta description and a full HTML
// description in the MR4K style. Images land in your R2 bucket through the
// same sharp pipeline the manual uploader uses.

import { useEffect, useState } from "react";
import Link from "next/link";

const DEFAULT_TEMPLATE = `<h3>{TITLE} — Free 4K Wallpaper Download</h3>
<p><span style="color:#ff2e9e;"><strong>{TITLE}</strong></span> is a free 4K wallpaper from MR4K Walls — dark, high-contrast art built for crisp lock screens and home screens.</p>
<p>{DEVICE_LINE}</p>
<ul>
<li><strong>Resolution:</strong> 4K ultra HD — sharp on every display</li>
<li><strong>Best for:</strong> lock screen wallpaper, home screen wallpaper, AMOLED backgrounds</li>
<li><strong>Download:</strong> free, no watermark, no signup</li>
</ul>
<p>Tap the download button to save <em>{TITLE}</em> in full quality, then set it as your lock screen or home screen background.</p>`;

type Collection = { id: string; slug: string; title: string };

export default function ImportPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [urls, setUrls] = useState("");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [collectionId, setCollectionId] = useState("");
  const [deviceType, setDeviceType] = useState("");
  const [tags, setTags] = useState("");
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [showPreview, setShowPreview] = useState(false);

  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    const saved = sessionStorage.getItem("hw-admin-auth");
    if (saved) {
      setPassword(saved);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetch("/api/hw-admin/collections", { headers: { "x-admin-password": password } })
      .then((r) => (r.ok ? r.json() : { collections: [] }))
      .then((d) => setCollections(d.collections ?? d ?? []))
      .catch(() => setCollections([]));
  }, [authed, password]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/hw-admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwInput }),
    });
    if (res.ok) {
      sessionStorage.setItem("hw-admin-auth", pwInput);
      setPassword(pwInput);
      setAuthed(true);
    } else {
      setAuthError("Wrong password");
    }
  }

  async function handleImport() {
    const list = urls.split("\n").map((u) => u.trim()).filter(Boolean);
    if (list.length === 0) {
      setLog((l) => [...l, "⚠ Paste at least one image URL first."]);
      return;
    }
    setBusy(true);
    setLog((l) => [...l, `→ Importing ${list.length} URL(s)…`]);
    try {
      const res = await fetch("/api/hw-admin/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": password },
        body: JSON.stringify({
          urls: list,
          collectionId: collectionId || null,
          deviceType: deviceType || null,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          descriptionTemplate: template,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLog((l) => [...l, `✗ ${data.error ?? "Import failed"}`]);
      } else {
        setLog((l) => [
          ...l,
          `✓ Imported ${data.importedCount}, failed ${data.failedCount}.`,
          ...((data.imported ?? []).map((i: { slug: string }) => `   + /${i.slug}`)),
          ...((data.failed ?? []).map((f: { url: string; error: string }) => `   ✗ ${f.url} — ${f.error}`)),
        ]);
        setUrls("");
      }
    } catch {
      setLog((l) => [...l, "✗ Network error — check the server logs."]);
    }
    setBusy(false);
  }

  if (!authed) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d0616", color: "#ede4ff", fontFamily: "monospace" }}>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14, width: 320 }}>
          <h1 style={{ fontSize: "1rem", letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 }}>Bulk Import — MR4K</h1>
          <input
            type="password"
            value={pwInput}
            onChange={(e) => setPwInput(e.target.value)}
            placeholder="Admin password"
            style={{ padding: "12px 14px", background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 4, color: "#ede4ff" }}
          />
          {authError && <p style={{ color: "#ff2e9e", margin: 0, fontSize: "0.7rem" }}>{authError}</p>}
          <button type="submit" style={{ padding: "12px", background: "#ff2e9e", color: "#0d0616", fontWeight: 700, border: 0, borderRadius: 4, cursor: "pointer", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Unlock
          </button>
          <Link href="/admin-secret-hw" style={{ color: "#af98cf", fontSize: "0.65rem", textAlign: "center" }}>← Back to admin panel</Link>
        </form>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "#0d0616", color: "#ede4ff", fontFamily: "monospace", padding: "40px 20px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
          <h1 style={{ fontSize: "1rem", letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 }}>Bulk Import</h1>
          <Link href="/admin-secret-hw" style={{ color: "#af98cf", fontSize: "0.65rem", marginLeft: "auto" }}>← Admin panel</Link>
        </div>

        <section style={{ marginBottom: 22 }}>
          <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#af98cf", marginBottom: 8 }}>
            Image URLs — one per line (max 50)
          </label>
          <textarea
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            rows={7}
            placeholder={"https://pub-xxxx.r2.dev/wallpapers/ghost-skull-4k.jpg\nhttps://pub-xxxx.r2.dev/wallpapers/colt-brawl-stars-4k.png"}
            style={{ width: "100%", padding: 14, background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, color: "#ede4ff", fontSize: "0.78rem", lineHeight: 1.7, boxSizing: "border-box" }}
          />
          <p style={{ fontSize: "0.6rem", color: "#5c4a8a", margin: "8px 0 0" }}>
            Slug &amp; title come from the filename. The original file is stored as the 4K download; a compressed webp thumbnail is generated automatically.
          </p>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 22 }}>
          <div>
            <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#af98cf", marginBottom: 8 }}>Collection (category)</label>
            <select value={collectionId} onChange={(e) => setCollectionId(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 4, color: "#ede4ff" }}>
              <option value="">— Standalone (no collection) —</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#af98cf", marginBottom: 8 }}>Device</label>
            <select value={deviceType} onChange={(e) => setDeviceType(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 4, color: "#ede4ff" }}>
              <option value="">— Any device —</option>
              <option value="IPHONE">iPhone</option>
              <option value="ANDROID">Android</option>
              <option value="PC">PC / Desktop</option>
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#af98cf", marginBottom: 8 }}>Extra tags (comma separated)</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="brawl-stars, ghost, gangster" style={{ width: "100%", padding: "10px 12px", background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 4, color: "#ede4ff", boxSizing: "border-box" }} />
          </div>
        </section>

        <section style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
            <label style={{ fontSize: "0.6rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#af98cf" }}>
              HTML description template — {"{TITLE}"} and {"{DEVICE_LINE}"} are auto-replaced
            </label>
            <button type="button" onClick={() => setShowPreview((p) => !p)} style={{ marginLeft: "auto", fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", background: "none", border: "1px solid rgba(255,46,158,0.5)", color: "#ff2e9e", padding: "6px 12px", borderRadius: 3, cursor: "pointer" }}>
              {showPreview ? "Edit HTML" : "Preview"}
            </button>
          </div>
          {showPreview ? (
            <div
              style={{ padding: 16, background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, fontSize: "0.78rem", lineHeight: 1.8, color: "#c9a8e8", maxHeight: 320, overflowY: "auto" }}
              dangerouslySetInnerHTML={{
                __html: template
                  .replace(/\{TITLE\}/g, "Your Wallpaper Title")
                  .replace(/\{DEVICE_LINE\}/g, deviceType === "PC" ? "Native 16:9 landscape — sized for 1080p, 1440p and 4K desktop monitors." : deviceType === "ANDROID" ? "AMOLED-optimised with deep, battery-saving blacks for Samsung, Pixel and OnePlus screens." : "Tuned for the iPhone Super Retina XDR display — portrait 9:16 with a notch-safe crop."),
              }}
            />
          ) : (
            <textarea
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              rows={12}
              style={{ width: "100%", padding: 14, background: "#190c30", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, color: "#ede4ff", fontSize: "0.72rem", lineHeight: 1.7, boxSizing: "border-box" }}
            />
          )}
        </section>

        <button
          type="button"
          onClick={handleImport}
          disabled={busy}
          style={{ padding: "14px 34px", background: busy ? "#5c4a8a" : "#ff2e9e", color: "#0d0616", fontWeight: 700, border: 0, borderRadius: 4, cursor: busy ? "wait" : "pointer", letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.7rem" }}
        >
          {busy ? "Importing…" : "Import wallpapers"}
        </button>

        {log.length > 0 && (
          <section style={{ marginTop: 26, padding: 16, background: "#120826", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, maxHeight: 320, overflowY: "auto" }}>
            {log.map((line, i) => (
              <p key={i} style={{ margin: "3px 0", fontSize: "0.68rem", color: line.startsWith("✗") ? "#ff2e9e" : line.startsWith("✓") ? "#7dd87d" : "#af98cf", whiteSpace: "pre-wrap" }}>
                {line}
              </p>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
