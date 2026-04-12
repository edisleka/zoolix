import { Platform } from 'react-native'

const STORAGE_KEY = '@zoolix/favorites'

export type FavoriteEntry = {
  /** Lowercase PokéAPI species name */
  name: string
  id: number
}

type NativeAsyncStorage = {
  getItem: (key: string) => Promise<string | null>
  setItem: (key: string, value: string) => Promise<void>
}

const memoryFallback = new Map<string, string>()
let useMemoryOnly = false

/** Serializes add/remove/toggle so concurrent read-modify-write cannot interleave. */
let mutationTail: Promise<void> = Promise.resolve()

async function withMutationLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = mutationTail
  let release!: () => void
  mutationTail = new Promise<void>((resolve) => {
    release = resolve
  })
  await previous
  try {
    return await fn()
  } finally {
    release()
  }
}

function getWebItem(key: string): string | null {
  if (typeof globalThis.localStorage === 'undefined') {
    return memoryFallback.get(key) ?? null
  }
  try {
    return globalThis.localStorage.getItem(key) ?? memoryFallback.get(key) ?? null
  } catch {
    return memoryFallback.get(key) ?? null
  }
}

function setWebItem(key: string, value: string): void {
  if (typeof globalThis.localStorage === 'undefined') {
    memoryFallback.set(key, value)
    return
  }
  try {
    globalThis.localStorage.setItem(key, value)
  } catch {
    memoryFallback.set(key, value)
  }
}

function getNativeModule(): NativeAsyncStorage | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@react-native-async-storage/async-storage')
      .default as NativeAsyncStorage
  } catch {
    return null
  }
}

async function storageGetItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return getWebItem(key)
  }
  if (useMemoryOnly) {
    return memoryFallback.get(key) ?? null
  }
  const native = getNativeModule()
  if (!native) {
    useMemoryOnly = true
    return memoryFallback.get(key) ?? null
  }
  try {
    return await native.getItem(key)
  } catch {
    useMemoryOnly = true
    return memoryFallback.get(key) ?? null
  }
}

async function storageSetItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    setWebItem(key, value)
    return
  }
  if (useMemoryOnly) {
    memoryFallback.set(key, value)
    return
  }
  const native = getNativeModule()
  if (!native) {
    useMemoryOnly = true
    memoryFallback.set(key, value)
    return
  }
  try {
    await native.setItem(key, value)
  } catch {
    useMemoryOnly = true
    memoryFallback.set(key, value)
  }
}

async function readList(): Promise<FavoriteEntry[]> {
  try {
    const raw = await storageGetItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.filter(
      (x): x is FavoriteEntry =>
        x != null &&
        typeof x === 'object' &&
        typeof (x as FavoriteEntry).name === 'string' &&
        typeof (x as FavoriteEntry).id === 'number',
    )
  } catch {
    return []
  }
}

async function writeList(list: FavoriteEntry[]): Promise<void> {
  await storageSetItem(STORAGE_KEY, JSON.stringify(list))
}

export async function getFavorites(): Promise<FavoriteEntry[]> {
  return readList()
}

export async function isFavorite(name: string): Promise<boolean> {
  const key = name.toLowerCase()
  const list = await readList()
  return list.some((x) => x.name === key)
}

export async function addFavorite(entry: FavoriteEntry): Promise<void> {
  return withMutationLock(async () => {
    const key = entry.name.toLowerCase()
    const list = await readList()
    const next = list.filter((x) => x.name !== key)
    next.unshift({ name: key, id: entry.id })
    await writeList(next)
  })
}

export async function removeFavorite(name: string): Promise<void> {
  return withMutationLock(async () => {
    const key = name.toLowerCase()
    const list = await readList()
    await writeList(list.filter((x) => x.name !== key))
  })
}

export async function toggleFavorite(entry: FavoriteEntry): Promise<boolean> {
  return withMutationLock(async () => {
    const key = entry.name.toLowerCase()
    const list = await readList()
    const exists = list.some((x) => x.name === key)
    if (exists) {
      await writeList(list.filter((x) => x.name !== key))
      return false
    }
    const next = list.filter((x) => x.name !== key)
    next.unshift({ name: key, id: entry.id })
    await writeList(next)
    return true
  })
}
