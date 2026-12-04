"use client";

import { useState } from "react";

// Newsletter signup — wired to POST /api/newsletter in v16 (previously the
// submit handler just did preventDefault, so the button did nothing).
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("err");
        setMessage(data.error || "Something went wrong. Try again.");
        return;
      }
      setState("ok");
      setMessage(data.already ? "You're already on the list — you'll get the next drop." : "You're in! Watch your inbox for the next drop.");
      setEmail("");
    } catch {
      setState("err");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form className="hp-newsletter-form" onSubmit={handleSubmit}>
      <label htmlFor="hp-newsletter-email" style={{ position: "absolute", left: "-9999px" }}>
        Email address
      </label>
      <input
        id="hp-newsletter-email"
        type="email"
        placeholder="your@email.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={state === "sending"}
      />
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Signing up…" : state === "ok" ? "Signed up ✓" : "Sign up"}
      </button>
      {message && (
        <p
          role="status"
          style={{
            width: "100%",
            margin: 0,
            fontSize: "0.8rem",
            color: state === "err" ? "#ff6b6b" : "var(--gold, #ffd23f)",
          }}
        >
          {message}
        </p>
      )}
    </form>
  );
}
