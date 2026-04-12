import type { PokemonDetail } from '../types/pokemon'

const LABEL_OVERRIDES: Record<string, string> = {
  'mr-mime': 'Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'type-null': 'Type: Null',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'nidoran-female': 'Nidoran♀',
  'nidoran-male': 'Nidoran♂',
}

export function formatLabel(name: string): string {
  const key = name.toLowerCase()
  const special = LABEL_OVERRIDES[key]
  if (special) {
    return special
  }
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
