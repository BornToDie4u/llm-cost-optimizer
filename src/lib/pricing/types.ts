import type { TaskType } from "@/features/workload/types";

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together"
  | "groq";

export type ModelCategory = "flagship" | "mid-tier" | "smallest";

export type QualityTier = "frontier" | "strong" | "economy";

export interface BatchPricingRule {
  supported: boolean;
  discountPercent: number;
  appliesToCacheReads: boolean;
  notes: string;
}

export interface CachePricingRule {
  supported: boolean;
  writePricePerMillion: number | null;
  readPricePerMillion: number | null;
  minPrefixTokens: number | null;
  notes: string;
}

export interface CatalogModel {
  provider: ProviderId;
  providerDisplayName: string;
  modelKey: string;
  displayName: string;
  category: ModelCategory;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cache: CachePricingRule;
  batch: BatchPricingRule;
  taskTiers: Record<TaskType, QualityTier>;
  officialPricingUrl: string;
  pricingCheckedAt: string;
  notes?: string;
}
