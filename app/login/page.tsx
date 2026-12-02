"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
};

export default function LoginPage() {
  const { signIn, signUp, signInGoogle } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      router.push("/practice");
    } catch (e: any) {
      setError(MESSAGES[e?.code] ?? "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <h1>{mode === "in" ? "Sign in" : "Create account"}</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="primary" disabled={busy || !email || !password} onClick={() => run(() => (mode === "in" ? signIn(email, password) : signUp(email, password)))}>
        {mode === "in" ? "Sign in" : "Create account"}
      </button>
      <button className="ghost-btn" disabled={busy} onClick={() => run(signInGoogle)}>Continue with Google</button>
      <button className="link" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "No account yet? Create one" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}