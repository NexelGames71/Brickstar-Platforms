import { describe, it, expect } from "vitest";
import {
  isValidGame,
  isValidArticle,
  getPublishedGames,
  getPublishedArticles,
  getFeaturedGames,
  type Game,
  type Article,
} from "../content/schemas";

describe("Content Validation and Filtering", () => {
  it("correctly identifies valid games", () => {
    const validGame: Game = {
      id: "game-1",
      slug: "game-one",
      title: "Game One",
      summary: "A thrilling adventure",
      status: "in-development",
      featured: true,
      published: true,
    };
    expect(isValidGame(validGame)).toBe(true);

    const invalidGame = {
      id: "game-2",
      title: "Missing Fields",
    };
    expect(isValidGame(invalidGame as unknown as Partial<Game>)).toBe(false);

    const validArticle: Article = {
      id: "art-1",
      slug: "article-one",
      title: "Article One",
      summary: "Summary",
      body: "Body",
      publishedAt: "2026-01-01",
      published: true,
    };
    expect(isValidArticle(validArticle)).toBe(true);
    expect(isValidArticle({ id: "art-2" } as unknown as Partial<Article>)).toBe(false);
  });

  it("filters out draft games and returns only published ones", () => {
    const list: Game[] = [
      {
        id: "g1",
        slug: "g1",
        title: "Draft Game",
        summary: "Not visible",
        status: "in-development",
        featured: false,
        published: false,
      },
      {
        id: "g2",
        slug: "g2",
        title: "Live Game",
        summary: "Visible",
        status: "released",
        featured: true,
        published: true,
      },
    ];

    const published = getPublishedGames(list);
    expect(published).toHaveLength(1);
    expect(published[0].id).toBe("g2");
  });

  it("correctly filters featured games", () => {
    const list: Game[] = [
      {
        id: "g1",
        slug: "g1",
        title: "Standard Game",
        summary: "Visible but not featured",
        status: "released",
        featured: false,
        published: true,
      },
      {
        id: "g2",
        slug: "g2",
        title: "Featured Game",
        summary: "Highlighted",
        status: "released",
        featured: true,
        published: true,
      },
    ];

    const featured = getFeaturedGames(list);
    expect(featured).toHaveLength(1);
    expect(featured[0].id).toBe("g2");
  });

  it("filters draft articles and sorts by published date descending", () => {
    const articlesList: Article[] = [
      {
        id: "a1",
        slug: "older-news",
        title: "Older News",
        summary: "Old",
        body: "Old body",
        publishedAt: "2024-01-01",
        published: true,
      },
      {
        id: "a2",
        slug: "newer-news",
        title: "Newer News",
        summary: "New",
        body: "New body",
        publishedAt: "2024-05-01",
        published: true,
      },
      {
        id: "a3",
        slug: "draft-news",
        title: "Draft News",
        summary: "Draft",
        body: "Draft body",
        publishedAt: "2024-06-01",
        published: false,
      },
    ];

    const published = getPublishedArticles(articlesList);
    expect(published).toHaveLength(2);
    expect(published[0].slug).toBe("newer-news");
    expect(published[1].slug).toBe("older-news");
  });
});
