export type Branch = { name: string; isDetached: boolean }

declare module 'claude-code' {
  interface PluginState {
    'branch-indicator': { branch: Branch | null }
  }
}
