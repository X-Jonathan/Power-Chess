import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.optional(v.string()),
    name: v.string(),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  games: defineTable({
    name: v.string(),
    fen: v.string(),
    turn: v.string(), // 'w' or 'b'
    createdAt: v.number(),
    whitePlayerId: v.optional(v.id("users")),
    blackPlayerId: v.optional(v.id("users")),
    status: v.string(), // 'waiting', 'inprogress', 'finished'
    winner: v.optional(v.string()), // 'w', 'b', or 'd' for draw
    frozenPieces: v.optional(v.record(v.string(), v.number())), // { "w-e4": 2 }
    canJumpedPieces: v.optional(v.record(v.string(), v.number())), // { "w-e4": 2 }
    abilityCooldowns: v.optional(
      v.record(v.string(), v.record(v.string(), v.number()))
    ), // { "w": { "frost-nova": 3 } }
    turnCount: v.optional(v.number()), // Für Cooldown-Reduktion
  })
    .index("by_status", ["status"])
    .index("by_whitePlayerId", ["whitePlayerId"])
    .index("by_blackPlayerId", ["blackPlayerId"])
    .index("by_createdAt", ["createdAt"]),
});
