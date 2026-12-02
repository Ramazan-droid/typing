"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthProvider";



const LINKS = [
  { href: "/", label: "Home" },
  { href: "/practice", label: "Typing" },
  { href: "/code", label: "Code" },
  { href: "/learn", label: "Learn" },
];

export default function Header() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <header className="top">
      <Link href="/" className="brand">
        keystroke
      </Link>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={pathname === l.href ? "on" : ""}>
            {l.label}
          </Link>
        ))}
      </nav>
      {/* TODO(firebase): sign-in / account menu goes here */}
      <div className="acct">
        {user ? (
          <button className="ghost-btn" onClick={signOut} title={user.email ?? ""}>Sign out</button>
        ) : (
          <Link href="/login" className="ghost-btn">Sign in</Link>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
