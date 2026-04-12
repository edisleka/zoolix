import type { PokemonStat } from '../types/pokemon'

export function computeBaseStatTotal(stats: PokemonStat[]): number {
  return stats.reduce((sum, s) => sum + s.base_stat, 0)
}

export function strongestStat(stats: PokemonStat[]): PokemonStat | null {
  if (!stats.length) {
    return null
  }
  return stats.reduce((a, b) => (a.base_stat >= b.base_stat ? a : b))
}

export function sumStatsByNames(stats: PokemonStat[], names: string[]): number {
  const set = new Set(names)
  return stats.filter((s) => set.has(s.stat.name)).reduce((sum, s) => sum + s.base_stat, 0)
}
