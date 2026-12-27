@AGENTS.md

## Working rules

- Read PROJECT.md first. Don't scan the whole codebase.
- Open only files needed for the task. Search before opening; read only the relevant part of big files.
- Never read node_modules, .next, lock files or generated Prisma files.
- Minimal changes. No refactor, no extra features, no new packages without asking.
- Don't print full files or code in chat. Final reply: max 5 lines with files changed and what I should test.
- After changes run only the type check, not a full build.
- Never skip security checks to save tokens.
