# PROMPT.md --- LLM Cost Optimizer Implementation Blueprint

> **Purpose:** This is the master implementation prompt and execution
> plan for building the LLM Cost Optimizer described in the Meterline
> Web Development Intern Assignment.
>
> **How to use:** Place this file in the project root and provide it to
> your coding agent (Antigravity, Cursor, Claude Code, etc.). Ask the
> agent to execute one phase at a time. Do not ask it to generate the
> entire application in one pass.

------------------------------------------------------------------------

# 1. Master instruction to the coding agent

You are acting as a senior full-stack engineer, product-minded technical
lead, and pragmatic UI engineer. Build a production-quality MVP of an
**LLM Cost Optimizer**: a free web application that helps developers,
founders, and engineering teams estimate their current LLM API spending
and identify defensible cost-saving opportunities.

The product must allow a visitor to:

1.  Describe one or more LLM workloads manually or in plain English.
2.  Review and correct structured workload data extracted by an LLM.
3.  Calculate current monthly spend using verified model prices.
4.  Compare eligible alternative models and optimization strategies.
5.  See transparent monthly and annual savings estimates.
6.  Save a report using an email address after seeing the results.
7.  Open and share a public report URL that excludes private lead
    information.

The product is also a lead-generation asset for Meterline. If estimated
savings are high, present Meterline as a potential way to capture
additional savings. Do not fabricate savings or imply that estimates are
guaranteed.

## Non-negotiable engineering rules

-   Read the complete assignment requirements before coding.
-   Use TypeScript throughout.
-   Use a modular monolith, not microservices.
-   Keep business logic separate from React components and API route
    handlers.
-   The cost engine must be deterministic. **Never use an LLM to
    calculate prices, costs, savings, rankings, or recommendations.**
-   Use an LLM only for plain-English workload extraction.
-   Validate all user input and all LLM output on the server.
-   Never trust model-generated provider names, model IDs, prices, or
    token counts without validation.
-   Never expose API keys or server secrets in the client bundle or
    repository.
-   Never invent model prices, benchmark results, provider capabilities,
    or source URLs.
-   Every model price must be traceable to an official provider pricing
    page and have a verification date.
-   Every model quality-tier placement must have a public benchmark,
    leaderboard, or provider-documentation reference, plus a note where
    human judgment was used.
-   Show inferred values to users and require review before calculation.
-   If AI extraction fails, the manual workflow must remain usable.
-   Avoid double-counting savings across optimization levers.
-   Public reports must not reveal email addresses or company names.
-   Do not build authentication or an admin dashboard unless a genuine
    requirement emerges. The assignment explicitly says no login is
    required.
-   Do not build bonus features until all six mandatory MVP features
    work end to end.
-   Do not claim a feature is complete until it has been tested.
-   Do not fabricate customer interviews. The three required customer
    conversations must be real.
-   Make small, meaningful Git commits on at least five distinct
    calendar days within the six-day assignment window.

## Execution behavior

Before modifying code:

1.  Inspect the existing repository and report its current structure.
2.  Identify the framework, package manager, existing conventions, and
    incomplete work.
3.  Read this prompt and turn it into a checklist.
4.  Propose the implementation sequence and identify dependencies.
5.  State assumptions explicitly. Do not silently change product
    requirements.
6.  If the repository already contains working code, preserve it unless
    a change is required and justified.

For each phase:

1.  Explain the intended outcome.
2.  List files to create or modify.
3.  Implement only that phase.
4.  Run relevant linting, type checks, and tests.
5.  Fix failures before proceeding.
6.  Summarize what changed, what was verified, known limitations, and
    the next phase.
7.  Update `BUILD_LOG.md` with honest progress.

Do not create fake completed build-log entries, fake customer
conversations, fake benchmark citations, or fake test results.

------------------------------------------------------------------------

# 2. Product scope and mandatory requirements

The six mandatory MVP feature groups are listed below. All six must work
end to end.

## 2.1 Workload input

Support multiple workload lines per report. Each line must collect:

-   Current provider.
-   Current model.
-   Requests per month.
-   Average input tokens per request.
-   Average output tokens per request.
-   Task type:
    -   Chat
    -   Classification/extraction
    -   Summarisation
    -   Code generation
    -   RAG/Q&A
    -   Agentic/multi-step
-   Quality requirement:
    -   Must stay frontier
    -   Good enough is fine
    -   Cheapest that works
-   Percentage of input tokens belonging to a repeated prefix that may
    be cacheable.
-   Percentage of requests that can wait up to 24 hours and may be
    batch-eligible.

The user must be able to add, edit, duplicate if useful, and remove
workload lines. Validate all numeric inputs, percentages, required
selections, and model/provider consistency.

Persist the form state across page reloads. Use browser storage for an
anonymous in-progress form, and do not store sensitive lead information
in local storage. Handle malformed or outdated saved state safely.

Support at least these providers:

1.  OpenAI
2.  Anthropic
3.  Google Gemini
4.  Mistral
5.  DeepSeek
6.  At least one hosted open-weight model provider, such as Groq or
    Together AI.

Include at least three model categories per provider: flagship,
mid-tier, and smallest. The catalogue must contain at least 18 model
entries. Do not invent model availability or pricing. Research and
document current models and official pricing at implementation time.

