import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Branch } from '../types'

const branch = atom({ plugin: 'branch-indicator', key: 'branch' } as const, null)

const PROTECTED = new Set(['main', 'master'])

async function readBranch($: EngineInterface): Promise<Branch | null> {
  const cwd = await $.session.cwd()
  const head = await $.process.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], { cwd, timeoutMs: 2000 })
  if (head.exitCode !== 0) {
    return null
  }
  const name = head.stdout.trim()
  if (name !== 'HEAD') {
    return { name, isDetached: false }
  }
  const sha = await $.process.run(['git', 'rev-parse', '--short', 'HEAD'], { cwd, timeoutMs: 2000 })
  return { name: sha.stdout.trim() || 'HEAD', isDetached: true }
}

async function refresh($: EngineInterface): Promise<void> {
  const next = await readBranch($).catch(() => null)
  const current = await read($, branch)
  if (current?.name !== next?.name || current?.isDetached !== next?.isDetached) {
    await update($, branch, () => next)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await refresh($)
    // Catches branch switches made outside Claude, e.g. in another terminal.
    $.clock.every(5000, () => void refresh($))
    return result
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const result = await next(e)
    await refresh($)
    return result
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const current = await read($, branch)
    if (e.props.hasSurvey || current === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    if (current.isDetached) {
      return (
        <Box>
          <Text color="warning">⎇ detached at {current.name}</Text>
        </Box>
      )
    }

    if (PROTECTED.has(current.name)) {
      return (
        <Box>
          <Text color="error" bold>
            ⎇ {current.name} — create a branch before committing
          </Text>
        </Box>
      )
    }

    return (
      <Box>
        <Text color="success">⎇ {current.name}</Text>
      </Box>
    )
  })
}
