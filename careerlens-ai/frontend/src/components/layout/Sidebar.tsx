"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  TrendingUp,
  Briefcase,
  Settings,
  LogOut,
  Sparkles,
  ChevronLeft,
  Crown,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard", label: "My Resumes", icon: FileText, match: "/resumes" },
  { href: "/market", label: "Market Intel", icon: TrendingUp },
  { href: "/tracker", label: "Job Tracker", icon: Briefcase },
  { href: "/dashboard", label: "Settings", icon: Settings, match: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("cl_access_token");
    localStorage.removeItem("cl_refresh_token");
    logout();
    router.push("/auth/login");
  };

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col border-r border-cl-border bg-surface transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-cl-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-lg tracking-tight">
            CareerLens
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "ml-auto text-cl-muted hover:text-foreground transition-colors",
            collapsed && "ml-0"
          )}
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn("w-4 h-4 transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname === item.match;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-cl-primary/10 text-cl-primary"
                  : "text-cl-muted hover:text-foreground hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-cl-primary")} />
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cl-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade to Pro */}
      {!collapsed && user?.plan === "free" && (
        <div className="mx-3 mb-3 p-4 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-4 h-4 text-cl-warning" />
            <span className="text-sm font-semibold">Upgrade to Pro</span>
          </div>
          <p className="text-xs text-cl-muted mb-3">
            Unlimited analyses, priority support, and more.
          </p>
          <button className="w-full py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 transition-all">
            Upgrade Now
          </button>
        </div>
      )}

      {/* User profile + logout */}
      <div className="border-t border-cl-border px-3 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
              <p className="text-xs text-cl-muted truncate">{user?.plan || "free"} plan</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-cl-muted hover:text-cl-danger transition-colors"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
