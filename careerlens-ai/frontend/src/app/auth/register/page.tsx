"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/api";

function PasswordStrength({ password }: { password: string }) {
  const getStrength = (pw: string): number => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^a-zA-Z0-9]/.test(pw)) s++;
    return s;
  };
  const strength = getStrength(password);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "bg-cl-danger", "bg-cl-warning", "bg-cl-primary", "bg-cl-success"];

  if (!password) return null;
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i <= strength ? colors[strength] : "bg-cl-border"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs ${strength >= 3 ? "text-cl-success" : strength >= 2 ? "text-cl-warning" : "text-cl-danger"}`}>
        {labels[strength]}
      </p>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch("password", "");

  const onSubmit = async (data: RegisterInput) => {
    try {
      const res = await api.post("/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
      });
      const { user, access, refresh } = res.data.data;
      setUser(user);
      setToken(access);
      localStorage.setItem("cl_access_token", access);
      localStorage.setItem("cl_refresh_token", refresh);
      toast.success("Account created! Welcome to CareerLens AI.");
      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — animated gradient + branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-cl-bg items-center justify-center">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: "2s" }} />
        </div>
        <div className="relative z-10 max-w-md px-12 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-display font-bold">CareerLens AI</h2>
          </div>
          <h3 className="text-4xl font-display font-bold leading-tight">
            Your resume,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
              supercharged
            </span>{" "}
            with AI intelligence.
          </h3>
          <p className="text-cl-muted text-lg leading-relaxed">
            Get a real-time ATS score, identify skill gaps, and receive AI-powered
            suggestions backed by live job market data.
          </p>
          <div className="flex items-center gap-6 text-sm text-cl-muted pt-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cl-success" />
              Free to start
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cl-primary" />
              3 free analyses
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-cl-bg">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold">Create your account</h1>
            <p className="text-cl-muted">Start analysing your resume in under 2 minutes.</p>
          </div>

          {/* Google OAuth placeholder */}
          <button
            disabled
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-cl-border bg-surface text-cl-muted text-sm font-medium cursor-not-allowed opacity-60"
            aria-label="Google sign-in coming soon"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google — Coming Soon
          </button>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-cl-border" />
            <span className="text-xs text-cl-muted uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-cl-border" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <label htmlFor="register-name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                placeholder="John Doe"
                {...register("name")}
                className="w-full px-4 py-3 rounded-xl bg-surface border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 focus:border-cl-primary transition-all"
              />
              {errors.name && <p className="text-xs text-cl-danger">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="register-email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                placeholder="john@example.com"
                {...register("email")}
                className="w-full px-4 py-3 rounded-xl bg-surface border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 focus:border-cl-primary transition-all"
              />
              {errors.email && <p className="text-xs text-cl-danger">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label htmlFor="register-password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  {...register("password")}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-surface border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 focus:border-cl-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cl-muted hover:text-foreground transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-cl-danger">{errors.password.message}</p>}
              <PasswordStrength password={passwordValue} />
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label htmlFor="register-confirm" className="text-sm font-medium text-foreground">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="register-confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter your password"
                  {...register("confirmPassword")}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-surface border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 focus:border-cl-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cl-muted hover:text-foreground transition-colors"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-cl-danger">{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-6 py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-cl-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-cl-primary hover:text-indigo-400 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
