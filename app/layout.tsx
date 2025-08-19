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
              <header className="p-4 border-b bg-white">
                <div className="max-w-5xl mx-auto flex justify-between items-center">
                  <h1 className="text-xl font-semibold">Convex Chess (MVP)</h1>
                  <div>
                    <SignedIn>
                      <UserButton />
                    </SignedIn>
                    <SignedOut>
                      <div className="px-3 py-1 rounded bg-blue-600 text-white">
                        <SignInButton></SignInButton>
                      </div>
                    </SignedOut>
                  </div>
                </div>
              </header>
              <SignedIn>
                <main className="max-w-5xl mx-auto p-6">{children}</main>
              </SignedIn>
              <SignedOut>
                <h2>Melde dich an um fortzufahren</h2>
              </SignedOut>
            </div>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
