import "./globals.css";
import { ReactNode } from "react";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  UserButton,
  SignInButton,
} from "@clerk/nextjs";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { Metadata } from "next";
import SignedOutPage from "@/components/SignedOutPage";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Power Chess",
  description: "Chess with upgrades",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body>
        <ClerkProvider>
          <ConvexClientProvider>
            <div className="min-h-screen bg-gray-50">
              <header className="sticky top-0 z-40 backdrop-blur-sm bg-white/80 border-b">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Link href="/" className="inline-flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-md text-white font-bold">
                        PC
                      </div>
                      <div className="hidden sm:block">
                        <h1 className="text-lg font-semibold text-slate-800">
                          Power Chess
                        </h1>
                        <p className="text-xs text-slate-500">
                          Schach neu gedacht — Fähigkeiten & Lobbys
                        </p>
                      </div>
                    </Link>
                  </div>

                  <nav className="hidden md:flex items-center gap-3">
                    <Link
                      href="/lobbies"
                      className="text-sm text-slate-600 hover:text-slate-800"
                    >
                      Lobbys
                    </Link>
                    <Link
                      href="/docs"
                      className="text-sm text-slate-600 hover:text-slate-800"
                    >
                      Anleitung
                    </Link>
                    <Link
                      href="/leaderboard"
                      className="text-sm text-slate-600 hover:text-slate-800"
                    >
                      Rangliste
                    </Link>
                  </nav>

                  <div className="flex items-center gap-3">
                    <SignedIn>
                      <UserButton
                        appearance={{
                          elements: { userButtonAvatarBox: "w-9 h-9" },
                        }}
                      />
                    </SignedIn>

                    <SignedOut>
                      <div className="hidden sm:inline-flex">
                        <SignInButton>
                          <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium shadow hover:brightness-95 transition">
                            Anmelden
                          </button>
                        </SignInButton>
                      </div>

                      <div className="sm:hidden">
                        <SignInButton>
                          <button className="px-3 py-1 rounded-md bg-indigo-600 text-white text-sm">
                            Einloggen
                          </button>
                        </SignInButton>
                      </div>
                    </SignedOut>
                  </div>
                </div>
              </header>

              <SignedIn>
                <main className="max-w-5xl mx-auto p-6">{children}</main>
              </SignedIn>

              <SignedOut>
                <SignedOutPage />
              </SignedOut>
            </div>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
