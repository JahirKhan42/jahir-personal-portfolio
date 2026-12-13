"use client";
import { useState } from "react";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
export function Login({ ready }: { ready: boolean }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="login-screen">
      <div className="login-intro">
        <a className="brand" href="/">
          JAHIR.DEV<span>.</span>
        </a>
        <h1>
          Your work.
          <br />
          Your story.
          <br />
          <span>Your own space.</span>
        </h1>
        <p>
          A quiet place to update your portfolio, share something new, and make
          it feel like you.
        </p>
        <p className="eyebrow">
          <LockKeyhole size={14} /> PRIVATE PORTFOLIO STUDIO
        </p>
      </div>
      <div className="login-panel">
        <form
          className="login-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const form = new FormData(e.currentTarget);
            try {
              const res = await fetch("/api/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  email: form.get("email"),
                  password: form.get("password"),
                }),
              });
              const data = await res.json();
              if (!res.ok) throw Error(data.error);
              window.location.assign("/admin");
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Could not sign in.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to your studio.</h2>
          <p>Your portfolio, managed without code.</p>
          {!ready && (
            <p className="setup-note">
              The studio is waiting for its private database connection. Sign-in
              is disabled until setup is complete. The public portfolio can
              still be previewed.
            </p>
          )}
          {error && (
            <p className="studio-notice error" role="alert">
              {error}
            </p>
          )}
          <label className="studio-field">
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              defaultValue="jahirkhan8514833823@gmail.com"
              required
              disabled={!ready}
            />
          </label>
          <label className="studio-field">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={!ready}
            />
          </label>
          <button className="button primary" disabled={!ready || busy}>
            {busy ? "Signing in…" : "Open my studio"}
            <ArrowUpRight size={17} />
          </button>
          <a className="login-back" href="/">
            ← Back to the portfolio
          </a>
        </form>
      </div>
    </main>
  );
}
