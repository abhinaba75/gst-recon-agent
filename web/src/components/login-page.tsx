import { useEffect, useState } from "react";
import { MoonIcon, SunIcon, TriangleAlertIcon } from "lucide-react";

import { ClerkSignIn, type ClerkConfig } from "@/components/clerk-signin";
import { DotCanvas } from "@/components/ui/dot-canvas";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tr, type Lang } from "@/lib/i18n";
import { LOCALES, localeOf } from "@/lib/locales";
import {
  authOptions,
  exchangeAuthCode,
  exchangeClerkToken,
  offlineSession,
  type AuthOptions,
  type Session,
} from "@/lib/session";
import type { Theme } from "@/lib/theme";

/* ─── Google / GitHub / Apple Icons ─── */
const GoogleIcon = (
  <svg viewBox="0 0 24 24" style={{ width: 16, height: 16, flexShrink: 0 }}>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const GitHubIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16, flexShrink: 0 }}>
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.699-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
);

const AppleIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16, flexShrink: 0 }}>
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.04 2.26-.79 3.59-.76 1.56.04 2.88.75 3.65 1.89-3.08 1.75-2.58 5.61.35 6.75-1.01 2.37-2.39 4.39-4.29 4.29zM12.03 7.25c-.15-2.23 1.66-4.07 3.72-4.25.36 2.38-1.92 4.34-3.72 4.25z" />
  </svg>
);

