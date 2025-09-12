// lib/abilities/fireball.ts
import { Chess, Color, PieceSymbol, Square } from "chess.js";
import { Ability } from "./types";
import { Game } from "../types";

export const fireball: Ability = {
  id: "fireball",
  name: "Fireball",
  description: "Destroys a piece on the target square.",
  cooldown: 5,
  icon: "fire",
  apply: (game, context) => {
    if (!context.targetSquare) {
      throw new Error("Target square is required for Fireball.");
    }

    try {
      const newFen = removePieceFromFen(game, context.targetSquare as Square);

      return {
        fen: newFen,
      } as unknown as Partial<Game>;
    } catch (error) {
      console.error("Error applying Fireball:", error);
      throw new Error((error as Error).message);
    }
  },
};

// Hilfsfunktion zum Entfernen einer Figur aus FEN
function removePieceFromFen(game: Game, square: Square): string {
  const chess = new Chess(game.fen as unknown as string);
  const board = chess.board();

  // Konvertiere Schachnotation zu Array-Indizes
  const file = square.charCodeAt(0) - 97; // a=0, b=1, ..., h=7
  const rank = 8 - parseInt(square[1]); // 1=7, 2=6, ..., 8=0

  if (board[rank][file]?.color === (game.turn as unknown as Color)) {
    throw new Error("Can not do Fireball on own Pieces");
  }

  if (board[rank][file]?.type === "k") {
    throw new Error("Can not do Fireball on a king");
  }

  // Entferne Figur vom Brett
  board[rank][file] = null;

  // Erstelle neues FEN
  return boardToFullFen(board, game.fen as unknown as string);
}

function boardToFullFen(
  board: ({
    square: Square;
    type: PieceSymbol;
    color: Color;
  } | null)[][],
  originalFen: string
): string {
  let fen = "";

  // Erstelle Brett-Teil des FEN
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const piece = board[r][f];
      if (piece === null) {
        empty++;
      } else {
        if (empty > 0) {
          fen += empty;
          empty = 0;
        }
        const pieceChar = piece.type.toUpperCase();
        fen += piece.color === "w" ? pieceChar : pieceChar.toLowerCase();
      }
    }
    if (empty > 0) {
      fen += empty;
    }
    if (r < 7) fen += "/";
  }

  // Füge restliche FEN-Teile hinzu (Zug, Rochade, en passant, etc.)
  const fenParts = originalFen.split(" ");
  return `${fen} ${fenParts[1]} ${fenParts[2]} ${fenParts[3]} ${fenParts[4]} ${fenParts[5]}`;
}
