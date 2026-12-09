Use following prefixes for commit messages:
- `feat: ` for new features
- `refactor: ` for refactoring changes
- `fix: ` for bug fixes

Before making portfolio, content, asset, or design changes, read:
- `README.md`
- `docs/portfolio-context.md`

Automatically update `docs/portfolio-context.md` when new durable knowledge appears, including:
- source-of-truth decisions
- design/product decisions
- asset/content conventions
- project/client technical summaries
- testing or workflow expectations

Do not wait for an explicit reminder to document this knowledge. Do not document secrets, credentials, private keys, tokens, or temporary access details.

Run Playwright visual and interaction suites sequentially. They share the preview port and results directory. Standalone suites build before serving. Within `npm test`, both suites serve the same build checked by SEO.

Update AGENTS.md file(s) if needed after each change.

For implementation, define observable acceptance examples first (ATDD), use focused failing tests to drive behavior changes (TDD), and apply domain-driven design when domain rules warrant it. Use grill-me (grilling) to resolve material open decisions after checking the project sources.
