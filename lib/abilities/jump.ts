import { Chess } from "chess.js";
import { Game } from "../types";
import { Ability } from "./types";

export const jump: Ability = {
  id: "jump",
  name: "Jump",
  description: "If put on enemy piece you can jump over it",
  cooldown: 4,
  duration: 1,
  icon: "lightning",
  apply: (game, context) => {
    if (!context.targetSquare) {
      throw new Error("Target square is required for Jump.");
    }

    // Konvertiere Schachnotation zu Array-Indizes
    const file = context.targetSquare.charCodeAt(0) - 97; // a=0, b=1, ..., h=7
    const rank = 8 - parseInt(context.targetSquare[1]); // 1=7, 2=6, ..., 8=0

    // Entferne Figur vom Brett
    if (new Chess(game.fen as unknown as string).board()[rank][file] === null) {
      throw new Error("A piece on target square is required for Jump");
    }

    const opponentColor = context.playerColor === "w" ? "b" : "w";
    const newCanJumpedPieces = {
      ...game.canJumpedPieces,
      [`${opponentColor}-${context.targetSquare}`]: jump.duration,
    };

    return {
      canJumpedPieces: newCanJumpedPieces,
    } as Partial<Game>;
  },
};
