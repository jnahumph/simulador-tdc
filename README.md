# Credit Card Payment Simulator (Simulador TDC)

An educational, browser-based product prototype that helps credit card users in Mexico understand the potential cost and duration of different repayment strategies.

## Product context

**Problem:** Credit card statements can make it difficult to understand how monthly payments affect outstanding balances and accumulated interest.

**Target users:** Credit card holders who want to compare repayment options using their own statement information.

**My role:** Product Manager and AI-assisted prototype developer. I translated financial business rules into a functional product, using OpenAI Codex to support implementation and iteration.

## MVP capabilities

- Manual entry of credit card statement information.
- Comparison of minimum and customized payment scenarios.
- Amortization schedule and visualization of balances and accumulated interest.
- Variable payments, new monthly purchases and fees.
- Input validation, warnings and results export.
- Local browser storage; no account, backend or external API is required.

## AI-assisted development

The prototype combines product definition and financial domain knowledge with AI-assisted software development. Codex supported the translation of requirements into code and iterative implementation. The application itself is a deterministic calculator, not an AI prediction system.

## Technical stack

React, TypeScript, Vite and Tailwind CSS.

The calculation logic is separated from presentation components. All calculations run in the browser.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:4173/.

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`. The project is configured for deployment under `/simulador-tdc/` on GitHub Pages.

## Product validation scenarios

Examples of scenarios to validate include zero or invalid inputs, payments that do not cover interest, variable payments and differences between repayment strategies. These are proposed acceptance scenarios, not a claim of completed automated testing.

## Future opportunities

- Expand automated tests for financial calculation edge cases.
- Improve accessibility and add an English-language interface.
- Gather user feedback on clarity and usefulness.

## Educational disclaimer

This prototype provides estimates for educational purposes. Actual bank calculations may vary based on statement dates, average balances, fees, promotions and transactions. Results do not replace official bank information or financial advice.

The interface is currently in Spanish.
