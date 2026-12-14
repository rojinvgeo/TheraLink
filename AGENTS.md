# Project Rules

## Development

- Follow Karpathy coding principles.
- Understand the requirement before making changes.
- Inspect existing code and follow the existing architecture.
- Keep solutions simple, clean, and maintainable.
- Fix the root cause, not just the symptoms.
- Avoid unnecessary dependencies and unrelated changes.
- Preserve existing functionality.

## Testing

- Use Playwright for UI and end-to-end testing.
- Run headed Playwright tests for affected user flows.
- Perform targeted gap testing after every functional change.
- Test directly impacted existing functionality.
- Run relevant unit, integration, lint, and build checks.
- Run full regression testing before production releases.
- Fix failures and retest before marking tasks as complete.
- Never report unverified tests as passed.

## Security and Safety

- Follow security best practices.
- Never hardcode credentials or secrets.
- Never perform destructive database operations without approval.
- Never deploy to production without explicit approval.
- After all relevant tests, lint, and build checks pass, commit changes and push to `developer`.

## Communication

- Use Caveman skill for concise communication.
- Explain everything in simple English.
- Write code, comments, and documentation in English.

## Task Completion

After completing each task, report:

- What was changed.
- Testing results.
- Remaining issues, if any.
