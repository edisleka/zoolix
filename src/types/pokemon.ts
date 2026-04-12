export type PokemonListItem = {
  name: string
  url: string
}

export type PokemonListResponse = {
  count?: number
  next?: string | null
  previous?: string | null
  results: PokemonListItem[]
}

export type PokemonTypeSlot = {
  slot: number
  type: { name: string; url: string }
}

export type PokemonStat = {
  base_stat: number
  stat: { name: string }
}

export type PokemonAbilitySlot = {
  slot: number
  is_hidden: boolean
  ability: { name: string; url: string }
}

export type PokemonSprites = {
  front_default: string | null
  other?: {
    'official-artwork'?: {
      front_default: string | null
    }
  }
}

export type PokemonDetail = {
  id: number
  name: string
  height: number
  weight: number
  types: PokemonTypeSlot[]
  stats: PokemonStat[]
  abilities: PokemonAbilitySlot[]
  sprites: PokemonSprites
}

export type PokemonSpeciesNamed = {
  name: string
}

export type PokemonSpeciesGenus = {
  genus: string
  language: PokemonSpeciesNamed
}

export type PokemonSpeciesFlavorEntry = {
  flavor_text: string
  language: PokemonSpeciesNamed
}

export type PokemonSpecies = {
  capture_rate: number
  base_happiness: number
  hatch_counter: number
  color: PokemonSpeciesNamed
  shape: PokemonSpeciesNamed
  genera: PokemonSpeciesGenus[]
  flavor_text_entries: PokemonSpeciesFlavorEntry[]
}