## 2.2 Plain-English intake --- the only required LLM feature

Provide a text area where users can describe their workloads in natural
language.

Example:

> We run a support bot on a GPT-4-class model, around 40,000 chats per
> month, with a long system prompt. We also run a nightly job that
> classifies 200,000 tickets.

The server must:

1.  Enforce a maximum input length.
2.  Apply per-IP rate limiting.
3.  Check the hard daily LLM spend budget before calling the provider.
4.  Send the description to the configured LLM provider using
    structured/JSON output where supported.
5.  Validate the response against a strict Zod schema.
6.  Validate provider and model IDs against the model catalogue.
7.  Mark each extracted value as `inferred`, `provided`, or `missing`.
8.  Return structured data and warnings to the frontend.
9.  Never silently invent missing values.
10. Require user review and confirmation before cost calculation.

If the model returns invalid JSON, times out, is unavailable, or exceeds
the spend cap, return a useful error state and keep manual entry
available. The application must still work with AI disabled.

Store the full prompt, output schema, rationale, and prompt experiments
in `PROMPTS.md`.

Do not send the entire report or lead data to the LLM. Send only the
minimum workload description needed for extraction.

## 2.3 Deterministic cost engine

For each workload line calculate:

-   Current monthly cost.
-   Eligible model downgrade savings.
-   Prompt caching savings.
-   Batch pricing savings.
-   Routing savings.
-   Meterline committed-capacity impact using the assignment's assumed
    flat 20% discount.

The engine must use verified pricing data, explicit eligibility rules,
and a documented optimization sequence. It must produce a transparent
breakdown, not just a final number.

### Baseline formula

For a workload with:

-   `R` = requests per month
-   `I` = average input tokens per request
-   `O` = average output tokens per request
-   `Pi` = input price per million tokens
-   `Po` = output price per million tokens

Then:

`baselineMonthlyCost = R * (I * Pi + O * Po) / 1_000_000`

Use decimal-safe arithmetic. Avoid JavaScript floating-point surprises
in money calculations. Use a decimal library or integer micro-units and
round only for display.

### Model downgrade

-   Compare only models that are valid candidates for the workload's
    task type and quality requirement.
-   Select the cheapest qualifying alternatives based on the documented
    quality tiers.
-   Show the top three candidates, if at least three valid candidates
    exist.
-   If fewer than three qualify, show only those that qualify.
-   If no alternative qualifies, recommend keeping the current model.
-   Explain the trade-off and evidence behind each recommendation.
-   Do not claim that a model is equivalent merely because it is
    cheaper.

### Prompt caching

-   Use each provider/model's actual cache write and cache read pricing
    where available.
-   Respect provider-specific minimum prefix lengths, cache duration,
    cache creation costs, cache read costs, and supported model
    restrictions when documented.
-   Only apply caching to the eligible repeated-prefix share.
-   Do not assume all repeated input tokens are cacheable if provider
    rules make them ineligible.
-   If cache pricing or eligibility is unknown, do not estimate caching
    savings for that model. Explain why.

### Batch pricing

-   Apply batch pricing only to the share of requests that can wait up
    to 24 hours and only where the provider/model supports a relevant
    batch mechanism.
-   Respect provider-specific batch discounts and constraints.
-   Keep non-eligible traffic at standard pricing.
-   Do not assume all providers offer identical batch discounts or
    service levels.

### Routing

-   Use an explicit, documented routing split between an appropriate
    small model and the selected primary model.
-   The default split must be an assumption, not a fact. Expose it in
    the report.
-   Route only the traffic share that is eligible for the simpler model
    and task.
-   Do not route traffic to a model that fails the workload's quality
    requirement.
-   Make the traffic segments mutually exclusive so the same request is
    not charged twice.

### Meterline committed capacity

-   Apply the assignment's assumed flat 20% discount only as a clearly
    labelled scenario.
-   Do not describe this as a verified real Meterline contract or
    guaranteed offer.
-   State the assumption in the UI and report.

### Preventing double-counting

Do not calculate each lever's saving independently against the original
baseline and then subtract all savings. Build a sequential or
segment-based calculation where every request/token segment has one
well-defined price path.

A recommended starting order is:

1.  Calculate baseline.
2.  Choose the eligible model plan and route eligible traffic segments.
3.  Apply caching to eligible repeated-prefix tokens on the selected
    model segments.
4.  Apply batch pricing to eligible request segments without charging
    the same token segment twice.
5.  Apply the committed-capacity scenario to the remaining eligible
    spend.

The precise ordering and interaction rules must be documented in
`ARCHITECTURE.md` and in code comments. If a provider's pricing rules
make a particular combination uncertain, do not stack the discounts. Use
a conservative scenario and explain the limitation.

The engine should return:

-   Baseline cost.
-   Cost after each sequential optimization stage.
-   Incremental savings contributed by each stage.
-   Final optimized cost.
-   Total savings.
-   Savings percentage.
-   Annualized savings.
-   Assumptions and exclusions.
-   Per-workload results.
-   Candidate model comparison.
-   Pricing provenance and calculation version.

All savings contributions must reconcile mathematically with the final
total. Never show a negative optimized cost. Handle zero-volume
workloads, missing prices, and unsupported levers explicitly.

## 2.4 Results page

Display:

