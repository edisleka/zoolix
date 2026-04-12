/** Pokédex-style type accents (chips, stat bars). */
export const pokemonTypeColors: Record<string, string> = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
  fairy: '#EE99AC',
}

const CHIP_INK = '#0f172a'
const CHIP_ON_LIGHT = '#ffffff'

function relativeLuminance(hex: string): number {
  const h = hex.replace('#', '')
  if (h.length !== 6) {
    return 0.5
  }
  const r = Number.parseInt(h.slice(0, 2), 16) / 255
  const g = Number.parseInt(h.slice(2, 4), 16) / 255
  const b = Number.parseInt(h.slice(4, 6), 16) / 255
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  const R = lin(r)
  const G = lin(g)
  const B = lin(b)
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

/** Readable label color on a type chip given its background hex from `pokemonTypeColors`. */
export function getTypeChipForeground(backgroundHex: string): string {
  return relativeLuminance(backgroundHex) > 0.55 ? CHIP_INK : CHIP_ON_LIGHT
}

export function getPokemonTypeChipForeground(typeName: string, fallbackHex: string): string {
  const bg = pokemonTypeColors[typeName] ?? fallbackHex
  return getTypeChipForeground(bg)
}

/** Soft hero backgrounds per primary type. */
export const pokemonTypeSurfaces: Record<string, string> = {
  normal: '#f4f4ee',
  fire: '#fff4eb',
  water: '#eef4ff',
  electric: '#fffbeb',
  grass: '#f0faf0',
  ice: '#f0fafb',
  fighting: '#fceeed',
  poison: '#f7eef7',
  ground: '#faf6eb',
  flying: '#f4f1fd',
  psychic: '#fff0f4',
  bug: '#f6f7e8',
  rock: '#f9f6e8',
  ghost: '#f0edf6',
  dragon: '#f1edff',
  dark: '#f2eeeb',
  steel: '#f4f4f7',
  fairy: '#fdf2f5',
}

/** Zoolix Pokémon detail screen palette. */
export const zoolixDetailTheme = {
  screenBg: '#f8fafc',
  heroFallback: '#f1f5f9',
  ink: '#0f172a',
  inkSecondary: '#1e293b',
  slate: '#475569',
  slateMuted: '#64748b',
  border: '#e2e8f0',
  card: '#ffffff',
  typeFallback: '#64748b',
  activity: '#0f172a',
  statTrack: '#e2e8f0',
  hiddenBadgeBg: '#fef3c7',
  hiddenBadgeFg: '#b45309',
  cardShadow: '#0f172a',
} as const
