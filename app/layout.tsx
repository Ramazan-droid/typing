import type { Metadata } from "next";
import Header from "@/components/Header";
import "./globals.css";
import "./pages.css";
import { AuthProvider } from "@/components/AuthProvider"

export const metadata: Metadata = {
  title: "Keystroke - typing practice",
  description: "A minimal typing trainer with timed tests and code practice.",
};

// Sets the theme before first paint (saved choice, otherwise the system setting).
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <div className="shell">
            <Header />
            <main className="main">{children}</main>
            <footer className="foot">
              <span>
                <kbd>Esc</kbd> restarts the current test
              </span>
              {/* TODO(firebase): link to history / leaderboard goes here */}
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
