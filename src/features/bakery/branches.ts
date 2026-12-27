export const BRANCHES = { downtown: 'Centro', riverside: 'Beira-rio' }
export type Branch = keyof typeof BRANCHES

export function toBranch(value: unknown): Branch {
  return value === 'riverside' ? 'riverside' : 'downtown'
}