-   Current monthly spend.
-   Optimized monthly spend.
-   Potential monthly savings.
-   Potential annual savings.
-   Percentage reduction.
-   Per-workload current model, current cost, recommendation, optimized
    cost, savings, and one-sentence reason.
-   Top three qualifying model options per workload, including price,
    quality tier, and trade-off.
-   A chart showing the incremental contribution of downgrade, caching,
    batch, and routing.
-   Assumptions, exclusions, and pricing verification date.

Savings-based messaging:

-   Above `$1,000/month`: prominently surface Meterline as a possible
    way to capture more savings and provide a call-booking path if a
    real destination is configured.
-   Below `$50/month`, or when the setup is already efficient: say so
    honestly and offer a price-drop alert signup.
-   Between those thresholds: show the actual savings and use a
    restrained, relevant CTA.

Do not make up a booking URL. If no real booking destination is
configured, show a clearly labelled contact/interest CTA or omit the
booking action.

The results page should be responsive, accessible, visually polished,
and suitable for screenshots and sharing.

## 2.5 Lead capture, storage, email, and abuse protection

Ask for email only after the user has seen the result. Collect:

-   Email --- required to save the report by email.
-   Company name --- optional.
-   Role --- optional.
-   Monthly LLM spend band --- optional.

Use a real backend database. Recommended implementation: PostgreSQL with
Prisma, hosted through Supabase or another reliable Postgres provider.

Send a transactional email through Resend, Postmark, or SES. The email
should contain a link to the saved report. Handle email provider errors
without losing the stored lead/report. Avoid duplicate submissions where
practical.

Required abuse controls:

-   Per-IP rate limiting on lead capture.
-   Per-IP rate limiting on the LLM endpoint.
-   Maximum plain-English input length.
-   Hard daily spend cap of `$5` on the LLM key.
-   Clear behavior when the cap is reached.

Implement a server-side spend guard. A simple in-memory counter is not
sufficient for a multi-instance/serverless deployment. Use a shared
atomic store or database-backed budget reservation mechanism. Account
for concurrent requests so they cannot all pass a stale budget check.
Track estimated or actual provider usage/cost where available. Fail
closed if the spend ledger is unavailable. Keep manual intake available
when the AI budget is exhausted.

Document rate limits, spend estimation assumptions, reset timezone, and
cap behavior.

## 2.6 Shareable public result URL

Every report must have a unique public URL.

Requirements:

-   Generate an unguessable public identifier, separate from internal
    database IDs.
-   Render the saved report at a public route.
-   Public report must exclude email and company name.
-   Public report may show model choices, volumes, costs, savings, and
    assumptions.
-   Generate a dynamic Open Graph image displaying the savings figure.
-   Include Twitter/X card metadata.
-   Ensure metadata is generated from public-safe report data only.
-   Do not leak private data through HTML, metadata, API responses,
    logs, or OG image generation.
-   Add appropriate caching and revalidation behavior.

------------------------------------------------------------------------

# 3. Recommended technology stack

Use this stack unless the existing repository has a compelling,
documented reason to differ:

  -----------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- -----------------------------------
  Framework                           Next.js App Router

  Language                            TypeScript

  Styling                             Tailwind CSS

  Components                          shadcn/ui

  Forms                               React Hook Form

  Validation                          Zod

  Database                            PostgreSQL

  ORM                                 Prisma

  LLM                                 Server-side provider SDK with
                                      structured output

  Email                               Resend

  Rate limiting / shared budget       Upstash Redis or equivalent atomic
                                      shared store

  Charts                              Recharts

  Unit testing                        Vitest

  Browser testing                     Playwright

  Deployment                          Vercel or equivalent

  CI                                  GitHub Actions
  -----------------------------------------------------------------------

Use a modular monolith. Avoid unnecessary microservices, queues,
authentication, and infrastructure complexity for this six-day MVP.

Keep provider-specific integrations behind small interfaces so the LLM
provider or email provider can be changed without rewriting product
logic.

------------------------------------------------------------------------

# 4. Suggested application routes

Implement these routes:

  -----------------------------------------------------------------------
  Route                               Purpose
  ----------------------------------- -----------------------------------
  `/`                                 Landing page and product
                                      explanation

  `/optimizer`                        Workload entry and AI intake

  `/report/[publicId]`                Public-safe report page

  `/api/intake`                       Natural-language extraction

  `/api/optimize`                     Validate workload and calculate
                                      deterministic results

  `/api/reports`                      Create/save report where
                                      appropriate

  `/api/reports/[publicId]`           Retrieve public-safe report data

  `/api/leads`                        Validate and store lead; trigger
                                      email

  `/api/alerts`                       Optional price-drop signup if
                                      included in MVP scope
  -----------------------------------------------------------------------

Do not expose internal database records directly. Use explicit request
and response schemas.

------------------------------------------------------------------------

# 5. Suggested project structure

Adapt this to the existing repository rather than blindly replacing it.

