import type { GameManifest } from "@/lib/games/types";

/**
 * Every game in the arcade. Order here is the order on the home page.
 * `npm run new-game <slug> "<Title>"` adds entries here, in loaders.ts and in server.ts.
 */
export const GAMES: GameManifest[] = [
  {
    slug: "that-bush-moved",
    title: "That Bush Moved",
    tagline: "Hide and seek, with rockets. Turn into a barrel, find your rival, and shoot first.",
    description:
      "A one-against-one hide and seek shooter in 3D pixel art. Turn into almost anything, find wild weapons and power-ups on four islands, and play a friend by code or take on the computer.",
    status: "live",
    href: "/that-bush-moved/index.html",
    coverWorld: "orbit",
    tags: ["Shooter", "3D"],
    badges: ["Play a friend", "Or the computer"],
  },
  // @new-game:manifest (keep this line: the scaffolder inserts new games above it)
];

export const listedGames = () => GAMES.filter((g) => g.status !== "hidden");
export const getGame = (slug: string) => GAMES.find((g) => g.slug === slug);
