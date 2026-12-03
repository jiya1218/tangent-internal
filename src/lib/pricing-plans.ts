export interface PlanConfig {
  id: 'starter' | 'growth' | 'enterprise';
  name: string;
  monthlyAmountInr: number; // in Rupees
  annualAmountInr: number; // in Rupees
  monthlyAmountUsd: number;
  annualAmountUsd: number;
  description: string;
}

export const PRICING_PLANS: Record<string, PlanConfig> = {
  starter: {
    id: 'starter',
    name: 'Agency Starter',
    monthlyAmountInr: 3299,
    annualAmountInr: 31499,
    monthlyAmountUsd: 39,
    annualAmountUsd: 372,
    description: 'Essential AI visibility audits and GEO diagnostics for independent consultants and boutique teams.',
  },
  growth: {
    id: 'growth',
    name: 'Agency Growth',
    monthlyAmountInr: 12499,
    annualAmountInr: 119999,
    monthlyAmountUsd: 149,
    annualAmountUsd: 1428,
    description: 'Complete 6-LLM agency suite to track citations, generate inbound pipeline, and automate technical GEO.',
  },
  enterprise: {
    id: 'enterprise',
    name: 'Agency Scale',
    monthlyAmountInr: 32999,
    annualAmountInr: 319999,
    monthlyAmountUsd: 399,
    annualAmountUsd: 3828,
    description: 'Multi-client agency portfolio suite with API webhooks, custom integrations, and a dedicated GEO partner strategist.',
  },
};