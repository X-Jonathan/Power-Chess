import { Doc } from "@/convex/_generated/dataModel";
import { useEffect, useMemo, useState } from "react";
import { Chess, Square } from "chess.js";
import { getPossibleMoves } from "@/lib/chessEngine";

export default function ChessBoard({
  fen,
  playerColor,
  onMove,
  turn,
  onSquareClick,
  frozenPieces,
  canJumpedPieces, // Neue Prop
}: {
  fen: string;
  playerColor: "w" | "b";
  onMove: (from: string, to: string, promotion?: string) => Promise<void>;
  turn: "w" | "b";
  onSquareClick?: (square: string) => void;
  frozenPieces: Doc["frozenPieces"];
  canJumpedPieces?: Doc["canJumpedPieces"]; // Neue Prop
}) {
  const [chess, setChess] = useState(() => new Chess(fen));
  const [selectedPiece, setSelectedPiece] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<string[]>([]);

  useEffect(() => {
    setChess(new Chess(fen));
  }, [fen]);

  const board = useMemo(() => {
    const b = chess.board();
    if (playerColor === "b") {
      return b.reverse().map((row) => row.reverse());
    }
    return b;
  }, [chess, playerColor]);

  function handleSquareClick(square: Square) {
    if (turn !== playerColor) return;

    if (selectedPiece) {
      if (possibleMoves.includes(square)) {
        onMove(selectedPiece, square).catch(() => {});
      }
      setSelectedPiece(null);
      setPossibleMoves([]);
    } else {
      const piece = chess.get(square);
      if (piece && piece.color === playerColor) {
        setSelectedPiece(square);
        const moves = getPossibleMoves(
          fen,
          square,
          frozenPieces,
          canJumpedPieces
        );
        setPossibleMoves(moves);
      }
    }

    if (onSquareClick) {
      onSquareClick(square);
    }
  }

  function getSquare(r: number, f: number): Square {
    if (playerColor === "b") {
      return (String.fromCharCode(97 + (7 - f)) + (r + 1)) as Square;
    }
    return (String.fromCharCode(97 + f) + (8 - r)) as Square;
  }

  return (
    <div className="w-[400px] h-[400px] grid grid-cols-8 grid-rows-8 gap-0 shadow-lg rounded-md overflow-hidden">
      {board.map((row, r) =>
        row.map((cell, f) => {
          const square = getSquare(r, f);
          const isFrozen = Object.keys(frozenPieces).some(
            (key) => key.split("-").pop() === square
          );
          const isCanJumped =
            canJumpedPieces &&
            Object.keys(canJumpedPieces).some(
              (key) =>
                key.split("-").pop() === square && canJumpedPieces[key] > 0
            );
          const isLight = (r + f) % 2 === 0;

          const bg = isFrozen
            ? isLight
              ? "bg-blue-300"
              : "bg-blue-500"
            : isLight
              ? "bg-amber-100"
              : "bg-amber-700";
          const isPossibleMove = possibleMoves.includes(square);
          const isSelected = selectedPiece === square;

          return (
            <div
              key={`${r}-${f}`}
              className={`flex items-center justify-center cursor-pointer ${bg} relative`}
              onClick={() => handleSquareClick(square)}
            >
              {isPossibleMove && (
                <div className="absolute w-6 h-6 bg-green-500/50 rounded-full" />
              )}
              {isSelected && (
                <div className="absolute w-12 h-12 bg-yellow-400/50" />
              )}
              {isCanJumped && (
                <div className="absolute top-1 right-1 w-2 h-2 bg-green-200 rounded-full border border-green-300" />
              )}
              {cell && (
                <span className="text-4xl relative z-10 select-none">
                  {renderPiece(cell)}
                </span>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

function renderPiece(p: { type: string; color: string }) {
  const pieceMap: { [key: string]: string } = {
    p: "♙",
    r: "♜",
    n: "♞",
    b: "♝",
    q: "♛",
    k: "♚",
  };

  const piece = pieceMap[p.type];
  const colorClass =
    p.color === "w"
      ? "text-white drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]"
      : "text-black drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]";

  return <span className={colorClass}>{piece}</span>;
}
