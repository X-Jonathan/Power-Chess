// lib/chessEngine.ts
import { Chess, Square, Color, Move, PieceSymbol } from "chess.js";

// Type definitions for custom rules
export interface GameState {
  fen: string;
  turn: Color;
  isGameOver: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
}

export interface MoveResult extends GameState {
  move?: Move;
  capturedPiece?: string;
}

// Interface für Frozen-Pieces aus dem Backend
export interface FrozenPieces {
  [key: string]: number; // z.B. "w-e4": 2 (Weiß auf e4 ist 2 Runden eingefroren)
}

export interface CanJumpedPieces {
  [key: string]: number; // z.B. "b-e4": 1 (Schwarz auf e4 kann übersprungen werden)
}

// Main Chess Engine class
class ChessEngine {
  // Get initial FEN position
  initialFEN(): string {
    return new Chess().fen();
  }

  // Get possible moves for a square (mit Frozen-Pieces und CanJumped Support)
  getPossibleMoves(
    fen: string,
    square: Square,
    frozenPieces?: FrozenPieces,
    canJumpedPieces?: CanJumpedPieces
  ): Square[] {
    const chess = new Chess(fen);
    const piece = chess.get(square);

    if (!piece) {
      return [];
    }

    // Prüfe ob das Piece eingefroren ist
    if (frozenPieces && frozenPieces[`${piece.color}-${square}`] > 0) {
      return []; // Eingefrorene Pieces können nicht bewegt werden
    }

    // Get base moves from chess.js
    const moves = chess.moves({ square, verbose: true });
    let possibleSquares = moves.map((move) => move.to as Square);

    // Wenn CanJumpedPieces aktiv sind, erweitere die möglichen Züge
    if (canJumpedPieces) {
      const extendedMoves = this.getExtendedMoves(
        chess,
        square,
        canJumpedPieces
      );
      // Verwende Set um Duplikate zu entfernen
      const allMoves = [...possibleSquares, ...extendedMoves];
      possibleSquares = [...new Set(allMoves)];
    }

    return possibleSquares;
  }

  // Erweiterte Züge für CanJumpedPieces
  private getExtendedMoves(
    chess: Chess,
    square: Square,
    canJumpedPieces: CanJumpedPieces
  ): Square[] {
    const piece = chess.get(square);
    if (!piece) return [];

    const extendedMoves: Square[] = [];
    const opponentColor = piece.color === "w" ? "b" : "w";

    // Richtungen für verschiedene Figuren
    const directions: { [key: string]: [number, number][] } = {
      // Turm und Dame - gerade Linien
      r: [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ],
      // Läufer und Dame - Diagonalen
      b: [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ],
      // König - alle Richtungen (ein Feld)
      k: [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ],
    };

    // Bestimme die Richtungen basierend auf der Figurenart
    let pieceDirections: [number, number][] = [];
    switch (piece.type) {
      case "r": // Turm
        pieceDirections = directions.r;
        break;
      case "b": // Läufer
        pieceDirections = directions.b;
        break;
      case "q": // Dame
        pieceDirections = [...directions.r, ...directions.b];
        break;
      case "k": // König
        pieceDirections = directions.k;
        break;
      default:
        return []; // Andere Figuren (Bauer, Springer) haben keine extended moves
    }

    // Für jede Richtung prüfe auf CanJumpedPieces
    for (const [dx, dy] of pieceDirections) {
      const file = square.charCodeAt(0) - 97; // a=0, b=1, ..., h=7
      const rank = 8 - parseInt(square[1]); // 1=7, 2=6, ..., 8=0

      // Gehe in die Richtung bis zum Brett-Ende
      for (let i = 1; i < 8; i++) {
        const newFile = file + dx * i;
        const newRank = rank + dy * i;

        // Prüfe ob wir noch im Brett sind
        if (newFile < 0 || newFile > 7 || newRank < 0 || newRank > 7) {
          break;
        }

        const newSquare = String.fromCharCode(newFile + 97) + (8 - newRank);
        const targetPiece = chess.get(newSquare as Square);

        // Wenn es eine Figur ist
        if (targetPiece) {
          // Prüfe ob es ein CanJumpedPiece ist
          if (
            targetPiece.color === opponentColor &&
            canJumpedPieces[`${targetPiece.color}-${newSquare}`] > 0
          ) {
            // CanJumpedPiece gefunden - alle Felder dahinter sind erreichbar
            for (let j = i + 1; j < 8; j++) {
              const jumpFile = file + dx * j;
              const jumpRank = rank + dy * j;

              if (
                jumpFile < 0 ||
                jumpFile > 7 ||
                jumpRank < 0 ||
                jumpRank > 7
              ) {
                break;
              }

              const jumpSquare =
                String.fromCharCode(jumpFile + 97) + (8 - jumpRank);
              const jumpPiece = chess.get(jumpSquare as Square);

              if (!jumpPiece) {
                // Freies Feld - kann erreicht werden
                extendedMoves.push(jumpSquare as Square);
              } else if (jumpPiece.color === opponentColor) {
                // Gegnerische Figur - kann geschlagen werden
                extendedMoves.push(jumpSquare as Square);
                break; // Danach stoppen
              } else {
                // Eigene Figur - stoppen
                break;
              }
            }
          }
          break; // Bei jeder Figur stoppen (außer CanJumped wurde behandelt)
        }
      }
    }

    return extendedMoves;
  }

