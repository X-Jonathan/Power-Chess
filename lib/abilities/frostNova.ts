// lib/abilities/frostNova.ts
import { Ability } from "./types";
import { get3x3Area } from "../chessEngine";
import { Game } from "../types";

export const frostNova: Ability = {
  id: "frost-nova",
  name: "Frost Nova",
  description: "Freezes all enemy pieces in a 3x3 area for 2 rounds.",
  cooldown: 7,
  duration: 2,
  icon: "snowflake",
  apply: (game, context) => {
    if (!context.targetSquare) {
      throw new Error("Target square is required for Frost Nova.");
    }

    const frozenSquares = get3x3Area(context.targetSquare);
    const opponentColor = context.playerColor === "w" ? "b" : "w";
    const currentFrozenPieces = game.frozenPieces || {};
    const newFrozenPieces = { ...currentFrozenPieces };

    frozenSquares.forEach((square) => {
      // @ts-expect-error Da es funktioniert
      newFrozenPieces[`${opponentColor}-${square}`] = frostNova.duration; // 2 rounds
    });

    return {
      frozenPieces: newFrozenPieces,
    } as Partial<Game>;
  },
};
