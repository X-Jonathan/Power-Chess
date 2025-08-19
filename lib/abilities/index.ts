// lib/abilities/index.ts
import { Ability } from "./types";
import { frostNova } from "./frostNova";
import { fireball } from "./fireball";
import { jump } from "./jump";
// Import other abilities here

export const abilities: Record<string, Ability> = {
  [frostNova.id]: frostNova,
  [fireball.id]: fireball,
  [jump.id]: jump,
  // Add other abilities here
};
