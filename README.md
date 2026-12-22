# Agent-shoring website

One page with a 3D canal. A job travels through it as a boat, and only the founder opens the two gates.

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`. It also works without JavaScript or 3D.

| To change | Edit |
| --- | --- |
| Words, prices, services, questions, samples, contact email | `src/content.ts` |
| Colours, type, spacing | `src/tokens.css` |
| The 3D model | `src/scene/harbour.ts` |

Prices and promises follow `docs/pricing-and-offer.md` and `CLAUDE.md` in the agent-shoring repo.
When five clients have signed, set `foundingOpen` to `false`.

The FAQ list, slider and rolling numbers come from [Hairline UI](https://hairlineui.com) (MIT).

## Publishing

Every change merged to `main` is built and published to
https://xdominator365.github.io/agent-shoring-site/ by `.github/workflows/pages.yml`.
