"use client";

import { useState } from "react";
import { ChevronRight, User, Lock, ArrowLeft, Info } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

interface SignupScreenProps {
  onBack: () => void;
  onLoginClick: () => void;
}

export function SignupScreen({ onBack, onLoginClick }: SignupScreenProps) {
  const { signup } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      await signup({ username, password });
    } catch (err: any) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-background relative overflow-hidden">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl pointer-events-none" />

      <button
        onClick={onBack}
        className="absolute top-6 left-6 p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground z-20"
      >
        <ArrowLeft size={24} />
      </button>

      <div className="w-full max-w-md space-y-8 z-10 animate-fade-in">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold text-foreground tracking-tight">
            Create Account
          </h1>
          <p className="text-muted-foreground">
            Start your anonymous journey today
          </p>
        </div>

        {/* Anonymous Identity Advisory */}
        <div className="bg-primary/5 border border-primary/10 p-4 rounded-xl flex gap-3 text-sm text-primary-foreground/80 bg-primary/10">
          <div className="text-primary mt-0.5 shrink-0">
            <Info size={18} />
          </div>
          <p className="text-foreground/80 leading-snug">
            <span className="font-semibold text-primary">Identity Safety:</span>{" "}
            Please choose a username that doesn&apos;t reveal your real identity.
            This helps keep you anonymous in our community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground">
                <User size={18} />
              </div>
              <input
                type="text"
                placeholder="Choose Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 bg-white border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                required
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground">
                <Lock size={18} />
              </div>
              <input
                type="password"
                placeholder="Create Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 bg-white border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                required
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground">
                <Lock size={18} />
              </div>
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 bg-white border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-destructive text-sm text-center px-2 animate-fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 mt-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ChevronRight size={20} />}
          </button>
        </form>

        <div className="text-center space-y-6 pt-2">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <button
              onClick={onLoginClick}
              className="text-primary font-semibold hover:underline"
            >
              Sign in
            </button>
          </p>

          <div className="flex flex-col items-center gap-3 pt-4 border-t border-border/50">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
              Support Staff Portals
            </p>
            <div className="flex gap-4 text-xs">
              <Link
                href="/counselor/login"
                className="px-4 py-2 rounded-lg bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all border border-border/30"
              >
                Counselor Portal
              </Link>
              <Link
                href="/peer/login"
                className="px-4 py-2 rounded-lg bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all border border-border/30"
              >
                Peer Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
