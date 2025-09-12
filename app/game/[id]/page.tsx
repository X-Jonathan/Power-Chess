"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import ChessBoard from "@/components/ChessBoard";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import { abilities } from "@/lib/abilities";
import AbilityCard from "@/components/AbilityCard";
import { IconType } from "@/components/icons";
import Link from "next/link";

export default function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: Id<"games"> }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const gameId = React.use(params).id;
  const resolvedSearchParams = React.use(searchParams);
  const game = useQuery(api.functions.getGame, { id: gameId });
  const makeMove = useMutation(api.functions.makeMove);
  const joinGame = useMutation(api.functions.joinGame);
  const quitGame = useMutation(api.functions.quitGame);
  const UseAbilityMutation = useMutation(api.functions.useAbility);
  const { user } = useUser();

  const [selectedAbility, setSelectedAbility] = useState<string | null>(null);

  // Ausgewählte Fähigkeiten aus URL-Parametern
  const selectedAbilities = [
    resolvedSearchParams.ability1 as string,
    resolvedSearchParams.ability2 as string,
  ].filter(Boolean);

  if (!game || !user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-200 animate-spin"></div>
          <p className="text-sm text-slate-600">Lade Spiel…</p>
          <Link href="/" className="text-xs text-slate-500 underline">
            Zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  const playerColor =
    game.whitePlayerClerkId === user.id
      ? "w"
      : game.blackPlayerClerkId === user.id
        ? "b"
        : null;

  const isPlayersTurn = playerColor === game.turn;

  // Cooldown-Informationen abrufen
  const playerCooldowns = game.abilityCooldowns?.[playerColor || ""] || {};
  const frozenPieces = game.frozenPieces || {};
  const jumpedPieces = game.canJumpedPieces || {};

  async function handleMove(from: string, to: string, promotion?: string) {
    try {
      await makeMove({ gameId: game._id, from, to, promotion });
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function handleJoinGame() {
    await joinGame({ gameId: game._id });
  }

  async function handleQuitGame() {
    await quitGame({ gameId: game._id });
  }

  async function handleUseAbility(square: string) {
    if (!selectedAbility) return;

    try {
      await UseAbilityMutation({
        gameId: game._id,
        abilityId: selectedAbility,
        targetSquare: square,
      });
      setSelectedAbility(null);
    } catch (err) {
      alert((err as Error).message);
    }
  }

  function handleSquareClick(square: string) {
    if (selectedAbility && isPlayersTurn) {
      handleUseAbility(square);
    }
  }

  function getStatusMessage() {
    if (game.status === "waiting") {
      return "Warten auf einen zweiten Spieler...";
    }
    if (game.status === "finished") {
      if (game.winner === "d") return "Unentschieden!";
      const winnerName =
        game.winner === "w" ? game.whitePlayerName : game.blackPlayerName;
      return `Spiel beendet. Gewinner: ${winnerName}`;
    }

    if (selectedAbility) {
      return `Wähle Ziel für ${abilities[selectedAbility]?.name}`;
    }

    const turnColor = game.turn === "w" ? "Weiß" : "Schwarz";
    const playerName =
      game.turn === "w" ? game.whitePlayerName : game.blackPlayerName;
    return `${turnColor} (${playerName}) ist am Zug`;
  }

  // Funktion zum Prüfen ob Fähigkeit auf Cooldown ist
  function isAbilityOnCooldown(abilityId: string): number {
    return playerCooldowns[abilityId] || 0;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Schachbrett */}
        <div className="flex-1 flex items-center justify-center">
          {playerColor ? (
            <ChessBoard
              fen={game.fen}
              playerColor={playerColor}
              onMove={handleMove}
              turn={game.turn as "w" | "b"}
              onSquareClick={handleSquareClick}
              frozenPieces={frozenPieces}
              canJumpedPieces={jumpedPieces}
            />
          ) : (
            <div className="w-full max-w-md aspect-square bg-gray-100 flex items-center justify-center rounded-md">
              <p className="text-lg text-slate-600">Zuschauermodus</p>
            </div>
          )}
        </div>

        {/* Spielinformationen */}
        <aside className="w-full lg:w-80 bg-white p-4 rounded-xl shadow-lg sticky top-24 self-start">
          <h2 className="text-2xl font-bold mb-2 text-gray-800 truncate">
            {game.name}
          </h2>

          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-600">{getStatusMessage()}</div>
            <div className="text-xs text-slate-500">
              ⏱ {game.timeControl || "—"}
            </div>
          </div>

          <div className="space-y-2 text-sm text-gray-600 mb-3">
            <p>
              <span className="font-semibold text-gray-700">Weiß:</span>{" "}
              {game.whitePlayerName || "Wartet..."}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Schwarz:</span>{" "}
              {game.blackPlayerName || "Wartet..."}
            </p>
          </div>

          <div className="flex gap-2 mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                handleQuitGame();
                window.location.href = "/";
              }}
            >
              Verlassen
            </Button>

            {game.status === "waiting" &&
              game.whitePlayerClerkId !== user.id && (
                <Button
                  size="sm"
                  onClick={handleJoinGame}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Beitreten
                </Button>
              )}
          </div>

          {game.status === "inprogress" &&
            playerColor &&
            game.turn === playerColor && (
              <p className="mt-3 text-center text-green-600 font-semibold animate-pulse">
                Du bist am Zug!
              </p>
            )}

          {game.status === "finished" && (
            <Button
              size="sm"
              variant="outline"
              className="mt-4 w-full"
              onClick={() => (window.location.href = "/")}
            >
              Neues Spiel
            </Button>
          )}

          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-700">Schnellinfo</h3>
            <ul className="text-xs text-slate-600 mt-2 space-y-1">
              <li>Fähigkeiten werden vor dem Spiel ausgewählt.</li>
              <li>Cooldowns sind pro Spieler individuell.</li>
              <li>Einige Fähigkeiten betreffen mehrere Felder.</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Kompakte Fähigkeitsauswahl */}
      {game.status === "inprogress" &&
        playerColor &&
        isPlayersTurn &&
        selectedAbilities.length > 0 && (
          <div className="w-full max-w-4xl bg-white p-4 rounded-xl shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-800">Fähigkeiten</h3>
              <div className="text-sm text-slate-500">
                Wähle eine Fähigkeit, dann ein Ziel
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {selectedAbilities.map((abilityId) => {
                const ability = abilities[abilityId];
                if (!ability) return null;

                const cooldown = isAbilityOnCooldown(abilityId);
                const isOnCooldown = cooldown > 0;
                const isSelected = selectedAbility === abilityId;

                return (
                  <AbilityCard
                    key={abilityId}
                    title={ability.name}
                    description={ability.description}
                    cooldown={cooldown > 0 ? cooldown : ability.cooldown}
                    duration={ability.duration || 0}
                    onSelect={() => {
                      if (isOnCooldown) return;
                      if (isSelected) {
                        setSelectedAbility(null);
                      } else {
                        setSelectedAbility(abilityId);
                      }
                    }}
                    isSelected={isSelected}
                    iconType={ability.icon as IconType}
                    iconColor={
                      isOnCooldown ? "text-gray-400" : "text-indigo-500"
                    }
                  />
                );
              })}
            </div>

            {selectedAbility && (
              <div className="mt-3 p-2 bg-indigo-50 rounded-lg border border-indigo-100">
                <p className="text-indigo-800 text-center text-sm">
                  Wähle ein Feld auf dem Brett für{" "}
                  <span className="font-semibold">
                    {abilities[selectedAbility]?.name}
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
    </div>
  );
}
