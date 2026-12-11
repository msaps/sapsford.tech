# sapsford.tech

Personal website for Merrick Sapsford.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion

## Development

Install the standalone pnpm CLI using the [pnpm installation instructions](https://pnpm.io/installation#using-a-standalone-script). No separate Node.js installation, Corepack, or Volta is required. The project declares exact pnpm and Node.js versions in `package.json`; pnpm downloads and uses those versions when needed.

```bash
# Install dependencies using the committed lockfile
pnpm install --frozen-lockfile

# Verify the project-managed versions
pnpm --version
pnpm node --version

# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Agent and Git worktrees

Select the **sapsford.tech** environment in Codex to run `scripts/setup-worktree.sh` automatically and use its **Run Website** action. Claude Code runs the same setup on session start and after EnterWorktree; its hook requires a separate host `node` executable on PATH. The shared setup requires Bash, Git, standalone pnpm, and `lockf` on macOS or `flock` on Linux/WSL. pnpm supplies the project's managed Node runtime.

For a manual Git worktree, run `bash scripts/setup-worktree.sh` from the checkout, then `pnpm dev` or build and run `pnpm preview`. Each linked checkout receives a stable port in 5500–5799, stored in its ignored `.port` file. Servers listen on all interfaces and accept `valiant` as well as Vite's built-in hosts; on Valiant open `http://valiant:<port>/`. The primary checkout uses Vite's default development and preview ports. In Claude Desktop, select the **sapsford.tech** preview from the ignored `.claude/launch.json`. If setup rewrites an existing launch file, it retains the settings and removes JSONC comments.

To reassign a port, stop the server, remove that checkout's `.port`, and rerun setup. The script installs dependencies with the frozen lockfile. The site runs without local environment files.

Run `pnpm test:worktree` to verify setup and Claude hooks.
