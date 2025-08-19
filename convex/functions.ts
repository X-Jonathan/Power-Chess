import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { initialFEN, isLegalMove, applyMove } from "../lib/chessEngine";
import { abilities } from "../lib/abilities/index";
import { AbilityContext } from "../lib/abilities/types";
import { jump } from "../lib/abilities/jump";
import { Check } from "lucide-react";
import { Chess } from "chess.js";

// Hilfsfunktion, um einen Benutzer basierend auf der Clerk-ID zu holen oder zu erstellen
const getOrCreateUser = async (ctx: { auth: any; db: any }) => {
  const identity = await ctx.auth.getUserIdentity();
  const clerkId = identity?.subject;

  if (!clerkId) {
    throw new Error("Keine Clerk-ID gefunden");
  }

  let existingUser;
  try {
    // Versuche, den Benutzer über den Index zu finden
    // Ohne Index abfragen (langsamer!)
    const users = await ctx.db.query("users").collect();
    existingUser = users.find((user: any) => user.clerkId === clerkId);

    if (existingUser) {
      return existingUser;
    }
  } catch (error) {
    // Nur weitermachen, wenn der Fehler auf einen fehlenden Index zurückgeht
    if (
      error instanceof Error &&
      error.message.includes("Index 'by_clerk_id' not found")
    ) {
      console.warn(
        "Fehlender Index 'by_clerk_id'. Erstelle neuen Benutzer für Clerk-ID:",
        clerkId
      );
    } else {
      // Andere Fehler weiterleiten
      throw error;
    }
  }

  // Benutzer gefunden → zurückgeben
  if (existingUser) {
    return existingUser;
  }

  // Clerk-Daten für neuen Benutzer sammeln
  const name = identity?.name ?? identity?.firstName ?? "Anonymous";
  const email = identity?.email ?? null;

  // Neuen Benutzer erstellen
  const newUser = await ctx.db.insert("users", {
    clerkId,
    name,
    email,
    createdAt: Date.now(),
  });

  // Vollständiges Dokument abrufen (falls `insert` nur die ID zurückgibt)
  return await ctx.db.get(newUser);
};

// Spiel erstellen
export const createGame = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    // Hole oder erstelle den Benutzer
    const user = await getOrCreateUser(ctx);

    const gameId = await ctx.db.insert("games", {
      name: args.name,
      fen: initialFEN(),
      turn: "w",
      createdAt: Date.now(),
      whitePlayerId: user._id,
      status: "waiting",
    });

    return gameId;
  },
});

export const getGame = query({
  args: { id: v.id("games") },
  handler: async (ctx, args) => {
    const game = await ctx.db.get(args.id);
    if (!game) return null;

    const whitePlayer = game.whitePlayerId
      ? await ctx.db.get(game.whitePlayerId)
      : null;
    const blackPlayer = game.blackPlayerId
      ? await ctx.db.get(game.blackPlayerId)
      : null;

    return {
      ...game,
      whitePlayerName: whitePlayer?.name,
      whitePlayerClerkId: whitePlayer?.clerkId,
      blackPlayerName: blackPlayer?.name,
      blackPlayerClerkId: blackPlayer?.clerkId,
    };
  },
});

export const listGames = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("games").order("desc").collect();
  },
});

export const joinGame = mutation({
  args: { gameId: v.id("games") },
  handler: async (ctx, { gameId }) => {
    const user = await getOrCreateUser(ctx);
    if (!user) throw new Error("User not found");

    const game = await ctx.db.get(gameId);
    if (!game) throw new Error("Game not found");

    if (game.whitePlayerId === user._id || game.blackPlayerId === user._id) {
      return; // Spieler ist bereits im Spiel
    }

    if (game.status === "waiting") {
      await ctx.db.patch(gameId, {
        blackPlayerId: user._id,
        status: "inprogress",
      });
    }
  },
});

export const quitGame = mutation({
  args: { gameId: v.id("games") },
  handler: async (ctx, { gameId }) => {
    const user = await getOrCreateUser(ctx);

    const game = await ctx.db.get(gameId);
    if (!game) throw new Error("Game not found");

    // Prüfe ob der Benutzer Teil des Spiels ist
    if (game.whitePlayerId !== user._id && game.blackPlayerId !== user._id) {
      throw new Error("User is not part of this game");
    }

    // Berechne die neuen Werte
    const newWhitePlayerId =
      game.whitePlayerId === user._id ? undefined : game.whitePlayerId;
    const newBlackPlayerId =
      game.blackPlayerId === user._id ? undefined : game.blackPlayerId;

    // Aktualisiere das Spiel
    await ctx.db.patch(gameId, {
      whitePlayerId: newWhitePlayerId,
      blackPlayerId: newBlackPlayerId,
    });

    // Lösche das Spiel, wenn beide Spieler weg sind
    if (!newWhitePlayerId && !newBlackPlayerId) {
      await ctx.db.delete(gameId);
    }
  },
});

