"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePeerAuth } from "@/context/PeerAuthContext";
import { Heart, Loader2, AlertCircle, Mail, Lock } from "lucide-react";

export default function PeerLoginPage() {
  const { login, authenticated, loading } = usePeerAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && authenticated) {
      router.replace("/peer/dashboard");
    }
  }, [loading, authenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  // Prevent flashing login screen if authenticated
  if (authenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setSubmitting(true);
    setError("");
    const success = await login(email, password);
    setSubmitting(false);

    if (success) {
      router.push("/peer/dashboard");
    } else {
      setError("Access denied. Please check your credentials.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl" />

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
          <div className="text-center lg:text-left space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mx-auto lg:mx-0">
              <Heart size={28} className="text-primary" />
            </div>
            <h1 className="text-4xl font-semibold text-foreground">
              Peer Login
            </h1>
            <p className="text-muted-foreground max-w-md">
              Sign in to your peer support dashboard
            </p>
            <p className="text-xs text-muted-foreground max-w-md">
              Peer accounts are created by administrators. If you don't have an
              account, contact your program coordinator.
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl shadow-md p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
                  <AlertCircle
                    size={16}
                    className="text-destructive flex-shrink-0 mt-0.5"
                  />
                  <p className="text-sm text-foreground">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Mail size={14} className="text-muted-foreground" />
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="peer@example.com"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Lock size={14} className="text-muted-foreground" />
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !email.trim() || !password.trim()}
                className="w-full py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
