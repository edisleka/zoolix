import type { PokemonSpecies } from '../types/pokemon'

export function pickEnglishGenus(species: PokemonSpecies): string | null {
  const g = species.genera.find((x) => x.language.name === 'en')
  return g?.genus ?? null
}

export function pickEnglishFlavorText(species: PokemonSpecies): string | null {
  const en = species.flavor_text_entries.filter((e) => e.language.name === 'en')
  if (!en.length) {
    return null
  }
  const raw = en[en.length - 1].flavor_text
  return raw.replace(/\f/g, ' ').replace(/\s+/g, ' ').trim()
}
