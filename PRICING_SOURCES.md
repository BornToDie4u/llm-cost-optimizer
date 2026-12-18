# Pricing Sources

All prices below are in **USD per 1 million tokens** unless otherwise noted, verified on **2026-12-18** from official provider pricing documentation.

## OpenAI
- `gpt-6.3-astra`: input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
- `gpt-6.2-sol`: input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
  - Prompt caching: read $0.10 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
- `gpt-6.1-terra`: input $1.00 / output $5.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
- `gpt-6-luna`: input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
  - Prompt caching: read $0.01 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-18
- Batch API: 50% discount on standard input and output token rates — https://openai.com/api/pricing — checked 2026-12-18

## Anthropic
- `claude-opus-5-5`: input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
  - Prompt caching: write (5m) $5.00 / read $0.20 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- `claude-sonnet-5-5`: input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
  - Prompt caching: write (5m) $2.50 / read $0.10 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- `claude-haiku-5-5`: input $0.10 / output $0.50 per 1M tokens (≤100K context) — https://www.anthropic.com/pricing — checked 2026-12-18
  - Prompt caching: write (5m) $0.125 / read $0.01 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- Batch API: 50% discount on input, output, cache write, and cache read — https://www.anthropic.com/pricing — checked 2026-12-18

## Google Gemini
- `gemini-4-carbon`: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
  - Prompt caching: write $5.00 (1.25x) / read $0.20 (0.05x) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- `gemini-4-hydrogen`: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- `gemini-3.5-flash-lite`: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Batch API: 50% discount on eligible models — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

## Mistral
- `mistral-large-3`: input $0.50 / output $1.50 per 1M tokens — https://docs.mistral.ai — checked 2026-12-18
  - Prompt caching: read $0.05 per 1M tokens (10% of input) — https://docs.mistral.ai — checked 2026-12-18
- `mistral-medium-3.5`: input $1.50 / output $7.50 per 1M tokens — https://docs.mistral.ai — checked 2026-12-18
  - Prompt caching: read $0.15 per 1M tokens — https://docs.mistral.ai — checked 2026-12-18
- `mistral-small-4`: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai — checked 2026-12-18
  - Prompt caching: read $0.015 per 1M tokens — https://docs.mistral.ai — checked 2026-12-18
- Batch API: 50% discount off standard list rates — https://docs.mistral.ai — checked 2026-12-18

## DeepSeek
- `deepseek-v4-pro`: off-peak input $0.66 / output $1.98 per 1M tokens (peak: $1.32 / $3.96) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Context caching: off-peak hit $0.022 per 1M tokens (peak: $0.044) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- `deepseek-flash`: off-peak input $0.15 / output $0.60 per 1M tokens (peak: $0.30 / $1.20) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Context caching: off-peak hit $0.003 per 1M tokens (peak: $0.006) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Together AI (Hosted Open-Weight)
- `llama-3.3-70b-instruct-turbo`: input $1.04 / output $1.04 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-18
- `llama-3.1-8b-instruct-turbo`: input $0.18 / output $0.18 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-18
- Batch inference: up to 50% discount on select serverless models — https://www.together.ai/pricing — checked 2026-12-18

## Groq (Hosted Open-Weight)
- `gpt-oss-120b`: input $0.15 / output $0.60 per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- `gpt-oss-20b`: input $0.075 / output $0.30 per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- Note: Meta Llama 3.1 8B and 3.3 70B on Groq are Enterprise / Contact Sales and excluded from self-serve per-token calculations.
