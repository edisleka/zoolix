import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from '@react-navigation/native'
import { useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { getFavorites } from '../../../lib/favoritesStorage'
import {
  fetchPokemonList,
  getPokemonSpriteUrl,
} from '../../../lib/pokeapi'
import type { PokemonListItem } from '../../../types/pokemon'
import { formatLabel } from '../../../utils/pokemonDisplay'

const LIST_LIMIT = 150
const SEARCH_DEBOUNCE_MS = 300

export default function ZoolixScreen() {
  const router = useRouter()
  const [catalog, setCatalog] = useState<PokemonListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [favouriteNames, setFavouriteNames] = useState<Set<string>>(() => new Set())

  const refreshFavourites = useCallback(async () => {
    try {
      const list = await getFavorites()
      setFavouriteNames(new Set(list.map((x) => x.name.toLowerCase())))
    } catch {
      setFavouriteNames(new Set())
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void refreshFavourites()
    }, [refreshFavourites]),
  )

  useEffect(() => {
    let isMounted = true

    const loadPokemons = async () => {
      try {
        const items = await fetchPokemonList(LIST_LIMIT, 0)
        if (isMounted) {
          setCatalog(items)
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to fetch Pokemon')
        }
      }

      if (isMounted) {
        setLoading(false)
      }
    }

    loadPokemons()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(searchInput)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [searchInput])

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    if (!q) {
      return catalog
    }
    return catalog.filter((p) => formatLabel(p.name).toLowerCase().includes(q))
  }, [catalog, debouncedQuery])

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
        <Text>Loading Pokemon...</Text>
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>Failed to load Pokemon.</Text>
        <Text>{error}</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={filtered}
      keyExtractor={(item) => item.name}
      contentContainerStyle={styles.listContent}
      keyboardShouldPersistTaps='handled'
      keyboardDismissMode='on-drag'
      onScrollBeginDrag={() => Keyboard.dismiss()}
      ListHeaderComponent={
        <View style={styles.searchBlock}>
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder='Search in first 150…'
            placeholderTextColor='#94a3b8'
            autoCapitalize='none'
            autoCorrect={false}
            clearButtonMode='while-editing'
            style={styles.searchInput}
            accessibilityLabel='Search Pokémon by name'
          />
          <Pressable
            onPress={() => Keyboard.dismiss()}
            hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
            accessibilityRole='button'
            accessibilityLabel='Dismiss keyboard'
          >
            <Text style={styles.searchHint}>
              {filtered.length} of {catalog.length} shown
            </Text>
          </Pressable>
        </View>
      }
      ListEmptyComponent={
        <Pressable
          style={styles.empty}
          onPress={() => Keyboard.dismiss()}
          accessibilityRole='button'
          accessibilityLabel='Dismiss keyboard'
        >
          <Text style={styles.emptyTitle}>No matches</Text>
          <Text style={styles.emptySubtitle}>Try a different spelling or clear the search.</Text>
        </Pressable>
      }
      renderItem={({ item }) => {
        const isFavourite = favouriteNames.has(item.name.toLowerCase())
        return (
          <Pressable
            style={[styles.row, isFavourite && styles.rowFavourite]}
            onPress={() => {
              Keyboard.dismiss()
              router.push({
                pathname: '/zoolix/[id]',
                params: { id: item.name },
              })
            }}
            accessibilityLabel={
              isFavourite
                ? `${formatLabel(item.name)}, favorite`
                : formatLabel(item.name)
            }
          >
            <Image
              source={{
                uri: getPokemonSpriteUrl(item.url),
              }}
              style={styles.image}
            />
            <Text style={styles.rowText}>{formatLabel(item.name)}</Text>
            {isFavourite ? (
              <View style={styles.starBadge} accessibilityElementsHidden>
                <Ionicons name='star' size={20} color='#d97706' />
              </View>
            ) : null}
          </Pressable>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  listContent: {
    padding: 12,
    paddingTop: 8,
    gap: 8,
    flexGrow: 1,
  },
  searchBlock: {
    marginBottom: 12,
    gap: 6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#0f172a',
  },
  searchHint: {
    fontSize: 12,
    color: '#64748b',
    paddingHorizontal: 4,
  },
  empty: {
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },
  rowFavourite: {
    borderColor: 'rgba(245, 158, 11, 0.75)',
    backgroundColor: '#fffbeb',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  rowText: {
    flex: 1,
    fontSize: 16,
    color: '#0f172a',
  },
  starBadge: {
    padding: 2,
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  image: {
    width: 48,
    height: 48,
  },
})
