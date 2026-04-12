import type {
  PokemonDetail,
  PokemonListItem,
  PokemonListResponse,
  PokemonSpecies,
} from '../types/pokemon'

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

export function getPokemonSpriteUrlById(id: number): string {
  return `${SPRITE_URL}/${id}.png`
}

export async function fetchPokemonDetail(
  nameOrId: string,
  options?: { signal?: AbortSignal },
): Promise<PokemonDetail> {
  const encoded = encodeURIComponent(nameOrId.toLowerCase())
  const response = await fetch(`${BASE_URL}/pokemon/${encoded}`, {
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<PokemonDetail>
}

export async function fetchPokemonSpecies(
  nameOrId: string,
  options?: { signal?: AbortSignal },
): Promise<PokemonSpecies> {
  const encoded = encodeURIComponent(nameOrId.toLowerCase())
  const response = await fetch(`${BASE_URL}/pokemon-species/${encoded}`, {
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json() as Promise<PokemonSpecies>
}
