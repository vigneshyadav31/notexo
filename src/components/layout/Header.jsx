"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { FileText, Menu, X, LogOut, LayoutDashboard, Shield } from "lucide-react";
import Image from "next/image";

export default function Header() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-normal ${scrolled
          ? "bg-surface/80 backdrop-blur-xl border-b border-border-default shadow-xs"
          : "bg-surface/60 backdrop-blur-md"
        }`}
    >
      <div className="max-w-page mx-auto flex items-center justify-between px-5 py-3 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image src="/favicon-512x512.png" alt="Notexo" width={32} height={32} />
          <span
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-800 group-hover:text-zinc-600 transition-colors" >
            Smart Notes
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/about">About</NavLink>
        </nav>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-2">
          {session ? (
            <>
              <span className="text-sm text-text-secondary mr-1">
                @{session.user.username}
              </span>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-text-primary bg-hover rounded-md hover:bg-muted-bg transition-colors duration-fast"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              {session.user.isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-accent bg-accent-light rounded-md hover:bg-accent/10 transition-colors duration-fast"
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-md hover:bg-hover transition-colors duration-fast"
                suppressHydrationWarning
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-md hover:bg-hover transition-colors duration-fast"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-md hover:bg-hover transition-colors duration-fast"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          suppressHydrationWarning
        >
          {mobileOpen ? (
            <X className="w-5 h-5 text-text-primary" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5 text-text-primary" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Nav Overlay */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="md:hidden border-t border-border-default bg-surface/95 backdrop-blur-xl"
        >
          <div className="px-5 py-4 flex flex-col gap-1">
            <MobileNavLink href="/" onClick={() => setMobileOpen(false)}>
              Home
            </MobileNavLink>
            <MobileNavLink href="/about" onClick={() => setMobileOpen(false)}>
              About
            </MobileNavLink>
            {session && (
              <MobileNavLink
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </MobileNavLink>
            )}
            {session ? (
              <>
                <div className="border-t border-border-default my-2" />
                <div className="px-3 py-2 text-sm text-text-secondary">
                  Signed in as <span className="font-medium text-text-primary">@{session.user.username}</span>
                </div>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-error rounded-md hover:bg-error-light transition-colors duration-fast text-left w-full"
                >
                  <LogOut className="w-4 h-4" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-border-default my-2" />
                <MobileNavLink href="/login" onClick={() => setMobileOpen(false)}>
                  Log in
                </MobileNavLink>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast mt-1"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

function NavLink({ href, children }) {
  return (
    <Link
      href={href}
      className="px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary rounded-md hover:bg-hover transition-colors duration-fast"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ href, children, onClick }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-text-primary rounded-md hover:bg-hover transition-colors duration-fast"
    >
      {children}
    </Link>
  );
}
