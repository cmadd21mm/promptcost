# PromptCost

**Estimate the cost of an AI workload.** Count prompt tokens and compare model prices with editable rates, output lengths and cache hit percentages.

[**Try PromptCost in your browser →**](https://cmadd21mm.github.io/promptcost/) · [All tools](https://cmadd21mm.github.io/)

[Download the standalone HTML](https://github.com/cmadd21mm/promptcost/releases/latest/download/PromptCost.html) for offline use.

![PromptCost walkthrough with sample data](demo.gif)

**Try this** — Set input to 10,000 tokens and compare 0% with 75% cached. For a real estimate, enter measured usage and check rates with your provider.

[View a still screenshot](preview.png)

## Compare a workload

Paste a prompt, set the expected completion length and enter the number of calls. For example, compare the default models at 10,000 calls, then set cached input to 70%. Expand **Edit USD rates** to add another provider, change prices or remove a model. Export the sorted results as CSV.

The tokenizer counts prompt text locally using [o200k_base](https://github.com/niieani/gpt-tokenizer). For another tokenizer, enter the measured input count after pasting. Editing the prompt resets that count.

Each estimate adds uncached input, cached input and output at their respective USD rates per million tokens, then multiplies the result by the call count. At $2 input, $0.50 cached and $8 output, one million input tokens with 50% cache hits and 100,000 output tokens cost $2.05.

### Assumptions

The starting rates are editable examples from the [GPT-4.1](https://developers.openai.com/api/docs/models/gpt-4.1), [mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini) and [nano](https://developers.openai.com/api/docs/models/gpt-4.1-nano) price tables. Check availability, current rates and cache eligibility before budgeting. The calculator assumes the same token counts across models. It excludes chat formatting, cache writes, hidden reasoning, tools, tiered pricing and taxes. Reloading clears changes.

## Build from source

Use Node.js 24 or later and npm.

```sh
git clone https://github.com/cmadd21mm/promptcost.git
cd promptcost
npm ci
npm test
npm run build
```

Open `dist/PromptCost.html`. The root `index.html` is the build template. All runtime code and styles are included in the generated file.

## Related tools

[ContextKit](https://github.com/cmadd21mm/contextkit) · [ModelRace](https://github.com/cmadd21mm/modelrace)

If PromptCost helped you, consider starring this repository so others can find it.

## Contributing

Bug reports are welcome. Include the browser and version, steps to reproduce and a small synthetic example. Keep credentials and personal data out of issues. Include a regression test with behavior changes.

[MIT license](LICENSE)
