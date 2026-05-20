"use client";

import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/theme-selector";
import { AlertBanner } from "@/components/ui/alert-banner";
import { LoadingButton } from "@/components/ui/loading-button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageVariant, setMessageVariant] = useState<
    "success" | "error" | "info"
  >("info");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setMessageVariant("error");
          setMessage(error.message);
          return;
        }
        setMessageVariant("success");
        setMessage(
          "Check your email to confirm your account (if your project requires it). You can try signing in next.",
        );
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessageVariant("error");
        setMessage(error.message);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero min-h-screen bg-gradient-to-br from-base-200 via-base-100 to-base-300">
      <div className="hero-content flex-col lg:flex-row-reverse gap-10 w-full max-w-5xl px-4 py-12">
        <div className="text-center lg:text-left flex-1 space-y-4 animate-page-enter">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            Your live music diary
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Concert Cost Tracker
          </h1>
          <p className="text-lg text-base-content/80 max-w-md mx-auto lg:mx-0">
            Remember the show, the vibe, and what it really cost — then see
            charts that make sense of your concert spending.
          </p>
          <ul className="text-sm text-base-content/70 space-y-1 max-w-md mx-auto lg:mx-0 list-inside list-disc text-left">
            <li>Sign up once — your concerts stay private to you.</li>
            <li>Add costs and a fun score after each show.</li>
            <li>Open the dashboard for totals and charts.</li>
          </ul>
          <div className="pt-2 flex justify-center lg:justify-start">
            <ThemeSelector className="max-w-[14rem]" />
          </div>
        </div>

        <div className="card bg-base-100/95 backdrop-blur-sm shadow-2xl w-full max-w-md shrink-0 border border-base-300/60 rounded-2xl animate-page-enter">
          <div className="card-body gap-4">
            <div role="tablist" className="tabs tabs-boxed w-full">
              <button
                type="button"
                role="tab"
                className={`tab flex-1 ${mode === "signin" ? "tab-active" : ""}`}
                onClick={() => {
                  setMode("signin");
                  setMessage(null);
                }}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                className={`tab flex-1 ${mode === "signup" ? "tab-active" : ""}`}
                onClick={() => {
                  setMode("signup");
                  setMessage(null);
                }}
              >
                Create account
              </button>
            </div>

            <h2 className="card-title justify-center text-2xl">
              {mode === "signin" ? "Welcome back" : "Join the party"}
            </h2>
            <p className="text-center text-sm text-base-content/70">
              {mode === "signin"
                ? "Enter the email and password you used when you signed up."
                : "Pick an email and a password you will remember."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 w-full">
              <div className="grid grid-cols-[minmax(7.5rem,auto)_1fr] gap-x-4 gap-y-3 items-center w-full">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="input input-bordered w-full min-w-0 col-start-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />

                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  required
                  minLength={6}
                  className="input input-bordered w-full min-w-0 col-start-2"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>

              {message && (
                <AlertBanner variant={messageVariant}>{message}</AlertBanner>
              )}

              <LoadingButton
                type="submit"
                loading={loading}
                className="btn-block w-full"
              >
                {mode === "signin" ? "Log in" : "Create account"}
              </LoadingButton>
            </form>

            <p className="text-xs text-center text-base-content/50">
              By continuing you agree this is a personal learning project. Never
              share your password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
