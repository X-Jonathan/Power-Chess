"use client";

import React from "react";
import { SignInButton } from "@clerk/nextjs";

export default function SignedOutPage(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-white text-slate-800 flex items-center justify-center px-6 py-12">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left: Hero */}
        <section className="space-y-6">
          <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-medium w-max">
            Neu: Fähigkeiten-Modus
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
            Schach mit Freunden —{" "}
            <span className="text-indigo-600">mit einem Twist</span>
          </h1>

          <p className="text-lg text-slate-600 max-w-xl">
            Tritt einer Lobby bei, fordere Freund:innen heraus und setze
            taktische Fähigkeiten ein, die das klassische Schachgefühl spannend
            erweitern — schnell, fair und direkt im Browser.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-indigo-600 text-white font-semibold shadow hover:brightness-95 transition">
              <SignInButton>Anmelden</SignInButton>
            </div>

            <button
              onClick={() => alert("lol")}
              className="ml-0 sm:ml-2 inline-flex items-center justify-center px-5 py-3 rounded-2xl text-sm bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 transition"
            >
              LOL
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 max-w-md">
            <div className="p-3 rounded-lg border border-slate-100 bg-slate-50">
              <p className="text-xs font-semibold text-slate-600">
                Schnelle Lobbys
              </p>
              <p className="text-sm text-slate-700">
                Raum erstellen, Freunde einladen, sofortiges Spiel.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-slate-100 bg-slate-50">
              <p className="text-xs font-semibold text-slate-600">
                Fähigkeiten
              </p>
              <p className="text-sm text-slate-700">
                Einmal pro Partie ein Spielzug mit Spezialeffekt.
              </p>
            </div>
          </div>
        </section>

        {/* Right: Preview / Illustration */}
        <aside className="rounded-2xl p-6 border border-slate-100 bg-gradient-to-br from-white to-indigo-50 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500 font-semibold">
                Live Lobby Vorschau
              </p>
              <h3 className="mt-2 text-lg font-bold text-slate-800">
                Tisch • Blitz 5|0 • 2 Spieler
              </h3>
            </div>
            <div className="text-sm text-slate-500">⏱ 5|0</div>
          </div>

          <div className="mt-4 bg-white rounded-xl border border-slate-100 overflow-hidden shadow-inner">
            {/* Simple board mockup */}
            <div className="grid grid-cols-8 gap-0 w-full aspect-square max-w-md mx-auto">
              {Array.from({ length: 64 }).map((_, i) => {
                const row = Math.floor(i / 8);
                const col = i % 8;
                const isLight = (row + col) % 2 === 0;
                return (
                  <div
                    key={i}
                    className={`w-full h-12 sm:h-16 flex items-center justify-center ${isLight ? "bg-slate-50" : "bg-slate-200"}`}
                  >
                    {/* Simple indicator for pieces / abilities */}
                    {i === 27 && (
                      <div className="text-2xl font-semibold text-indigo-600">
                        ♟︎
                      </div>
                    )}
                    {i === 36 && (
                      <div className="text-2xl font-semibold text-slate-800">
                        ♚
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="p-2 rounded-lg bg-white border border-slate-100 text-center text-xs">
              Fähigkeit: Zeitstopp
            </div>
            <div className="p-2 rounded-lg bg-white border border-slate-100 text-center text-xs">
              Fähigkeit: Teleport
            </div>
            <div className="p-2 rounded-lg bg-white border border-slate-100 text-center text-xs">
              Fähigkeit: Schutzschild
            </div>
          </div>

          <div className="mt-5 text-sm text-slate-600">
            Tritt Lobbys bei oder erstelle deine eigene — die Fähigkeiten werden
            vor Spielbeginn ausgewählt und sorgen so für frische, strategische
            Möglichkeiten.
          </div>
        </aside>

        {/* Full width footer notes */}
        <div className="lg:col-span-2 mt-4 text-sm text-slate-500">
          <span className="mr-4">Datenschutz • Nutzungsbedingungen</span>
          <span className="mr-4">•</span>
          <span>
            Benutze deine existierende Anmeldung (z. B. Google, GitHub) oder
            teste die Demo-Lobby.
          </span>
        </div>
      </div>
    </main>
  );
}