``` text
src/
  app/
    page.tsx
    optimizer/
      page.tsx
    report/
      [publicId]/
        page.tsx
    api/
      intake/
        route.ts
      optimize/
        route.ts
      reports/
        route.ts
        [publicId]/
          route.ts
      leads/
        route.ts
    opengraph-image.tsx

  components/
    landing/
    workload/
    intake/
    results/
    charts/
    leads/
    shared/
    ui/

  features/
    workload/
      schemas.ts
      types.ts
      form/
    intake/
      schemas.ts
      service.ts
      prompts.ts
    optimizer/
      engine.ts
      baseline.ts
      downgrade.ts
      caching.ts
      batch.ts
      routing.ts
      committed-capacity.ts
      types.ts
    reports/
      service.ts
      schemas.ts
    leads/
      service.ts
      schemas.ts

  lib/
    db.ts
    pricing/
      catalogue.ts
      sources.ts
      types.ts
    security/
      rate-limit.ts
      spend-guard.ts
    email/
      client.ts
      templates/
    money/
      decimal.ts
    env.ts

  types/

prisma/
  schema.prisma
  migrations/

tests/
  unit/
    optimizer/
    intake/
    pricing/
  integration/
  e2e/

docs/
  decisions/

.github/
  workflows/
    ci.yml

README.md
ARCHITECTURE.md
BUILD_LOG.md
RETRO.md
TESTS.md
PRICING_SOURCES.md
MODEL_TIERS.md
PROMPTS.md
GTM.md
UNIT_ECONOMICS.md
CUSTOMER_CONVERSATIONS.md
LANDING_COPY.md
METRICS.md
.env.example
```

Keep `PROMPTS.md` as the assignment-required documentation of the actual
AI intake prompts. This root `PROMPT.md` is the implementation
blueprint; do not confuse the two. The coding agent must create both
files with their distinct purposes.

------------------------------------------------------------------------

# 6. Data model and domain types

Design the Prisma schema only after agreeing on the domain model. At
minimum consider:

## Model

-   `id`
-   `provider`
-   `modelKey` --- stable internal identifier
-   `displayName`
-   `modelCategory` --- flagship, mid-tier, smallest
-   `inputPricePerMillion`
-   `outputPricePerMillion`
-   `cacheWritePricePerMillion` --- nullable
-   `cacheReadPricePerMillion` --- nullable
-   `batchPricingDetails` --- structured provider-specific data or a
    normalized relation
-   `supportedTasks`
-   `qualityTierMetadata`
-   `officialPricingUrl`
-   `pricingCheckedAt`
-   `isActive`

Do not use one generic cache or batch discount field if the provider's
actual rules require more detail.

## Report

-   Internal ID.
-   Unique public ID.
-   Created timestamp.
-   Calculation version.
-   Pricing snapshot/version.
-   Input assumptions.
-   Baseline total.
-   Optimized total.
-   Monthly savings.
-   Annual savings.
-   Savings percentage.
-   Detailed result JSON or normalized result records.
-   Optional lead relation.

## WorkloadLine

-   ID.
-   Report relation.
-   Current model relation or stable model key.
-   Requests per month.
-   Input tokens per request.
-   Output tokens per request.
-   Task type.
-   Quality requirement.
-   Repeated-prefix percentage.
-   Batch-eligible percentage.
-   Source/provenance for extracted values if applicable.

## Lead

-   ID.
-   Report relation.
-   Email.
-   Optional company name.
-   Optional role.
-   Optional spend band.
-   Consent/communication fields if needed.
-   Created timestamp.

## PricingSource

-   ID.
-   Provider.
-   Official URL.
-   Source type.
-   Checked date.
-   Notes.

Add indexes, uniqueness constraints, foreign keys, deletion behavior,
and appropriate decimal column types. Decide whether workload and
pricing snapshots should be normalized or stored as immutable JSON
snapshots; document the trade-off.

Use migrations. Do not rely on ad hoc production schema changes.

------------------------------------------------------------------------

# 7. Detailed six-day implementation plan

The six-day plan below is a delivery sequence, not permission to skip
validation. Start customer conversations and pricing research on Day 1
because they cannot be safely postponed.

## Day 1 --- Repository foundation, product model, and workload input

### Tasks

1.  Inspect repository and package manager.
2.  Initialize or verify Next.js App Router and TypeScript.
3.  Configure Tailwind and shadcn/ui.
4.  Configure ESLint, formatting, and strict TypeScript.
5.  Configure environment validation.
6.  Set up PostgreSQL and Prisma.
7.  Draft domain types and Zod schemas.
8.  Research the required providers, model catalogue, official pricing
    pages, and benchmark sources.
9.  Build landing page skeleton.
10. Build manual multi-workload input UI.
11. Add add/remove workload behavior.
12. Add browser persistence.
13. Begin three real customer conversations.

### Acceptance criteria

-   App starts locally.
-   Type check and lint pass.
-   User can create multiple workload lines.
-   All required fields are represented.
-   Invalid values are rejected with useful messages.
-   Form state survives reload.
-   At least one meaningful Git commit is made.
-   Pricing research is recorded with URLs and checked dates, not
    guesses.

## Day 2 --- Model catalogue and AI intake

### Tasks

1.  Complete the initial 18+ model catalogue with sourced prices.
2.  Add task and quality-tier metadata with supporting evidence.
3.  Implement server-side AI intake service.
4.  Write the extraction prompt and strict output schema.
5.  Validate model/provider IDs against the catalogue.
6.  Mark fields as provided, inferred, or missing.
7.  Build extracted-data review UI.
8.  Add editable values and confirmation step.
9.  Add timeout, invalid output, unavailable provider, and manual
    fallback states.
