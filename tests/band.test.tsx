import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'branch-indicator',
  component: 'AbovePrompt',
  surface: 'terminal',
  props: { hasSurvey: false },
} as const

function git(on: any, stdout: string, exitCode = 0) {
  on('session.cwd', () => ({ value: '/repo' }))
  on('process.run', () => ({
    value: { exitCode, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))
  on('tool.call', () => ({ result: {} }))
}

test('main is shown as a warning', async ($, on) => {
  git(on, 'main\n')
  await $.tool.call({ tool: 'Bash', command: 'git checkout main' })
  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /main/ }))?.text).toBe('⎇ main — create a branch before committing')
  await ui.unmount()
})

test('a feature branch is shown plainly', async ($, on) => {
  git(on, 'feat/x\n')
  await $.tool.call({ tool: 'Bash', command: 'git checkout -b feat/x' })
  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /feat/ }))?.text).toBe('⎇ feat/x')
  await ui.unmount()
})

test('outside a repo nothing is drawn by the mod', async ($, on) => {
  git(on, '', 128)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})
