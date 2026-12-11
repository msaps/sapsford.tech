import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import ts from 'typescript'
import { firstWorktreePort, lastWorktreePort, readWorktreePort } from './worktree-port.ts'

const root = process.cwd()
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).replace(/\n$/, '')

function writeLocalFile(file, content) {
  const temporary = `${file}.tmp-${randomUUID()}`
  try {
    writeFileSync(temporary, content, { flag: 'wx', mode: 0o600 })
    renameSync(temporary, file)
  } finally {
    rmSync(temporary, { force: true })
  }
}

function portIsFree(port) {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE' || error.code === 'EACCES') resolve(false)
      else reject(error)
    })
    server.listen(port, '0.0.0.0', () => server.close(() => resolve(true)))
  })
}

// Setup holds a common Git lock across both the allocation and the .port write.
async function allocatePort(otherWorktrees) {
  const claimed = new Set(otherWorktrees.map(readWorktreePort))
  const current = readWorktreePort(root)
  if (current !== undefined && !claimed.has(current)) return current

  for (let port = firstWorktreePort; port <= lastWorktreePort; port++) {
    if (claimed.has(port) || !(await portIsFree(port))) continue
    writeLocalFile('.port', `${port}\n`)
    return port
  }
  throw new Error(`No website worktree port is available in ${firstWorktreePort}–${lastWorktreePort}`)
}

function configureClaudePreview(port) {
  mkdirSync('.claude', { recursive: true })
  const file = '.claude/launch.json'
  const existing = lstatSync(file, { throwIfNoEntry: false })
  if (existing && !existing.isFile()) throw new Error(`Expected a regular file at ${file}`)

  const original = existing && readFileSync(file, 'utf8')
  const parsed = original === undefined ? undefined : ts.parseConfigFileTextToJson(file, original)
  if (parsed?.error) throw new Error(`Invalid JSON in ${file}: ${ts.flattenDiagnosticMessageText(parsed.error.messageText, '\n')}`)
  const launch = parsed ? parsed.config : { version: '0.0.1', configurations: [] }
  if (!Array.isArray(launch?.configurations)) throw new Error(`Expected configurations in ${file}`)

  const name = 'sapsford.tech'
  launch.configurations = launch.configurations.filter((entry) => entry?.name !== name)
  launch.configurations.push({
    name,
    runtimeExecutable: 'pnpm',
    runtimeArgs: ['dev', '--port', String(port), '--strictPort'],
    port,
    autoPort: false,
  })

  const content = `${JSON.stringify(launch, null, 2)}\n`
  if (content !== original) writeLocalFile(file, content)
}

let port = 5173
if (git('rev-parse', '--absolute-git-dir') !== git('rev-parse', '--path-format=absolute', '--git-common-dir')) {
  const worktrees = git('worktree', 'list', '--porcelain', '-z')
    .split('\0')
    .filter((entry) => entry.startsWith('worktree '))
    .map((entry) => entry.slice('worktree '.length))

  port = await allocatePort(worktrees.filter((directory) => directory !== root))
}

configureClaudePreview(port)
console.log(port)