10. Add LLM endpoint rate limiting and input-length validation.
11. Begin the daily LLM spend ledger and cap enforcement.

### Acceptance criteria

-   AI extraction returns schema-valid data or a controlled error.
-   User can edit all extracted values.
-   Inferred values are visibly marked.
-   No calculation happens before confirmation.
-   AI failure never blocks manual input.
-   Full prompt is documented in root `PROMPTS.md` (assignment prompt
    documentation).
-   LLM secrets are server-only.

## Day 3 --- Deterministic cost engine

### Tasks

1.  Implement decimal-safe money utilities.
2.  Implement baseline cost calculation.
3.  Implement model eligibility and downgrade selection.
4.  Implement cache eligibility and pricing.
5.  Implement batch eligibility and pricing.
6.  Implement routing with explicit traffic splits.
7.  Implement committed-capacity scenario at 20%.
8.  Implement sequential/segment-based calculation to prevent
    double-counting.
9.  Return per-stage incremental savings and explanation metadata.
10. Add unit tests for all calculation stages.
11. Write `MODEL_TIERS.md` and `PRICING_SOURCES.md`.

### Acceptance criteria

-   Cost calculations are independent of React and the LLM.
-   Every price comes from the sourced catalogue.
-   Unsupported levers are excluded rather than guessed.
-   Combined savings reconcile with final optimized cost.
-   No request/token segment is charged twice.
-   No qualifying alternative results in a keep-current recommendation.
-   At least five cost-engine tests pass, including a no-double-counting
    test.

## Day 4 --- Results, persistence, and public report

### Tasks

1.  Build summary KPI section.
2.  Build per-workload recommendation cards/table.
3.  Build top-three model comparison.
4.  Build optimization contribution chart.
5.  Display assumptions and pricing freshness.
6.  Implement report persistence.
7.  Create unique public IDs.
8.  Implement public-safe report retrieval.
9.  Implement dynamic OG image and Twitter/X metadata.
10. Add savings-based CTA logic.
11. Test public report privacy.

### Acceptance criteria

-   Results are driven by real engine output.
-   Chart contributions reconcile with engine results.
-   Reports can be opened after a reload.
-   Public URL is unique and difficult to guess.
-   Public report excludes email and company name.
-   OG image contains savings without private information.
-   Low-savings users receive honest messaging.

## Day 5 --- Leads, email, security, CI, and deployment

### Tasks

1.  Implement lead form after results.
2.  Validate and persist leads.
3.  Associate lead with report.
4.  Integrate transactional email.
5.  Handle email delivery failures gracefully.
6.  Finish per-IP rate limits.
7.  Finish atomic daily LLM spend protection.
8.  Document cap behavior and reset timezone.
9.  Add GitHub Actions for lint, type-check, and tests on pushes to
    main.
10. Add integration and Playwright happy-path tests.
11. Deploy to Vercel or equivalent.
12. Configure production environment variables.
13. Verify production database migrations.

### Acceptance criteria

-   Lead is stored safely.
-   Email contains the correct report link.
-   Email provider failure does not erase the lead.
-   LLM spend cap cannot be bypassed by concurrent requests.
-   Manual workflow works when AI budget is exhausted.
-   CI passes.
-   Public deployment is reachable.

## Day 6 --- Quality, documentation, and submission

### Tasks

1.  Test all six MVP features end to end.
2.  Fix functional and responsive issues.
3.  Run Lighthouse mobile audits.
4.  Improve performance and accessibility.
5.  Complete all required documentation.
6.  Complete three genuine customer conversations and document them
    accurately.
7.  Write GTM and unit economics with explicit assumptions and
    arithmetic.
8.  Record demo video.
9.  Capture at least three screenshots.
10. Verify exact filenames and root placement.
11. Verify Git history across at least five distinct dates.
12. Verify final deployment and repository access.
13. Submit the required links and materials.

### Acceptance criteria

-   Lighthouse mobile: Performance at least 85, Accessibility at least
    90, Best Practices at least 90.
-   All mandatory files exist at repository root.
-   At least eight automated tests are documented and passing.
-   At least five distinct commit dates in the six-day window.
-   Public repo and live deployment are reachable.
-   Demo video and three screenshots are included.
-   No fake interviews, sources, prices, or test results.

------------------------------------------------------------------------

# 8. Frontend implementation requirements

Use a polished, trustworthy developer-focused SaaS aesthetic. The
results page is the product's most important visual surface.

## Visual direction

-   Clean, minimal, professional interface.
-   Light background with restrained accent color.
-   Strong typography hierarchy.
-   Clear spacing and alignment.
-   Consistent cards, borders, radii, and controls.
-   Responsive mobile-first layout.
-   Avoid excessive gradients, glassmorphism, decorative animations, and
    dashboard clutter.
-   Use accessible contrast and visible focus states.
-   Do not use fake customer logos, fake reviews, or unlabelled mock
    metrics.

## Landing page sections

1.  Header with product name and primary CTA.
2.  Hero explaining the problem and benefit.
3.  Primary "Analyze my LLM costs" CTA.
4.  How it works.
5.  Example optimization report, clearly labelled illustrative.
6.  Supported providers.
7.  Trust/explanation section describing transparent calculations.
8.  FAQ.
9.  Footer.

