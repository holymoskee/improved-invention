# CLAUDE.md

This file provides guidance for AI assistants (Claude and others) working in this repository.

## Repository Status

This repository is currently in its initial state with no committed code. The sections below establish conventions and workflows to follow as development begins.

## Project Setup

When initializing this project, document the following in this file:

- **Language / Runtime**: (e.g. Python 3.11, Node.js 20, Go 1.22)
- **Framework**: (e.g. FastAPI, Next.js, Django, Express)
- **Package manager**: (e.g. npm, pnpm, pip, cargo)
- **Primary purpose**: Describe what this application does

## Repository Structure

Once code is added, update this section to reflect the actual layout. A typical structure might look like:

```
/
├── src/           # Application source code
├── tests/         # Test files
├── docs/          # Documentation
├── scripts/       # Utility scripts
├── .github/       # GitHub Actions workflows and issue templates
├── CLAUDE.md      # This file
└── README.md      # Project overview for humans
```

## Development Workflow

### Getting Started

```bash
# Clone the repository
git clone <repo-url>
cd improved-invention

# Install dependencies (update command to match your stack)
# npm install
# pip install -r requirements.txt
# go mod download

# Run the application (update command to match your stack)
# npm run dev
# python -m app
# go run ./cmd/server
```

### Branch Strategy

- `main` — stable, production-ready code
- `claude/` — branches created by AI assistants (e.g. `claude/add-feature-xAbCd`)
- Feature branches should be short-lived and merged via pull request

### Making Changes

1. Create a branch from `main` following the naming convention above
2. Make focused, well-scoped changes
3. Write or update tests for any changed behavior
4. Commit with a clear message (see [Commit Messages](#commit-messages) below)
5. Push and open a pull request

## Commands

Update these with the actual commands once a build system is in place.

### Build

```bash
# Example — replace with real commands
npm run build
```

### Test

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Lint / Format

```bash
# Lint
npm run lint

# Format
npm run format
```

### Type Check

```bash
npm run typecheck
```

## Commit Messages

Use the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`, `perf`

**Examples:**

```
feat(auth): add JWT refresh token support
fix(api): handle null response from upstream service
docs: update setup instructions in CLAUDE.md
chore: upgrade dependencies to latest patch versions
```

## Code Conventions

### General

- Prefer explicit over implicit
- Keep functions small and focused (single responsibility)
- Avoid deep nesting — return early when possible
- Delete unused code rather than commenting it out
- Do not add comments that merely restate what the code does; comment the *why* when logic is non-obvious

### Naming

- Variables and functions: `camelCase` (JS/TS) or `snake_case` (Python/Go)
- Types, classes, and interfaces: `PascalCase`
- Constants: `UPPER_SNAKE_CASE` for true constants; otherwise follow the language convention
- Files: `kebab-case` for most languages; `snake_case` where the language ecosystem expects it

### Error Handling

- Propagate errors with context rather than swallowing them
- Validate at system boundaries (user input, external APIs); trust internal code
- Use typed errors / error codes where the caller needs to distinguish error kinds

### Testing

- Prefer unit tests for pure logic; integration tests for I/O boundaries
- Test behavior, not implementation details
- Name tests descriptively: `it('returns 404 when user does not exist')`
- Avoid mocking unless necessary; prefer in-memory fakes for external dependencies

## Environment Variables

Document required and optional environment variables here once they are established. Use a `.env.example` file (committed) to show the full set of variables. Never commit `.env` files containing real secrets.

```bash
# Example .env.example
APP_ENV=development
PORT=3000
DATABASE_URL=postgres://localhost:5432/mydb
```

## AI Assistant Guidelines

These instructions are specifically for AI assistants (Claude, etc.) working in this repo.

### Do

- Read existing code before modifying it — understand patterns in use before introducing new ones
- Follow the conventions established in this document and visible in the codebase
- Make small, focused commits; avoid mixing unrelated changes
- Update this CLAUDE.md when you establish new patterns or discover useful project-specific context
- Run the lint/test/build commands before declaring work complete
- Use `git push -u origin <branch>` and ensure the branch name starts with `claude/`

### Do Not

- Push directly to `main` — always use a feature branch and PR
- Introduce new dependencies without documenting why they are needed
- Leave `TODO` or `FIXME` comments without an associated issue or explanation
- Add speculative abstractions for hypothetical future requirements
- Suppress linter warnings without a comment explaining why

### Working with an Empty Repository

Since this repository has no existing code yet:

1. If asked to scaffold a new project, clarify the target language, framework, and runtime before writing files
2. Establish the project structure in a single commit so the initial layout is clear
3. Add a `README.md` and update this `CLAUDE.md` once the stack is decided
4. Set up CI (e.g. GitHub Actions) early so linting and tests run on every PR

## Contributing

When the project grows, add contributor guidelines here, including:

- How to run the full test suite locally
- How to add new features (e.g. feature flags, migrations)
- PR review expectations and merge criteria
- Release process

## License

Add the license here once decided.
