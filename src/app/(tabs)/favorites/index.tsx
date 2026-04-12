import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from '@react-navigation/native'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FavoriteListItem } from '../../../components/FavoriteListItem'
import {
  getFavorites,
  removeFavorite,
  type FavoriteEntry,
} from '../../../lib/favoritesStorage'
import { zoolixDetailTheme } from '../../../theme/colors'

export default function FavoritesScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [items, setItems] = useState<FavoriteEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadFavorites = useCallback(async () => {
    try {
      const list = await getFavorites()
      setItems(list)
    } catch (e) {
      console.error('[Favorites] getFavorites failed', e)
      setItems([])
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      await loadFavorites()
    } finally {
      setLoading(false)
    }
  }, [loadFavorites])

  const onPullRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      await loadFavorites()
    } finally {
      setRefreshing(false)
    }
  }, [loadFavorites])

  useFocusEffect(
    useCallback(() => {
      void refresh()
    }, [refresh]),
  )

  const onRemove = async (name: string) => {
    try {
      await removeFavorite(name)
      setItems((prev) => prev.filter((x) => x.name !== name.toLowerCase()))
    } catch (e) {
      console.error('[Favorites] removeFavorite failed', e)
      Alert.alert(
        'Could not remove',
        'Something went wrong while updating your favorites. Please try again.',
      )
    }
  }

  const listEmpty = !loading && items.length === 0
  const countLabel = useMemo(() => {
    const n = items.length
    if (n === 0) {
      return null
    }
    return n === 1 ? '1 Pokémon saved' : `${n} Pokémon saved`
  }, [items.length])

  const listHeader = (
    <View
      style={[
        styles.hero,
        {
          paddingTop: Math.max(insets.top, 14) + 8,
        },
      ]}
    >
      <View style={styles.heroTopRow}>
        <View style={styles.heroTitles}>
          <Text style={styles.heroEyebrow}>Your collection</Text>
          <Text style={styles.heroTitle}>Favorites</Text>
          <Text style={styles.heroSubtitle}>
            Star Pokémon on their detail page to pin them here for quick access.
          </Text>
        </View>
        <View style={styles.heroIconWrap} accessibilityElementsHidden>
          <Ionicons name='star' size={26} color='#d97706' />
        </View>
      </View>
      {!loading && countLabel ? (
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{countLabel}</Text>
        </View>
      ) : null}
    </View>
  )

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.name}
        contentContainerStyle={[
          loading || listEmpty ? styles.listContentGrow : styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
        ListHeaderComponent={listHeader}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onPullRefresh()}
            tintColor={zoolixDetailTheme.activity}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centeredInList}>
              <ActivityIndicator size='large' color={zoolixDetailTheme.activity} />
              <Text style={styles.muted}>Loading favorites…</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name='star-outline' size={40} color={zoolixDetailTheme.slateMuted} />
              </View>
              <Text style={styles.emptyTitle}>No favorites yet</Text>
              <Text style={styles.emptySubtitle}>
                Browse Zoolix, open a Pokémon, then tap the star in the header to save it here.
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <FavoriteListItem
            item={item}
            onPress={() =>
              router.push({
                pathname: '/zoolix-detail-modal',
                params: { id: item.name },
              })
            }
            onRemove={() => onRemove(item.name)}
          />
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: zoolixDetailTheme.border,
    backgroundColor: zoolixDetailTheme.card,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroTitles: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: zoolixDetailTheme.slateMuted,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: zoolixDetailTheme.ink,
  },
  heroSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: zoolixDetailTheme.slate,
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: zoolixDetailTheme.heroFallback,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
  },
  countPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: zoolixDetailTheme.inkSecondary,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
  },
  listContentGrow: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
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
    paddingVertical: 40,
    paddingHorizontal: 24,
    gap: 14,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: zoolixDetailTheme.heroFallback,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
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
})
