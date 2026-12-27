import type { GameModule } from "@/lib/games/types";

/**
 * Client code for each game, loaded only when someone opens that game.
 * Keys must match the slugs in registry.ts. Games with their own page (`href`) aren't listed here.
 */
export const GAME_LOADERS: Record<string, () => Promise<{ default: GameModule }>> = {
  // @new-game:loader (keep this line)
};
