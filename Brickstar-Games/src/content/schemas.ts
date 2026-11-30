// Content schemas and typed data for Brickstar Games

export type GameStatus = "released" | "early-access" | "in-development" | "announced";

export interface Game {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: GameStatus;
  genre?: string;
  platforms?: string[];
  coverImage?: string;
  coverAlt?: string;
  screenshots?: { src: string; alt: string }[];
  trailerUrl?: string;
  releaseDate?: string;
  storeLinks?: { label: string; url: string }[];
  featured: boolean;
  published: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  publishedAt: string;
  updatedAt?: string;
  author?: string;
  coverImage?: string;
  coverAlt?: string;
  tags?: string[];
  published: boolean;
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon?: string;
  href?: string;
}

// ── Validation helpers ──

export function isValidGame(game: Partial<Game>): game is Game {
  return !!(
    game.id &&
    game.slug &&
    game.title &&
    game.summary &&
    game.status &&
    typeof game.featured === "boolean" &&
    typeof game.published === "boolean"
  );
}

export function isValidArticle(article: Partial<Article>): article is Article {
  return !!(
    article.id &&
    article.slug &&
    article.title &&
    article.summary &&
    article.body &&
    article.publishedAt &&
    typeof article.published === "boolean"
  );
}

/**
 * Returns only published and valid entries, sorted by most recent.
 */
export function getPublishedGames(games: Game[]): Game[] {
  return games
    .filter((g) => g.published && isValidGame(g))
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.releaseDate ?? "").localeCompare(a.releaseDate ?? "");
    });
}

export function getPublishedArticles(articles: Article[]): Article[] {
  return articles
    .filter((a) => a.published && isValidArticle(a))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getFeaturedGames(games: Game[]): Game[] {
  return getPublishedGames(games).filter((g) => g.featured);
}
