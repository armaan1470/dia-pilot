import { ApiError } from "@/lib/api/services";

/** The fields the article screen shows. */
export interface ArticleContent {
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
  summaryEn: string;
  summaryAr: string;
  bodyEn: string;
  bodyAr: string;
  readTimeMinutes: number;
}

export interface ArticleRecord extends ArticleContent {
  id: string;
  slug: string;
  version: string;
  publishedAt: string;
}

export type ArticleSummary = Omit<ArticleRecord, "bodyEn" | "bodyAr">;

/** Published articles, newest first, without their bodies. */
export async function fetchArticles(): Promise<ArticleSummary[]> {
  const response = await fetch("/api/articles");
  if (!response.ok) throw new ApiError("Failed to fetch articles", response.status);
  return response.json();
}

export async function fetchArticleDetail(slug: string): Promise<ArticleRecord> {
  const response = await fetch(`/api/articles/${encodeURIComponent(slug)}`);
  if (!response.ok) throw new ApiError("Failed to fetch article", response.status);
  return response.json();
}
