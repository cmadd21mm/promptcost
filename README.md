# PromptCost

[Compare token costs](https://cmadd21mm.github.io/promptcost/) · [Use offline](https://github.com/cmadd21mm/promptcost/releases/latest/download/PromptCost.html)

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

## Check the assumptions

The starting rates are editable examples from the [GPT-4.1](https://developers.openai.com/api/docs/models/gpt-4.1), [mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini) and [nano](https://developers.openai.com/api/docs/models/gpt-4.1-nano) price tables. Check availability, current rates and cache eligibility before budgeting. The calculator assumes the same token counts across models. It excludes chat formatting, cache writes, hidden reasoning, tools, tiered pricing and taxes. Reloading clears changes.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/PromptCost.html`. The root `index.html` is a template.