## Optimizer page

-   Provide two clear paths: describe workload or enter manually.
-   Allow multiple workload lines.
-   Use sensible grouping and progressive disclosure.
-   Clearly distinguish required from optional fields.
-   Explain tokens, caching, and batch eligibility in plain language.
-   Show inferred fields and warnings.
-   Preserve form state.
-   Make the calculate action unavailable until required values are
    valid and reviewed.

## Results page

-   Make the main savings figure immediately understandable.
-   Show current and optimized spend side by side.
-   Distinguish estimated savings from guaranteed savings.
-   Make model trade-offs readable.
-   Provide source links and verification dates.
-   Show why each lever applies or does not apply.
-   Ensure the chart has accessible labels and a textual equivalent.
-   Keep private lead details out of the public report.

## Accessibility and responsiveness

-   Semantic HTML.
-   Keyboard-operable controls.
-   Correct labels and descriptions.
-   Focus management for dialogs.
-   Error messages associated with fields.
-   Sufficient contrast.
-   Reduced-motion support.
-   No horizontal overflow on mobile.
-   Test small screens, tablet, and desktop.

------------------------------------------------------------------------

# 9. API contracts

Define Zod request/response schemas before implementing routes.

## POST `/api/intake`

Request:

``` ts
{
  description: string
}
```

Response should include:

``` ts
{
  workloads: Array<{
    provider: string | null;
    modelKey: string | null;
    requestsPerMonth: number | null;
    inputTokensPerRequest: number | null;
    outputTokensPerRequest: number | null;
    taskType: string | null;
    qualityRequirement: string | null;
    repeatedPrefixPercent: number | null;
    batchEligiblePercent: number | null;
    fieldProvenance: Record<string, "provided" | "inferred" | "missing">;
  }>;
  warnings: string[];
  requiresReview: true;
}
```

Do not force the model to guess unknown token counts or an exact model
from vague descriptions. Return null/missing and ask the user to
complete it.

## POST `/api/optimize`

Request:

``` ts
{
  workloads: WorkloadInput[];
  optimizationOptions?: OptimizationOptions;
}
```

The server must validate all workload IDs, ranges, model references, and
options before calculation.

Response:

``` ts
{
  calculationVersion: string;
  currency: "USD";
  baselineMonthlyCost: string;
  optimizedMonthlyCost: string;
  monthlySavings: string;
  annualSavings: string;
  savingsPercent: string;
  stages: OptimizationStageResult[];
  workloadResults: WorkloadResult[];
  assumptions: string[];
  exclusions: string[];
  pricingCheckedAt: string;
}
```

Use decimal strings or a clearly specified money representation in API
payloads. Do not serialize JavaScript `Decimal` or `BigInt` values
without a defined format.

## POST `/api/reports`

Create a report from validated input and calculated results. Return only
the public report URL and the minimum information the client needs.

## GET `/api/reports/[publicId]`

Return public-safe report data only. Do not include email, company name,
private lead notes, internal IDs, or secrets.

## POST `/api/leads`

Validate email and optional fields, store the lead, associate it with a
report, and trigger transactional email. Apply rate limiting and
anti-abuse controls.

All endpoints must use consistent error response shapes, appropriate
HTTP status codes, and server-side validation.

------------------------------------------------------------------------

# 10. Pricing catalogue and research rules

Pricing and model capability data change frequently. Research current
information when implementing; do not rely on remembered prices.

For every model:

-   Official model identifier.
-   Display name.
-   Provider.
-   Model category.
-   Input price per million tokens.
-   Output price per million tokens.
-   Cache write/read prices where applicable.
-   Batch pricing details where applicable.
-   Supported task assumptions.
-   Official pricing URL.
-   Date checked.
-   Any relevant pricing constraints.

Use official provider pricing pages as the source of truth for prices.
If an official page is ambiguous, record the ambiguity and avoid
unsupported assumptions.

For model quality tiers:

-   Use public benchmarks, leaderboards, or provider documentation.
-   Classify by task type, not a universal "best model" ranking.
-   Record source URL and date.
-   Note judgment calls and uncertainty.
-   Do not imply benchmark performance guarantees production quality.

The catalogue must support stale-price warnings. A price update must not
silently rewrite historical report calculations.

------------------------------------------------------------------------

# 11. Testing strategy

Minimum required: eight automated tests, including at least five
cost-engine tests and at least two AI-output validation tests.

Implement at least the following:

## Cost engine

1.  Baseline input/output token calculation.
2.  Cheapest qualifying downgrade candidate selected.
3.  Cache calculation uses correct cache read/write rates.
4.  Batch discount applies only to eligible traffic.
5.  Routing split allocates traffic correctly.
6.  Committed-capacity scenario applies 20% only where configured and
    eligible.
7.  Combined levers do not double-count savings.
8.  Missing price or unsupported pricing does not produce fabricated
    savings.
9.  Zero requests produce zero cost without errors.
10. Final stage savings reconcile with final optimized cost.

## AI intake

1.  Valid structured response is accepted.
2.  Invalid schema response is rejected.
3.  Unknown model key is not accepted.
4.  Missing values remain missing rather than being invented.
5.  Timeout/provider failure returns a controlled fallback response.

## Reports and security