  // Check if a move is legal (mit Frozen-Pieces und CanJumped Support)
  isLegalMove(
    fen: string,
    from: string,
    to: string,
    promotion?: string,
    frozenPieces?: FrozenPieces,
    canJumpedPieces?: CanJumpedPieces
  ): boolean {
    const chess = new Chess(fen);
    const piece = chess.get(from as Square);

    if (!piece) {
      return false;
    }

    // Prüfe ob das Piece eingefroren ist
    if (frozenPieces && frozenPieces[`${piece.color}-${from}`] > 0) {
      return false; // Eingefrorene Pieces können nicht bewegt werden
    }

    // Prüfe ob es ein normaler legaler Zug ist
    try {
      const testChess = new Chess(fen);
      const move = testChess.move({ from, to, promotion });
      if (move) return true;
    } catch {
      // Nicht legaler Standardzug - das ist ok, wir prüfen extended moves
    }

    // Prüfe ob es ein CanJumped-Zug ist
    if (canJumpedPieces) {
      const possibleMoves = this.getPossibleMoves(
        fen,
        from as Square,
        frozenPieces,
        canJumpedPieces
      );
      return possibleMoves.includes(to as Square);
    }

    return false;
  }

  // Apply a move and return new game state (erweitert für CanJumpedPieces)
  applyMove(
    fen: string,
    from: string,
    to: string,
    promotion?: string,
    frozenPieces?: FrozenPieces,
    canJumpedPieces?: CanJumpedPieces
  ): GameState {
    const chess = new Chess(fen);
    const piece = chess.get(from as Square);

    if (!piece) {
      throw new Error(`No piece on square ${from}`);
    }

    // Prüfe ob das Piece eingefroren ist
    if (frozenPieces && frozenPieces[`${piece.color}-${from}`] > 0) {
      throw new Error(`Piece on ${from} is frozen and cannot move`);
    }

    // Prüfe ob es ein normaler legaler Zug ist
    try {
      const moveResult = chess.move({ from, to, promotion });
      if (moveResult) {
        return {
          fen: chess.fen(),
          turn: chess.turn(),
          isGameOver: chess.isGameOver(),
          isCheckmate: chess.isCheckmate(),
          isDraw: chess.isDraw(),
          isStalemate: chess.isStalemate(),
        };
      }
    } catch {
      // Nicht legaler Standardzug - prüfe extended moves
    }

    // Prüfe ob es ein CanJumped-Zug ist
    if (canJumpedPieces) {
      const possibleMoves = this.getPossibleMoves(
        fen,
        from as Square,
        frozenPieces,
        canJumpedPieces
      );
      if (possibleMoves.includes(to as Square)) {
        // Führe den CanJumped-Zug manuell aus
        return this.applyExtendedMove(chess, from, to, promotion);
      }
    }

    throw new Error(`Illegal move: ${from} to ${to}`);
  }