// Zug machen mit Cooldown-Reduktion
export const makeMove = mutation({
  args: {
    gameId: v.id("games"),
    from: v.string(),
    to: v.string(),
    promotion: v.optional(v.string()),
  },
  handler: async (ctx, { gameId, from, to, promotion }) => {
    const user = await getOrCreateUser(ctx);
    if (!user) throw new Error("User not found");

    const game = await ctx.db.get(gameId);
    if (!game) throw new Error("Game not found");

    const playerColor =
      game.whitePlayerId === user._id
        ? "w"
        : game.blackPlayerId === user._id
          ? "b"
          : null;

    if (playerColor !== game.turn) {
      throw new Error("Not your turn");
    }

    const legal = isLegalMove(
      game.fen,
      from,
      to,
      promotion,
      game.frozenPieces,
      game.canJumpedPieces
    );
    if (!legal) throw new Error("Illegal move");

    const result = applyMove(
      game.fen,
      from,
      to,
      promotion,
      game.frozenPieces,
      game.canJumpedPieces
    );

    let newStatus = game.status;
    let winner;
    const updates: Partial<any> = {
      fen: result.fen,
      turn: result.turn,
    };

    if (result.isGameOver) {
      newStatus = "finished";
      if (result.isCheckmate) {
        winner = result.turn === "w" ? "b" : "w";
      } else {
        winner = "d"; // Draw
      }
      updates.status = newStatus;
      updates.winner = winner;
    }

    // Cooldown-Reduktion: Nur wenn beide Spieler gezogen haben
    const newTurnCount = (game.turnCount || 0) + 1;
    if (newTurnCount % 2 === 0) {
      // Beide haben gezogen
      const reducedCooldowns = reduceCooldowns(game.abilityCooldowns || {});
      const reducedFrozen = reduceFrozenPieces(game.frozenPieces || {});
      const reducedJumpeds = reduceJumpedPieces(
        game.canJumpedPieces || {},
        game.fen
      );

      updates.abilityCooldowns = reducedCooldowns;
      updates.frozenPieces = reducedFrozen;
      updates.canJumpedPieces = reducedJumpeds;
    }

    updates.turnCount = newTurnCount;

    await ctx.db.patch(gameId, updates);

    return true;
  },
});

// Hilfsfunktion für Cooldown-Reduktion
function reduceCooldowns(
  cooldowns: Record<string, Record<string, number>>
): Record<string, Record<string, number>> {
  const newCooldowns: Record<string, Record<string, number>> = {};

  for (const [player, playerCooldowns] of Object.entries(cooldowns)) {
    newCooldowns[player] = {};
    for (const [ability, cooldown] of Object.entries(playerCooldowns)) {
      newCooldowns[player][ability] = Math.max(0, cooldown - 1);
    }
  }

  return newCooldowns;
}

// Hilfsfunktion für Frozen-Pieces-Reduktion
function reduceFrozenPieces(
  frozenPieces: Record<string, number>
): Record<string, number> {
  const newFrozen: Record<string, number> = {};

  for (const [key, rounds] of Object.entries(frozenPieces)) {
    const newRounds = rounds - 1;
    if (newRounds > 0) {
      newFrozen[key] = newRounds;
    }
  }

  return newFrozen;
}

function reduceJumpedPieces(
  jumpedPieces: Record<string, number>,
  fen: string
): Record<string, number> {
  const newJumped: Record<string, number> = {};

  for (const [key, rounds] of Object.entries(jumpedPieces)) {
    const newRounds = rounds - 1;

    const square = key.split("-").pop()!;
    const file = square.charCodeAt(0) - 97; // a=0, b=1, ..., h=7
    const rank = 8 - parseInt(square[1]); // 1=7, 2=6, ..., 8=0
    if (newRounds > 0 && new Chess(fen).board()[file][rank] !== null) {
      newJumped[key] = newRounds;
    }
  }

  return newJumped;
}

export const useAbility = mutation({
  args: {
    gameId: v.id("games"),
    abilityId: v.string(),
    targetSquare: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getOrCreateUser(ctx);
    const game = await ctx.db.get(args.gameId);

    if (!game) throw new Error("Spiel nicht gefunden");
    if (game.status !== "inprogress") throw new Error("Spiel läuft nicht");

    const playerColor =
      game.whitePlayerId === user._id
        ? "w"
        : game.blackPlayerId === user._id
          ? "b"
          : null;

    if (!playerColor) throw new Error("Du bist kein Spieler in diesem Spiel");
    if (playerColor !== game.turn) throw new Error("Nicht dein Zug");

    const ability = abilities[args.abilityId];
    if (!ability) {
      throw new Error("Unbekannte Fähigkeit");
    }

    const abilityCooldowns = game.abilityCooldowns || {};
    const playerCooldowns = abilityCooldowns[playerColor] || {};
    if (playerCooldowns[args.abilityId] > 0) {
      throw new Error("Fähigkeit ist noch auf Cooldown");
    }

    const context: AbilityContext = {
      gameId: args.gameId,
      playerColor,
      targetSquare: args.targetSquare,
    };

    const updates = ability.apply(game, context);

    const newCooldowns = {
      ...abilityCooldowns,
      [playerColor]: {
        ...playerCooldowns,
        [args.abilityId]: ability.cooldown,
      },
    };

    await ctx.db.patch(args.gameId, {
      ...updates,
      abilityCooldowns: newCooldowns,
    });

    return { success: true, message: `${ability.name} aktiviert!` };
  },
});