1.  Public response omits email and company name.
2.  Public ID is unique and unguessable.
3.  Lead endpoint rate limit works.
4.  LLM endpoint rate limit works.
5.  Spend cap rejects calls after budget is exhausted.
6.  Concurrent calls cannot exceed the configured spend reservation.
7.  Email failure does not delete a persisted lead.
8.  Malformed browser-persisted form state is handled safely.

## End-to-end

Use Playwright to test:

1.  Landing page to manual optimizer.
2.  Add two workload lines and calculate.
3.  AI intake, review, edit, and calculate.
4.  Results to save report.
5.  Email submission and public report access.
6.  Public report privacy.

Document every automated test in `TESTS.md` with its file path, purpose,
and command to run.

------------------------------------------------------------------------

# 12. Security, reliability, and operational requirements

-   Validate environment variables at startup.
-   Keep secrets server-side.
-   Do not log API keys, raw email addresses unnecessarily, or sensitive
    request payloads.
-   Add request size limits.
-   Add rate limits.
-   Use a shared atomic spend budget.
-   Fail closed if spend accounting is unavailable.
-   Apply database constraints and safe query patterns.
-   Avoid exposing internal stack traces to users.
-   Use generic user-facing errors with server-side diagnostic logs.
-   Configure secure headers where appropriate.
-   Avoid leaking private report data through metadata, OG images, API
    responses, or caching.
-   Use idempotency or duplicate-submission protection for lead creation
    where appropriate.
-   Handle provider timeouts and transient failures.
-   Do not let AI-provider downtime block manual optimization.
-   Document retention and privacy behavior accurately. Do not claim
    data is deleted or not stored unless the implementation guarantees
    it.

------------------------------------------------------------------------

# 13. CI/CD and deployment

Create `.github/workflows/ci.yml` to run on every push to `main` and on
pull requests where practical.

Required jobs:

1.  Install dependencies using the repository's package manager and
    lockfile.
2.  Run lint.
3.  Run TypeScript type-check.
4.  Run automated tests.
5.  Fail the workflow if any required step fails.

Deployment checklist:

-   Production database configured.
-   Migrations applied safely.
-   Environment variables configured in hosting provider.
-   LLM key configured server-side.
-   LLM spend cap configured.
-   Email provider configured and sender verified.
-   Rate-limit store configured.
-   Public base URL configured.
-   Production health and primary flows checked.
-   No secrets committed.
-   Lighthouse mobile audit completed.

Use `.env.example` with variable names and descriptions only. Never put
real secrets in it.

Suggested environment variables (adapt to implementation):

``` env
DATABASE_URL=
DIRECT_URL=
OPENAI_API_KEY=
LLM_MODEL=
RESEND_API_KEY=
EMAIL_FROM=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
NEXT_PUBLIC_APP_URL=
LLM_DAILY_SPEND_CAP_USD=5
LLM_MAX_INPUT_CHARACTERS=
```

Only include variables actually used by the code. Validate required
values and document optional values.

------------------------------------------------------------------------

# 14. Required assignment documentation

Create all files at the repository root, in the exact names and formats
required by the assignment.

## Engineering files

### `README.md`

Must include:

-   2--3 sentences explaining what was built and who it is for.
-   At least three screenshots.
-   Demo video link.
-   Quick start: install, run locally, deploy.
-   Required environment variables.
-   Five meaningful engineering trade-offs in a Decisions section.
-   Deployed URL.

### `ARCHITECTURE.md`

Must include:

-   Mermaid or ASCII system diagram.
-   Data flow from plain-English input to final report.
-   Stack rationale.
-   LLM cost and latency controls.
-   How the system could handle 10,000 reports/day.
-   Cost-engine order and no-double-counting approach.
-   Privacy boundary between private leads and public reports.

### `BUILD_LOG.md`

Exactly six dated entries, one per day, using:

``` md
## Day 1 — YYYY-MM-DD
**Hours worked:** X
**Shipped today:** ...
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
```

Use honest entries. If a day was off, record zero hours and the reason.
Entries must reflect actual work and align with Git history.

### `RETRO.md`

Answer all five assignment questions, 150--400 words each:

1.  Hardest bug and how it was found.
2.  A decision reversed and why.
3.  How the intake prompt evolved, including a breaking input and fix.
4.  AI coding tools used, what was not trusted, and one caught mistake.
5.  Self-rating from 1--10 on discipline, code quality, design sense,
    problem-solving, and product thinking, with reasoning.

Do not write fictional experiences. Complete this based on actual
development.

### `TESTS.md`

List every automated test, its file name, coverage, and run command.
Ensure at least eight tests and the required category counts.

### `.github/workflows/ci.yml`

Runs lint, type-check, and tests on pushes to `main`. The latest commit
must have green checks.

### `PRICING_SOURCES.md`

List every model price with official URL and check date. Include cache
write/read prices and their source where supported.

### `MODEL_TIERS.md`

Document quality tiers per task type, evidence/source for each
placement, and judgment calls.

### `PROMPTS.md`

Document the full actual LLM intake prompt(s), output schema, why the
prompt was written that way, and prompt experiments that did not work.

## Entrepreneurial files

### `GTM.md` --- 300--700 words

Cover:

