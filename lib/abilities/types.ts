import { Id } from "../../convex/_generated/dataModel";
import { Game } from "../types";

export interface AbilityContext {
  gameId: Id<"games">;
  playerColor: "w" | "b";
  targetSquare?: string;
}

export interface AbilityEffect {
  (gameState: Game, context: AbilityContext): Partial<Game>;
}

export interface Ability {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  duration?: number;
  icon: string; // Icon name from components/icons
  apply: AbilityEffect;
}
