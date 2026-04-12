import type { PokemonDetail } from '../types/pokemon'

export function formatLabel(name: string): string {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function formatStatName(name: string): string {
  const labels: Record<string, string> = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense',
    'special-attack': 'Sp. Atk',
    'special-defense': 'Sp. Def',
    speed: 'Speed',
  }
  return labels[name] ?? formatLabel(name)
}

export function resolveArtworkUrl(pokemon: PokemonDetail): string | null {
  const official =
    pokemon.sprites.other?.['official-artwork']?.front_default ?? null
  if (official) {
    return official
  }
  return pokemon.sprites.front_default
}