export function LoginPage({
  lang,
  setLang,
  theme,
  toggleTheme,
  onSignedIn,
  initialError = null,
  authCode = null,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
  onSignedIn: (session: Session) => void;
  initialError?: string | null;
  authCode?: string | null;
}) {
  const dark = theme === "dark";

  const [options, setOptions] = useState<AuthOptions | null>(null);
  const [error, setError] = useState<string | null>(initialError);
  const [clerkDone, setClerkDone] = useState(false);

  useEffect(() => {
    let alive = true;
    void authOptions().then((found) => {
      if (alive) setOptions(found);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!authCode) return;
    let alive = true;
    void exchangeAuthCode(authCode).then((result) => {
      if (!alive) return;
      if (result.ok && result.session) {
        onSignedIn(result.session);
        return;
      }
      setError(result.detail === "offline" ? tr("login_offline", lang) : tr("login_provider_error", lang));
    });
    return () => {
      alive = false;
    };
  }, [authCode, lang, onSignedIn]);

  const themeLabel = dark ? tr("theme_to_light", lang) : tr("theme_to_dark", lang);

  async function clerkHandoff(token: string) {
    if (clerkDone) return;
    setClerkDone(true);
    setError(null);
    const result = await exchangeClerkToken(token);
    if (result.ok && result.session) {
      onSignedIn(result.session);
      return;
    }
    setError(
      result.detail === "offline" ? tr("login_offline", lang) : tr("login_provider_error", lang),
    );
  }

  function skipSignIn() {
    onSignedIn(offlineSession());
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "#000",
        color: "#fff",
        fontFamily: "'Inter', -apple-system, sans-serif",
      }}
    >
      {/* Top right language & theme control */}
      <div
        style={{
          position: "absolute",
          top: "1rem",
          right: "1rem",
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <Button
          variant="liquid"
          size="icon"
          onClick={toggleTheme}
          aria-pressed={dark}
          aria-label={themeLabel}
          title={themeLabel}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </Button>

        <Select value={lang} onValueChange={setLang}>
          <SelectTrigger
            className="w-[7.5rem] bg-[#121212]/80 border-[#333] text-white"
            aria-label={tr("nav_language", lang)}
          >
            <SelectValue>{localeOf(lang).native}</SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[70vh] bg-[#121212] border-[#333] text-white">
            {LOCALES.map((l) => (
              <SelectItem key={l.code} value={l.code} lang={l.code}>
                {l.native}
                {l.native === l.english ? "" : ` · ${l.english}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* WebGL Dot canvas background */}
      <DotCanvas />

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background: "radial-gradient(circle at center, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.92) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Center Modal Card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          background: "#121212",
          borderRadius: 16,
          padding: "2.25rem 2rem",
          width: "100%",
          maxWidth: 420,
          boxShadow: "0 12px 48px rgba(0,0,0,0.85)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          border: "1px solid #222",
          margin: "1rem",
        }}
      >
        {/* Emblem / Logo */}
        <div
          style={{
            background: "#111",
            width: 46,
            height: 46,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: "1.15rem",
            marginBottom: "0.85rem",
            border: "1px solid #333",
            color: "#fff",
            letterSpacing: "-0.02em",
          }}
        >
          RA
        </div>

        <h1
          style={{
            fontSize: "1.35rem",
            fontWeight: 600,
            marginBottom: "0.25rem",
            letterSpacing: "-0.025em",
            color: "#fff",
          }}
        >
          {tr("login_title", lang)}
        </h1>
        <p
          style={{
            fontSize: "0.85rem",
            color: "#888",
            marginBottom: "1.25rem",
            lineHeight: 1.5,
            textAlign: "center",
          }}
        >
          {tr("login_sub", lang)}
        </p>

        {error && (
          <Alert variant="destructive" className="mb-4 text-start w-full" role="alert" aria-live="polite">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertTitle>{tr("login_error_title", lang)}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Clerk-designed Login Interface */}
        <div style={{ width: "100%" }}>
          <ClerkSignIn
            config={(options?.clerk ?? null) as ClerkConfig | null}
            lang={lang}
            onSessionToken={(token) => void clerkHandoff(token)}
          >
            {/* Fallback Clerk-style Card when hosted SDK is unconfigured */}
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <form
                onSubmit={(e) => e.preventDefault()}
                style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.65rem" }}
              >
                <input
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    borderRadius: 8,
                    border: "1px solid #333",
                    background: "#000",
                    color: "#fff",
                    fontSize: "0.875rem",
                    outline: "none",
                  }}
                  type="email"
                  placeholder="name@work-email.com"
                  required
                />
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    borderRadius: 6,
                    border: "none",
                    background: "#ededed",
                    color: "#000",
                    fontWeight: 500,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                  }}
                >
                  Continue with Email
                </button>
              </form>

              <div style={{ height: 1, background: "#222", width: "100%", margin: "1rem 0" }} />

              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <button
                  type="button"
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    borderRadius: 6,
                    border: "1px solid #333",
                    background: "transparent",
                    color: "#fff",
                    fontWeight: 500,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                  }}
                >
                  {GoogleIcon} Continue with Google
                </button>
                <button
                  type="button"
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    borderRadius: 6,
                    border: "1px solid #333",
                    background: "transparent",
                    color: "#fff",
                    fontWeight: 500,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                  }}
                >
                  {GitHubIcon} Continue with GitHub
                </button>
                <button
                  type="button"
                  style={{
                    width: "100%",
                    padding: "0.65rem",
                    borderRadius: 6,
                    border: "1px solid #333",
                    background: "transparent",
                    color: "#fff",
                    fontWeight: 500,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                  }}
                >
                  {AppleIcon} Continue with Apple
                </button>
              </div>

              <p className="text-muted-foreground mt-4 text-center text-[0.8rem] leading-relaxed">
                {tr("login_clerk_unconfigured", lang)}
              </p>
            </div>
          </ClerkSignIn>
        </div>

        {/* SKIP Login Button below */}
        <div style={{ width: "100%", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid #222" }}>
          <Button
            variant="liquid"
            className="w-full"
            size="lg"
            onClick={skipSignIn}
          >
            {tr("login_skip", lang)}
          </Button>
          <p

            style={{
              marginTop: "0.5rem",
              fontSize: "0.78rem",
              color: "#666",
              lineHeight: 1.5,
              textAlign: "center",
            }}
          >
            {tr("login_skip_note", lang)}
          </p>
        </div>
      </div>
    </div>
  );
}