  // Manuelle Ausführung von CanJumped-Zügen
  private applyExtendedMove(
    chess: Chess,
    from: string,
    to: string,
    promotion: string | undefined
  ): GameState {
    // Erstelle eine manuelle Kopie des Bretts
    const originalBoard = chess.board();
    const newBoard = originalBoard.map((row) => [...row]);

    // Konvertiere Koordinaten
    const fromFile = from.charCodeAt(0) - 97;
    const fromRank = 8 - parseInt(from[1]);
    const toFile = to.charCodeAt(0) - 97;
    const toRank = 8 - parseInt(to[1]);

    // Hole die bewegende Figur
    const movingPiece = newBoard[fromRank][fromFile];
    if (!movingPiece) {
      throw new Error(`No piece on ${from}`);
    }

    // Entferne die Figur vom Startfeld
    newBoard[fromRank][fromFile] = null;

    // Behandle Bauernumwandlung
    if (movingPiece.type === "p" && promotion) {
      const promotedPiece = {
        square: movingPiece.square,
        type: promotion as PieceSymbol,
        color: movingPiece.color,
      };
      newBoard[toRank][toFile] = promotedPiece;
    } else {
      // Setze die Figur auf das Zielfeld
      newBoard[toRank][toFile] = movingPiece;
    }

    // Erstelle neues FEN
    const newFen = this.boardToFen(
      newBoard,
      chess.turn() === "w" ? "b" : "w", // Wechsle die Zugfarbe
      chess
    );

    // Erstelle neuen Chess-State für Validierung
    try {
      const newChess = new Chess(newFen);

      return {
        fen: newChess.fen(),
        turn: newChess.turn(),
        isGameOver: newChess.isGameOver(),
        isCheckmate: newChess.isCheckmate(),
        isDraw: newChess.isDraw(),
        isStalemate: newChess.isStalemate(),
      };
    } catch (error) {
      throw new Error(`Invalid position after extended move: ${error}`);
    }
  }

  // Verbesserte FEN-Erstellung
  private boardToFen(
    board: ({
      square: Square;
      type: PieceSymbol;
      color: Color;
    } | null)[][],
    turn: "w" | "b",
    originalChess: Chess
  ): string {
    let fen = "";

    // Erstelle Brett-Teil des FEN
    for (let rank: number = 0; rank < 8; rank++) {
      let emptyCount = 0;
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        if (piece === null) {
          emptyCount++;
        } else {
          if (emptyCount > 0) {
            fen += emptyCount;
            emptyCount = 0;
          }
          // Konvertiere Figurentyp zu FEN-Notation
          fen += piece.color === "w" ? piece.type.toUpperCase() : piece.type;
        }
      }
      if (emptyCount > 0) {
        fen += emptyCount;
      }
      if (rank < 7) fen += "/";
    }

    // Erweiterte FEN-Information von der ursprünglichen Position übernehmen
    const originalFenParts = originalChess.fen().split(" ");
    const castling = originalFenParts[2] || "KQkq";
    const enPassant = originalFenParts[3] || "-";
    const halfmove = originalFenParts[4] || "0";
    const fullmove = originalFenParts[5] || "1";

    // Zusammensetzen des vollständigen FEN
    fen += ` ${turn} ${castling} ${enPassant} ${halfmove} ${fullmove}`;

    return fen;
  }

  // Helper method to get current chess instance
  getChessInstance(fen: string): Chess {
    return new Chess(fen);
  }
}

// Default engine instance
const defaultEngine = new ChessEngine();

// Export the required interface functions
export function initialFEN(): string {
  return defaultEngine.initialFEN();
}

export function getPossibleMoves(
  fen: string,
  square: Square,
  frozenPieces?: FrozenPieces,
  canJumpedPieces?: CanJumpedPieces
): Square[] {
  return defaultEngine.getPossibleMoves(
    fen,
    square,
    frozenPieces,
    canJumpedPieces
  );
}

export function isLegalMove(
  fen: string,
  from: string,
  to: string,
  promotion?: string,
  frozenPieces?: FrozenPieces,
  canJumpedPieces?: CanJumpedPieces
): boolean {
  return defaultEngine.isLegalMove(
    fen,
    from,
    to,
    promotion,
    frozenPieces,
    canJumpedPieces
  );
}

export function applyMove(
  fen: string,
  from: string,
  to: string,
  promotion?: string,
  frozenPieces?: FrozenPieces,
  canJumpedPieces?: CanJumpedPieces
): GameState {
  return defaultEngine.applyMove(
    fen,
    from,
    to,
    promotion,
    frozenPieces,
    canJumpedPieces
  );
}

// Export the engine class for advanced usage
export { ChessEngine };

// Hilfsfunktion für 3x3 Bereich (auch client-seitig nutzbar)
export function get3x3Area(centerSquare: string): string[] {
  const file = centerSquare.charCodeAt(0); // 'a' = 97
  const rank = parseInt(centerSquare[1]); // '1'-'8'

  const squares: string[] = [];

  for (let f = Math.max(97, file - 1); f <= Math.min(104, file + 1); f++) {
    for (let r = Math.max(1, rank - 1); r <= Math.min(8, rank + 1); r++) {
      squares.push(String.fromCharCode(f) + r);
    }
  }

  return squares;
}
