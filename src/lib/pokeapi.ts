import type { PokemonListItem, PokemonListResponse } from '../types/pokemon'

export const BASE_URL = 'https://pokeapi.co/api/v2'
export const SPRITE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

export async function fetchPokemonList(limit = 30, offset = 0): Promise<PokemonListItem[]> {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`)

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const data: PokemonListResponse = await response.json()
  return data.results
}

export function getPokemonSpriteUrl(url: string): string {
  const parts = url.split('/').filter(Boolean)
  const id = parts[parts.length - 1] ?? ''
  if (!id) {
    return ''
  }
  return `${SPRITE_URL}/${id}.png`
}
