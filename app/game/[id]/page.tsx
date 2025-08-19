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
      <div className="flex items-center justify-center h-screen">Laden...</div>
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
    <div className="container mx-auto p-4 flex flex-col items-center justify-center gap-6">
      <div className="flex flex-col lg:flex-row items-center justify-center gap-6 w-full">
        {/* Schachbrett */}
        <div className="flex-grow flex items-center justify-center">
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
            <div className="w-[400px] h-[400px] bg-gray-200 flex items-center justify-center rounded-md">
              <p className="text-lg">Zuschauermodus</p>
            </div>
          )}
        </div>

        {/* Spielinformationen */}
        <div className="w-full lg:w-80 bg-white p-4 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-3 text-gray-800 truncate">
            {game.name}
          </h2>
          <div className="space-y-2 text-sm text-gray-600">
            <p>
              <span className="font-semibold text-gray-700">Status:</span>{" "}
              <span className="text-sm">{getStatusMessage()}</span>
            </p>
            <p>
              <span className="font-semibold text-gray-700">Weiß:</span>{" "}
              {game.whitePlayerName || "Wartet..."}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Schwarz:</span>{" "}
              {game.blackPlayerName || "Wartet..."}
            </p>
          </div>

          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                handleQuitGame();
                window.location.href = "/";
              }}
            >
              Quit
            </Button>

            {game.status === "waiting" &&
              game.whitePlayerClerkId !== user.id && (
                <Button
                  size="sm"
                  onClick={handleJoinGame}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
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
              onClick={() => {
                window.location.href = "/";
              }}
            >
              Neues Spiel
            </Button>
          )}
        </div>
      </div>

      {/* Kompakte Fähigkeitsauswahl */}
      {game.status === "inprogress" &&
        playerColor &&
        isPlayersTurn &&
        selectedAbilities.length > 0 && (
          <div className="w-full max-w-4xl bg-white p-4 rounded-xl shadow-lg">
            <h3 className="text-lg font-bold mb-3 text-gray-800">
              Fähigkeiten
            </h3>
            <div className="flex flex-wrap gap-2 justify-center">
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
                    iconColor={isOnCooldown ? "text-gray-500" : "text-blue-400"}
                  />
                );
              })}
            </div>

            {selectedAbility && (
              <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-blue-800 text-center text-sm">
                  Wähle Ziel auf dem Brett für{" "}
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
