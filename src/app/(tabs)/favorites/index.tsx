import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from '@react-navigation/native'
import { useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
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
  getFavorites,
  removeFavorite,
  type FavoriteEntry,
} from '../../../lib/favoritesStorage'
import { getPokemonSpriteUrlById } from '../../../lib/pokeapi'
import { zoolixDetailTheme } from '../../../theme/colors'
import { formatLabel } from '../../../utils/pokemonDisplay'

export default function FavoritesScreen() {
  const router = useRouter()
  const [items, setItems] = useState<FavoriteEntry[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const list = await getFavorites()
      setItems(list)
    } finally {
      setLoading(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      void refresh()
    }, [refresh]),
  )

  const onRemove = async (name: string) => {
    await removeFavorite(name)
    setItems((prev) => prev.filter((x) => x.name !== name.toLowerCase()))
  }

  const listEmpty = !loading && items.length === 0

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.name}
      contentContainerStyle={
        loading || listEmpty ? styles.listContentGrow : styles.listContent
      }
      ListEmptyComponent={
        loading ? (
          <View style={styles.centeredInList}>
            <ActivityIndicator size='large' color={zoolixDetailTheme.activity} />
            <Text style={styles.muted}>Loading favorites…</Text>
          </View>
        ) : (
          <View style={styles.empty}>
            <Ionicons name='star-outline' size={48} color={zoolixDetailTheme.slateMuted} />
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptySubtitle}>
              Open a Pokémon in Zoolix and tap the star on the detail screen to save it here.
            </Text>
          </View>
        )
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Pressable
            style={styles.rowMain}
            onPress={() =>
              router.push({
                pathname: '/zoolix/[id]',
                params: { id: item.name },
              })
            }
          >
            <Image
              source={{ uri: getPokemonSpriteUrlById(item.id) }}
              style={styles.image}
            />
            <Text style={styles.rowText}>{formatLabel(item.name)}</Text>
          </Pressable>
          <Pressable
            style={styles.removeHit}
            onPress={() => onRemove(item.name)}
            accessibilityLabel={`Remove ${formatLabel(item.name)} from favorites`}
            hitSlop={10}
          >
            <Ionicons name='trash-outline' size={22} color={zoolixDetailTheme.slateMuted} />
          </Pressable>
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  listContent: {
    padding: 12,
    gap: 8,
  },
  listContentGrow: {
    flexGrow: 1,
    padding: 12,
  },
  centeredInList: {
    flexGrow: 1,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 48,
  },
  muted: {
    fontSize: 15,
    color: zoolixDetailTheme.slateMuted,
  },
  empty: {
    flexGrow: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  emptySubtitle: {
    fontSize: 15,
    color: zoolixDetailTheme.slateMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
    borderRadius: 8,
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 4,
    backgroundColor: zoolixDetailTheme.card,
    gap: 8,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  rowText: {
    fontSize: 16,
    fontWeight: '600',
    color: zoolixDetailTheme.ink,
  },
  image: {
    width: 48,
    height: 48,
  },
  removeHit: {
    padding: 12,
  },
})
