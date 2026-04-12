import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { router, useLocalSearchParams } from 'expo-router'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { isFavorite, toggleFavorite } from '../../../lib/favoritesStorage'
import { fetchPokemonDetail } from '../../../lib/pokeapi'
import {
  getPokemonTypeChipForeground,
  pokemonTypeColors,
  pokemonTypeSurfaces,
  zoolixDetailTheme,
} from '../../../theme/colors'
import type { PokemonDetail } from '../../../types/pokemon'
import {
  formatLabel,
  formatStatName,
  resolveArtworkUrl,
} from '../../../utils/pokemonDisplay'

const STAT_MAX = 255

export default function ZoolixDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>()
  const navigation = useNavigation()
  const slug = typeof id === 'string' ? id : (id?.[0] ?? '')

  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [isFav, setIsFav] = useState(false)

  const primaryType = pokemon?.types.slice().sort((a, b) => a.slot - b.slot)[0]
    ?.type.name

  const heroTint = primaryType
    ? (pokemonTypeSurfaces[primaryType] ?? zoolixDetailTheme.heroFallback)
    : zoolixDetailTheme.heroFallback

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const run = async () => {
      if (!slug) {
        setPokemon(null)
        setError('Missing Pokémon name or id.')
        setLoading(false)
        return
      }

      setPokemon(null)
      setLoading(true)
      setError(null)
      try {
        const data = await fetchPokemonDetail(slug, { signal: controller.signal })
        if (!active) {
          return
        }
        setPokemon(data)
      } catch (err) {
        if (!active || controller.signal.aborted) {
          return
        }
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        setPokemon(null)
        setError(err instanceof Error ? err.message : 'Could not load Pokémon.')
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void run()

    return () => {
      active = false
      controller.abort()
    }
  }, [slug, retryKey])

  useEffect(() => {
    if (!pokemon) {
      return
    }
    let cancelled = false
    void (async () => {
      const v = await isFavorite(pokemon.name)
      if (!cancelled) {
        setIsFav(v)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [pokemon])

  useFocusEffect(
    useCallback(() => {
      if (!pokemon) {
        return
      }
      void (async () => {
        setIsFav(await isFavorite(pokemon.name))
      })()
    }, [pokemon]),
  )

  const onToggleFavorite = useCallback(async () => {
    if (!pokemon) {
      return
    }
    const next = await toggleFavorite({ name: pokemon.name, id: pokemon.id })
    setIsFav(next)
  }, [pokemon])

  useLayoutEffect(() => {
    if (pokemon) {
      navigation.setOptions({
        title: formatLabel(pokemon.name),
        headerRight: () => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/zoolix-insights',
                params: { id: pokemon.name },
              })
            }
            hitSlop={12}
            style={styles.headerInsightsHit}
          >
            <Text style={styles.headerInsightsLabel}>Insights</Text>
          </Pressable>
        ),
      })
    } else {
      navigation.setOptions({
        title: 'Details',
        headerRight: undefined,
      })
    }
  }, [navigation, pokemon])

  const sortedStats = useMemo(() => {
    if (!pokemon) {
      return []
    }
    const order = [
      'hp',
      'attack',
      'defense',
      'special-attack',
      'special-defense',
      'speed',
    ]
    return [...pokemon.stats].sort(
      (a, b) => order.indexOf(a.stat.name) - order.indexOf(b.stat.name),
    )
  }, [pokemon])

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size='large' color={zoolixDetailTheme.activity} />
        <Text style={styles.muted}>Loading Pokédex entry…</Text>
      </View>
    )
  }

  if (error || !pokemon) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.muted}>{error ?? 'Unknown error'}</Text>
        {slug ? (
          <Pressable
            style={styles.retryButton}
            onPress={() => setRetryKey((k) => k + 1)}
            accessibilityRole='button'
            accessibilityLabel='Retry loading Pokémon'
          >
            <Text style={styles.retryLabel}>Try again</Text>
          </Pressable>
        ) : null}
      </View>
    )
  }

  const artwork = resolveArtworkUrl(pokemon)

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: heroTint }]}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroTitles}>
            <Text style={styles.dexNumber}>
              #{String(pokemon.id).padStart(4, '0')}
            </Text>
            <Text style={styles.displayName}>{formatLabel(pokemon.name)}</Text>
          </View>
          <Pressable
            style={styles.favoriteCard}
            onPress={() => void onToggleFavorite()}
            accessibilityLabel={isFav ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityRole='button'
          >
            <Ionicons
              name={isFav ? 'star' : 'star-outline'}
              size={26}
              color='#ca8a04'
            />
          </Pressable>
        </View>
        <View style={styles.typeRow}>
          {pokemon.types
            .slice()
            .sort((a, b) => a.slot - b.slot)
            .map(({ type }) => {
              const bg =
                pokemonTypeColors[type.name] ?? zoolixDetailTheme.typeFallback
              const fg = getPokemonTypeChipForeground(type.name, zoolixDetailTheme.typeFallback)
              return (
                <View
                  key={type.name}
                  style={[styles.typeChip, { backgroundColor: bg }]}
                >
                  <Text style={[styles.typeChipText, { color: fg }]}>
                    {formatLabel(type.name)}
                  </Text>
                </View>
              )
            })}
        </View>
        <View style={styles.spriteFrame}>
          {artwork ? (
            <Image
              source={{ uri: artwork }}
              style={styles.sprite}
              resizeMode='contain'
            />
          ) : (
            <Text style={styles.muted}>No artwork available</Text>
          )}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>About</Text>
        <View style={styles.aboutGrid}>
          <View style={styles.aboutCell}>
            <Text style={styles.aboutValue}>
              {(pokemon.height / 10).toFixed(1)} m
            </Text>
            <Text style={styles.aboutLabel}>Height</Text>
          </View>
          <View style={styles.aboutCell}>
            <Text style={styles.aboutValue}>
              {(pokemon.weight / 10).toFixed(1)} kg
            </Text>
            <Text style={styles.aboutLabel}>Weight</Text>
          </View>
          <View style={styles.aboutCell}>
            <Text style={styles.aboutValue}>{pokemon.abilities.length}</Text>
            <Text style={styles.aboutLabel}>Abilities</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Base stats</Text>
        <View style={styles.statList}>
          {sortedStats.map((s) => {
            const widthPct = Math.min(100, (s.base_stat / STAT_MAX) * 100)
            const tint = primaryType
              ? (pokemonTypeColors[primaryType] ?? zoolixDetailTheme.ink)
              : zoolixDetailTheme.ink
            return (
              <View key={s.stat.name} style={styles.statRow}>
                <Text style={styles.statName}>
                  {formatStatName(s.stat.name)}
                </Text>
                <Text style={styles.statValue}>{s.base_stat}</Text>
                <View style={styles.statBarTrack}>
                  <View
                    style={[
                      styles.statBarFill,
                      { width: `${widthPct}%`, backgroundColor: tint },
                    ]}
                  />
                </View>
              </View>
            )
          })}
        </View>
      </View>

      <View style={[styles.card, styles.lastCard]}>
        <Text style={styles.cardTitle}>Abilities</Text>
        {pokemon.abilities
          .slice()
          .sort((a, b) => a.slot - b.slot)
          .map((row) => (
            <View key={row.ability.name} style={styles.abilityRow}>
              <Text style={styles.abilityName}>
                {formatLabel(row.ability.name)}
              </Text>
              {row.is_hidden ? (
                <View style={styles.hiddenBadge}>
                  <Text style={styles.hiddenBadgeText}>Hidden</Text>
                </View>
              ) : null}
            </View>
          ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  scrollContent: {
    paddingBottom: 108,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: zoolixDetailTheme.screenBg,
    padding: 24,
    gap: 10,
  },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTitles: {
    flex: 1,
    minWidth: 0,
  },
  favoriteCard: {
    backgroundColor: zoolixDetailTheme.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: zoolixDetailTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  dexNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: zoolixDetailTheme.slateMuted,
    letterSpacing: 1,
  },
  displayName: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
    letterSpacing: -0.5,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  typeChipText: {
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.3,
  },
  retryButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: zoolixDetailTheme.ink,
  },
  retryLabel: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  spriteFrame: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sprite: {
    width: 240,
    height: 240,
  },
  card: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: zoolixDetailTheme.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
    shadowColor: zoolixDetailTheme.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  lastCard: {
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
    marginBottom: 14,
  },
  aboutGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  aboutCell: {
    flex: 1,
    backgroundColor: zoolixDetailTheme.screenBg,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  aboutValue: {
    fontSize: 18,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  aboutLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: zoolixDetailTheme.slateMuted,
  },
  statList: {
    gap: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statName: {
    width: 88,
    fontSize: 13,
    fontWeight: '600',
    color: zoolixDetailTheme.slate,
  },
  statValue: {
    width: 36,
    fontSize: 14,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
    textAlign: 'right',
  },
  statBarTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: zoolixDetailTheme.statTrack,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  abilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: zoolixDetailTheme.border,
  },
  abilityName: {
    fontSize: 16,
    fontWeight: '600',
    color: zoolixDetailTheme.inkSecondary,
    flex: 1,
  },
  hiddenBadge: {
    backgroundColor: zoolixDetailTheme.hiddenBadgeBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hiddenBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: zoolixDetailTheme.hiddenBadgeFg,
    letterSpacing: 0.4,
  },
  muted: {
    fontSize: 15,
    color: zoolixDetailTheme.slateMuted,
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  headerInsightsHit: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 4,
  },
  headerInsightsLabel: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
})
