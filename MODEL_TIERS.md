# Model Quality Tiers

Checked: **2026-12-18**

## How Quality Requirements Map to Tiers
- **Must stay frontier (`must_stay_frontier`)**: Eligible models must be rated `frontier` for the selected task type.
- **Good enough is fine (`good_enough`)**: Eligible models must be rated `frontier` or `strong` for the selected task type.
- **Cheapest that works (`cheapest_that_works`)**: Any active model (`frontier`, `strong`, or `economy`) for the selected task type is eligible.

> **Disclaimer:** Public leaderboards and provider docs measure general capability on standardized benchmarks; they do not guarantee production accuracy on your proprietary prompts or domain data.

## Evidence & Benchmark Sources
- **General Chat, Summarisation, RAG/Q&A**: [LMArena (Chatbot Arena)](https://arena.ai) & [Artificial Analysis](https://artificialanalysis.ai)
- **Code Generation & Agentic/Multi-step**: [SWE-bench](https://www.swebench.com) & provider technical cards
- **Classification / Extraction**: Provider model-tier documentation ([OpenAI](https://openai.com/api/pricing), [Anthropic](https://www.anthropic.com/pricing), [Google Gemini](https://ai.google.dev/gemini-api/docs/pricing), [Mistral](https://docs.mistral.ai), [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing), [Together AI](https://www.together.ai/pricing), [Groq](https://groq.com/pricing))

---

## Per-Task Tier Placements

| Model | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step | Primary Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `gpt-6.3-astra` | frontier | frontier | frontier | frontier | frontier | frontier | [OpenAI](https://openai.com/api/pricing) / [LMArena](https://arena.ai) |
| `gpt-6.2-sol` | frontier | frontier | frontier | strong | frontier | strong | [OpenAI](https://openai.com/api/pricing) / [Artificial Analysis](https://artificialanalysis.ai) |
| `gpt-6.1-terra` | strong | strong | strong | strong | strong | strong | [OpenAI](https://openai.com/api/pricing) |
| `gpt-6-luna` | economy | strong | economy | economy | economy | economy | [OpenAI](https://openai.com/api/pricing) |
| `claude-opus-5-5` | frontier | frontier | frontier | frontier | frontier | frontier | [Anthropic](https://www.anthropic.com/pricing) / [SWE-bench](https://www.swebench.com) |
| `claude-sonnet-5-5` | frontier | frontier | frontier | frontier | frontier | strong | [Anthropic](https://www.anthropic.com/pricing) / [SWE-bench](https://www.swebench.com) |
| `claude-haiku-5-5` | strong | strong | strong | economy | strong | economy | [Anthropic](https://www.anthropic.com/pricing) |
| `gemini-4-carbon` | frontier | frontier | frontier | frontier | frontier | frontier | [Google Gemini](https://ai.google.dev/gemini-api/docs/pricing) / [LMArena](https://arena.ai) |
| `gemini-4-hydrogen` | frontier | frontier | frontier | strong | frontier | strong | [Google Gemini](https://ai.google.dev/gemini-api/docs/pricing) |
| `gemini-3.5-flash-lite` | economy | strong | strong | economy | economy | economy | [Google Gemini](https://ai.google.dev/gemini-api/docs/pricing) |
| `mistral-medium-3.5` | frontier | frontier | frontier | strong | frontier | strong | [Mistral Docs](https://docs.mistral.ai) |
| `mistral-large-3` | strong | strong | strong | strong | strong | strong | [Mistral Docs](https://docs.mistral.ai) |
| `mistral-small-4` | economy | strong | economy | economy | economy | economy | [Mistral Docs](https://docs.mistral.ai) |
| `deepseek-v4-pro` | frontier | frontier | frontier | frontier | frontier | frontier | [DeepSeek Docs](https://api-docs.deepseek.com/quick_start/pricing) / [Artificial Analysis](https://artificialanalysis.ai) |
| `deepseek-flash` | strong | strong | strong | strong | strong | economy | [DeepSeek Docs](https://api-docs.deepseek.com/quick_start/pricing) |
| `llama-3.3-70b-instruct-turbo` | strong | strong | strong | strong | strong | economy | [Together AI](https://www.together.ai/pricing) |
| `llama-3.1-8b-instruct-turbo` | economy | strong | economy | economy | economy | economy | [Together AI](https://www.together.ai/pricing) |
| `gpt-oss-120b` | strong | strong | strong | strong | strong | economy | [Groq](https://groq.com/pricing) |
| `gpt-oss-20b` | economy | strong | economy | economy | economy | economy | [Groq](https://groq.com/pricing) |

---

## Judgment Calls & Uncertainty
1. **Classification / Extraction**: Small and mid-tier models (`gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `mistral-small-4`, `llama-3.1-8b-instruct-turbo`, `gpt-oss-20b`) are placed in `strong` rather than `economy` for structured classification/extraction because constrained JSON schema adherence and single-label tagging rarely require flagship reasoning.
2. **Agentic / Multi-step**: Mid-tier and smaller models are conservatively capped at `strong` or `economy` for multi-step agentic workflows because tool-call error compounding across turns favors flagship models (`gpt-6.3-astra`, `claude-opus-5-5`, `gemini-4-carbon`, `deepseek-v4-pro`).
3. **Mistral Naming**: Per Mistral's `docs.mistral.ai` rate card (checked 2026-12-18), `mistral-medium-3.5` ($1.50/$7.50) is priced above `mistral-large-3` ($0.50/$1.50) and positioned for complex multi-step execution, so `mistral-medium-3.5` is placed in `frontier` for generalist/chat/RAG and `mistral-large-3` in `strong`.