-   Exact target job title and company stage.
-   Trigger moment that makes them need the tool.
-   Specific communities/newsletters/Discord/X audiences.
-   Concrete plan for first 100 users in 30 days with no paid budget.
-   One distribution channel only Meterline can use.
-   Good week-one metrics.

### `UNIT_ECONOMICS.md` --- 300--700 words

Cover:

-   Converted customer value with margin and contract assumptions.
-   CAC by channel in the GTM plan.
-   Report → call → customer conversion rates required.
-   What must be true to reach \$1M ARR in 18 months.
-   Show the arithmetic and label assumptions.

### `CUSTOMER_CONVERSATIONS.md`

Document three real conversations, each 150--300 words, lasting 10--15
minutes, with people who pay for LLM APIs. Include:

-   Name or initials, with appropriate permission.
-   Role and company stage.
-   Approximate monthly LLM spend.
-   At least three direct quotes.
-   Most surprising thing said.
-   What changed in the product.

Do not invent or simulate interviews. If permission to name a person is
not given, use initials or an agreed anonymous description.

### `LANDING_COPY.md`

Include:

-   Hero headline of 10 words or fewer.
-   Subheadline of 25 words or fewer.
-   Primary CTA.
-   Social proof block, clearly labelled mocked if not real.
-   Five FAQs, including "Is my data stored?" and "How accurate is
    this?"

### `METRICS.md` --- 200--500 words

Include:

-   North Star metric and why.
-   Three input metrics.
-   What to instrument first.
-   What number would cause a change in direction.

Do not choose daily active users as the North Star for a tool used
occasionally.

------------------------------------------------------------------------

# 15. Git discipline

Use Conventional Commits:

-   `feat: add multi-workload input`
-   `feat: implement structured AI intake`
-   `feat: calculate baseline model cost`
-   `feat: add cache-aware optimization`
-   `fix: prevent double-counting batch traffic`
-   `test: cover routing cost allocation`
-   `docs: record verified provider pricing`
-   `chore: configure GitHub Actions`

Requirements:

-   Commits on at least five distinct calendar days in the six-day
    window.
-   Meaningful, focused commits.
-   No misleading "wip" or "update" messages.
-   Do not rewrite history to fake activity.
-   Keep the main branch in a working state.
-   Ensure CI is green on the latest commit.

------------------------------------------------------------------------

# 16. Bonus features --- only after MVP completion

Do not start these until all six MVP features work and have been tested.

Potential bonuses:

1.  Live spot-check: user submits a real prompt and compares
    current-model output with recommended-model output. Apply strict
    caps and clear privacy warnings.
2.  Usage CSV import for OpenAI or Anthropic exports.
3.  Price-change alerts that re-run saved reports and notify users.
4.  Embeddable widget.
5.  Launch blog post or X thread.

For each bonus, first define scope, privacy implications, cost limits,
and acceptance criteria.

------------------------------------------------------------------------

# 17. Definition of done

The application is not complete merely because the pages render.

The MVP is done only when:

-   [ ] A new visitor can use the application without an account.
-   [ ] Multiple workload lines can be entered.
-   [ ] At least six providers and 18 sourced model entries are
    available.
-   [ ] Form state persists across reloads.
-   [ ] Plain-English intake returns validated structured data.
-   [ ] Inferred values are visible and editable.
-   [ ] AI failure falls back to manual input.
-   [ ] Baseline cost is calculated deterministically.
-   [ ] Downgrade, caching, batch, and routing are implemented with
    documented eligibility.
-   [ ] Meterline's assumed 20% scenario is labelled accurately.
-   [ ] Optimization levers do not double-count.
-   [ ] Results show per-line breakdown and top qualifying model
    options.
-   [ ] Savings chart reconciles with calculation output.
-   [ ] Low-savings messaging is honest.
-   [ ] Reports are saved in a real database.
-   [ ] Email capture works after results are shown.
-   [ ] Transactional email sends a report link.
-   [ ] Public report URL works.
-   [ ] Public report excludes email and company name.
-   [ ] Dynamic OG image and Twitter/X metadata work.
-   [ ] LLM and lead endpoints are rate-limited.
-   [ ] LLM spend is capped at \$5/day with concurrency-safe accounting.
-   [ ] At least eight automated tests pass.
-   [ ] CI runs lint, type-check, and tests.
-   [ ] Production deployment is reachable.
-   [ ] Lighthouse mobile targets are met.
-   [ ] All required documentation files exist and contain truthful
    information.
-   [ ] Three real customer conversations are documented.
-   [ ] Demo video and at least three screenshots are available.
-   [ ] Git history meets the assignment requirement.

------------------------------------------------------------------------

# 18. First task --- begin implementation

Start by performing a repository audit. **Do not immediately generate
the whole application.**

Return:

1.  Existing repository structure.
2.  Existing framework, package manager, and dependencies.
3.  Current implementation status, if any.
4.  Gaps against this prompt.
5.  Proposed final folder structure.
6.  Proposed database entities and relationships.
7.  Proposed domain types and API contracts.
8.  External services and environment variables needed.
9.  Risks and assumptions.
10. A concrete Day 1 task checklist.

Then implement only Day 1 foundation and workload input. Run the
available checks and report their actual output. Stop after Day 1 and
wait for approval before moving to Day 2.

**The goal is a reliable, explainable, production-quality MVP---not the
largest amount of code generated in the shortest time.**
