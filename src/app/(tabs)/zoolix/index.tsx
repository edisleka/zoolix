import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import {
  fetchPokemonList,
  getPokemonSpriteUrl,
} from '../../../lib/pokeapi'
import type { PokemonListItem } from '../../../types/pokemon'

export default function ZoolixScreen() {
  const PAGE_SIZE = 30
  const router = useRouter()
  const [pokemons, setPokemons] = useState<PokemonListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null)
  const isLoadingMoreRef = useRef(false)

  useEffect(() => {
    let isMounted = true

    const loadPokemons = async () => {
      try {
        const initialPokemons = await fetchPokemonList(PAGE_SIZE, 0)
        if (isMounted) {
          setPokemons(initialPokemons)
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
  }, [PAGE_SIZE])

  const loadMorePokemons = async () => {
    if (isLoadingMoreRef.current || loadingMore || loading || error) {
      return
    }

    isLoadingMoreRef.current = true
    setLoadingMore(true)
    setLoadMoreError(null)
    try {
      const nextBatch = await fetchPokemonList(PAGE_SIZE, pokemons.length)
      if (nextBatch.length > 0) {
        setPokemons((prev) => [...prev, ...nextBatch])
      }
    } catch (err) {
      setLoadMoreError(
        err instanceof Error ? err.message : 'Failed to load more Pokemon',
      )
    } finally {
      isLoadingMoreRef.current = false
      setLoadingMore(false)
    }
  }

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
      data={pokemons}
      keyExtractor={(item) => item.name}
      contentContainerStyle={styles.listContent}
      onEndReached={loadMorePokemons}
      onEndReachedThreshold={0.4}
      ListFooterComponent={
        loadingMore ? (
          <View style={styles.footerLoader}>
            <ActivityIndicator />
          </View>
        ) : loadMoreError ? (
          <View style={styles.footerMessage}>
            <Text style={styles.footerErrorText}>{loadMoreError}</Text>
            <Pressable onPress={() => setLoadMoreError(null)}>
              <Text style={styles.footerDismiss}>Dismiss</Text>
            </Pressable>
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <Pressable
          style={styles.row}
          onPress={() =>
            router.push({
              pathname: '/zoolix/[id]',
              params: { id: item.name },
            })
          }
        >
          <Image
            source={{
              uri: getPokemonSpriteUrl(item.url),
            }}
            style={styles.image}
          />
          <Text style={styles.rowText}>{item.name}</Text>
        </Pressable>
      )}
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
    gap: 8,
  },
  footerLoader: {
    paddingVertical: 12,
  },
  footerMessage: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    gap: 8,
    alignItems: 'center',
  },
  footerErrorText: {
    color: '#b00020',
    fontSize: 14,
    textAlign: 'center',
  },
  footerDismiss: {
    fontSize: 14,
    color: '#1565c0',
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
  rowText: {
    textTransform: 'capitalize',
    fontSize: 16,
  },
  image: {
    width: 48,
    height: 48,
  },
})
