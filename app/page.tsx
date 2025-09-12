"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const createGame = useMutation(api.functions.createGame);
  const games = useQuery(api.functions.listGames);

  async function handleCreate() {
    setError(null);
    if (name.length > 25) {
      setError("Name ist zu lang (max. 25 Zeichen)");
      return;
    }

    setIsCreating(true);
    try {
      const game = await createGame({ name: name || "Friendly Match" });
      if (game) {
        router.push(`/prep/${game}`);
      }
    } catch (e) {
      setError((e as Error).message || "Fehler beim Erstellen");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="mb-6">
        <h2 className="text-3xl font-extrabold text-slate-800">Lobbys</h2>
        <p className="text-sm text-slate-600 mt-1">
          Erstelle ein Spiel oder tritt offenen Partien bei — mit Fähigkeiten
          für extra Spannung.
        </p>
      </header>

      <section className="bg-white p-4 rounded-xl shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Spielname (optional)"
            className="flex-1 min-w-0 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            aria-label="Spielname"
            maxLength={25}
          />

          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white font-semibold shadow hover:brightness-95 transition disabled:opacity-60"
          >
            {isCreating ? (
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="white"
                  strokeWidth="4"
                  strokeOpacity="0.25"
                  fill="none"
                ></circle>
                <path
                  d="M22 12a10 10 0 0 1-10 10"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                ></path>
              </svg>
            ) : null}
            <span>{isCreating ? "Erstelle..." : "Spiel erstellen"}</span>
          </button>
        </div>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <p className="mt-3 text-xs text-slate-500">
          Tip: Wähle einen prägnanten Namen — Freunde finden dich leichter.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-bold mb-3 text-slate-800">Offene Spiele</h3>

        <div className="grid grid-cols-1 gap-3">
          {games === undefined &&
            // loading skeletons
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="p-4 rounded-lg bg-white border border-slate-100 shadow-sm animate-pulse"
              >
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
                <div className="h-3 bg-slate-200 rounded w-1/4"></div>
              </div>
            ))}

          {games && games.length === 0 && (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-600">
                Keine offenen Spiele momentan.
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Erstelle eines oder warte bis andere eine Lobby öffnen.
              </p>
            </div>
          )}

          {games &&
            games.map((g: Doc) => (
              <div
                key={g._id}
                className="p-4 rounded-lg bg-white border border-slate-100 shadow-sm flex items-center justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 flex items-center justify-center rounded-md bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 font-bold">
                      {(g.name || "-").slice(0, 2)}
                    </div>
                    <div className="truncate">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {g.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {g.createdById ? "Privat" : "Offen"} •{" "}
                        {new Date(g._creationTime).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={`/prep/${g._id}`}
                    className="px-3 py-1 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
                  >
                    Beitreten
                  </a>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
