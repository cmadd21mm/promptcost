# PromptCost

[Compare token costs](https://cmadd21mm.github.io/promptcost/) · [Use offline](https://github.com/cmadd21mm/promptcost/releases/latest/download/PromptCost.html)

## Find the extra charge

Choose **Audit mixed usage** or open [mixed.csv](mixed.csv). The three fictional requests use three different models. Expected cost is $0.0235. The file bills $0.0236. The itemized audit locates the $0.0001 difference on request 3. The chart separately estimates switching the entire workload to each model at the active rates. Substitutions assume unchanged token counts.

With a model column, each row must match a price. Identifiers ignore case and treat spaces as hyphens. Add an optional date (YYYY-MM-DD) and pin complete rate sheets for earlier periods. Each request uses the latest sheet on or before its date. The editor wins ties. Undated requests use the editor. Missing rates stop the audit. Pinned sheets last for this tab only. Save JSON copies before reloading.

The [bundled reference](rates.json) records standard text prices and source links on the observation date. It makes no claim about earlier prices. Use your actual contract rates for reconciliation. Calculations use floating point and the display rounds to six decimals.

## Compare one workload

How much would a cached prompt actually save? In the calculator, set input to 10,000 tokens, output to 400, requests to 10,000 and cached input to 75%. Use the example rates of \$2, \$0.50 and \$8 per million tokens.

| Component | Tokens across all calls | USD |
| --- | ---: | ---: |
| Regular input | 25,000,000 | 50.00 |
| Cached input | 75,000,000 | 37.50 |
| Output | 4,000,000 | 32.00 |
| **Total** | | **119.50** |

The same calls without caching would cost \$232.00. The \$112.50 difference comes entirely from input. **Cached input** is the share of input tokens billed at the cached rate, even when only part of a request is cached.

![PromptCost workload settings and stacked input and output costs](preview.png)

Expand **Edit USD rates** to change prices or add a provider. The CSV records rates, counts, component costs and savings. It omits the prompt.

The tokenizer counts prompt text locally using [o200k_base](https://github.com/niieani/gpt-tokenizer). For another tokenizer, enter the measured input count after pasting. Editing the prompt resets that count.

## Reconcile a usage export

Choose **Try 3 requests** or import [usage.csv](usage.csv). The fictional first request costs (6,000 × 2 + 4,000 × 0.50 + 1,000 × 8) / 1,000,000 = $0.022. The next two cost $0.003 and $0.004. The $0.029 total should match the first GPT-4.1 example rate. Other models show hypothetical differences against the same bill.

Use nonnegative integer input_tokens, cached_tokens and output_tokens. Include cached tokens in input. Supply billed_usd on every row or omit the column. For comparisons without a model column, import one workload per file (10 MB, 100,000 calls maximum). No prompt text or account identifiers are needed. Without model tags, comparison rates apply uniformly across the file. The sheet date labels your assumptions and does not verify historical prices. Save dated JSON files to reuse earlier rates.

## Check the assumptions

The starting rates are editable examples from the [GPT-4.1](https://developers.openai.com/api/docs/models/gpt-4.1), [mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini) and [nano](https://developers.openai.com/api/docs/models/gpt-4.1-nano) price tables. Check availability, current rates and cache eligibility before budgeting. The calculator assumes the same token counts across models. It excludes chat formatting, cache writes, hidden reasoning, tools, tiered pricing and taxes. Reloading clears changes.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/PromptCost.html`. The root `index.html` is a template.
