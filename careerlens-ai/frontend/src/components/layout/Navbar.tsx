"use client";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";

export function Navbar() {
  const { user, logout } = useAuthStore();
  return (
    <nav className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-primary">CareerLens <span className="text-foreground">AI</span></Link>
        <div className="flex items-center gap-6 text-sm">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
              <Link href="/market" className="hover:text-primary transition-colors">Market</Link>
              <Link href="/tracker" className="hover:text-primary transition-colors">Tracker</Link>
              <button onClick={logout} className="text-muted-foreground hover:text-destructive transition-colors">Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:text-primary transition-colors">Sign In</Link>
              <Link href="/auth/register" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
