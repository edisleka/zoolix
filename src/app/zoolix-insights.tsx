import { useLocalSearchParams } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { fetchPokemonDetail, fetchPokemonSpecies } from '../lib/pokeapi'
import {
  pokemonTypeColors,
  pokemonTypeSurfaces,
  zoolixDetailTheme,
} from '../theme/colors'
import type { PokemonDetail, PokemonSpecies } from '../types/pokemon'
import { formatLabel, formatStatName } from '../utils/pokemonDisplay'
import { pickEnglishFlavorText, pickEnglishGenus } from '../utils/pokemonSpecies'
import {
  computeBaseStatTotal,
  strongestStat,
  sumStatsByNames,
} from '../utils/pokemonStats'

const CAPTURE_MAX = 255
const HAPPINESS_MAX = 255

function happinessLabel(value: number): string {
  if (value >= 200) {
    return 'Very friendly'
  }
  if (value >= 140) {
    return 'Warm'
  }
  if (value >= 100) {
    return 'Balanced'
  }
  if (value >= 70) {
    return 'Cautious'
  }
  return 'Wary'
}

function InsightsSheetChrome() {
  return (
    <SafeAreaView edges={['top']} style={chrome.safeArea}>
      <View style={chrome.grabberWrap}>
        <View
          style={chrome.grabberPill}
          accessibilityLabel='Resize sheet'
          accessibilityHint='Drag the sheet from the top or swipe down to dismiss'
        />
      </View>
    </SafeAreaView>
  )
}

function captureDifficulty(rate: number): string {
  if (rate >= 200) {
    return 'Very easy to catch'
  }
  if (rate >= 120) {
    return 'Fairly cooperative'
  }
  if (rate >= 60) {
    return 'Typical difficulty'
  }
  if (rate >= 30) {
    return 'Elusive'
  }
  return 'Legendary-tier stubbornness'
}

export default function ZoolixInsightsModal() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>()
  const slug = typeof id === 'string' ? id : (id?.[0] ?? '')

  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null)
  const [species, setSpecies] = useState<PokemonSpecies | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const run = async () => {
      if (!slug) {
        setPokemon(null)
        setSpecies(null)
        setError('Missing Pokémon.')
        setLoading(false)
        return
      }

      setPokemon(null)
      setSpecies(null)
      setLoading(true)
      setError(null)
      try {
        const [detail, sp] = await Promise.all([
          fetchPokemonDetail(slug, { signal: controller.signal }),
          fetchPokemonSpecies(slug, { signal: controller.signal }),
        ])
        if (!active) {
          return
        }
        setPokemon(detail)
        setSpecies(sp)
      } catch (err) {
        if (!active || controller.signal.aborted) {
          return
        }
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        setPokemon(null)
        setSpecies(null)
        setError(err instanceof Error ? err.message : 'Could not load insights.')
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
  }, [slug])

  const primaryType = pokemon?.types.slice().sort((a, b) => a.slot - b.slot)[0]
    ?.type.name

  const panelTint = primaryType
    ? (pokemonTypeSurfaces[primaryType] ?? zoolixDetailTheme.heroFallback)
    : zoolixDetailTheme.heroFallback

  const accent = primaryType
    ? (pokemonTypeColors[primaryType] ?? zoolixDetailTheme.ink)
    : zoolixDetailTheme.ink

  const bst = useMemo(
    () => (pokemon ? computeBaseStatTotal(pokemon.stats) : 0),
    [pokemon],
  )

  const best = useMemo(
    () => (pokemon ? strongestStat(pokemon.stats) : null),
    [pokemon],
  )

  const physicalSum = useMemo(
    () =>
      pokemon
        ? sumStatsByNames(pokemon.stats, ['attack', 'defense'])
        : 0,
    [pokemon],
  )

  const specialSum = useMemo(
    () =>
      pokemon
        ? sumStatsByNames(pokemon.stats, ['special-attack', 'special-defense'])
        : 0,
    [pokemon],
  )

  const speedVal = useMemo(
    () =>
      pokemon?.stats.find((s) => s.stat.name === 'speed')?.base_stat ?? 0,
    [pokemon],
  )

  const flavor = species ? pickEnglishFlavorText(species) : null
  const genus = species ? pickEnglishGenus(species) : null

  const prowessTotal = Math.max(1, physicalSum + specialSum + speedVal)

  if (loading) {
    return (
      <View style={styles.screenRoot}>
        <InsightsSheetChrome />
        <View style={styles.centered}>
          <ActivityIndicator size='large' color={zoolixDetailTheme.activity} />
          <Text style={styles.muted}>Composing insights…</Text>
        </View>
      </View>
    )
  }

  if (error || !pokemon || !species) {
    return (
      <View style={styles.screenRoot}>
        <InsightsSheetChrome />
        <View style={styles.centered}>
          <Text style={styles.errorTitle}>Insights unavailable</Text>
          <Text style={styles.muted}>{error ?? 'Unknown error'}</Text>
        </View>
      </View>
    )
  }

  const capturePct = Math.min(100, (species.capture_rate / CAPTURE_MAX) * 100)
  const happinessPct = Math.min(100, ((species.base_happiness ?? 0) / HAPPINESS_MAX) * 100)
  const eggCycles = species.hatch_counter + 1
  const approxSteps = eggCycles * 255

  return (
    <View style={styles.screenRoot}>
      <InsightsSheetChrome />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      <View style={[styles.heroCard, { backgroundColor: panelTint }]}>
        <Text style={styles.heroEyebrow}>{genus ?? 'Pokémon'}</Text>
        <Text style={styles.heroName}>{formatLabel(pokemon.name)}</Text>
        <View style={styles.bstRing}>
          <Text style={[styles.bstValue, { color: accent }]}>{bst}</Text>
          <Text style={styles.bstCaption}>Base stat total</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Battle spread</Text>
        <Text style={styles.cardSubtitle}>
          How this Zoolix leans across physical, special, and speed pressure.
        </Text>
        <View style={styles.prowessRow}>
          <View style={styles.prowessItem}>
            <Text style={styles.prowessLabel}>Physical</Text>
            <Text style={styles.prowessValue}>{physicalSum}</Text>
            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  {
                    width: `${(physicalSum / prowessTotal) * 100}%`,
                    backgroundColor: accent,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.prowessItem}>
            <Text style={styles.prowessLabel}>Special</Text>
            <Text style={styles.prowessValue}>{specialSum}</Text>
            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  {
                    width: `${(specialSum / prowessTotal) * 100}%`,
                    backgroundColor: accent,
                    opacity: 0.75,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.prowessItem}>
            <Text style={styles.prowessLabel}>Speed</Text>
            <Text style={styles.prowessValue}>{speedVal}</Text>
            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  {
                    width: `${(speedVal / prowessTotal) * 100}%`,
                    backgroundColor: accent,
                    opacity: 0.5,
                  },
                ]}
              />
            </View>
          </View>
        </View>
        {best ? (
          <View style={styles.highlight}>
            <Text style={styles.highlightLabel}>Standout stat</Text>
            <Text style={styles.highlightValue}>
              {formatStatName(best.stat.name)}{' '}
              <Text style={[styles.highlightNumber, { color: accent }]}>
                {best.base_stat}
              </Text>
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>In the wild</Text>
        <View style={styles.metricBlock}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricTitle}>Capture rate</Text>
            <Text style={styles.metricHint}>{captureDifficulty(species.capture_rate)}</Text>
          </View>
          <View style={styles.meterTrackWide}>
            <View
              style={[
                styles.meterFill,
                { width: `${capturePct}%`, backgroundColor: accent },
              ]}
            />
          </View>
          <Text style={styles.metricFoot}>{species.capture_rate} / {CAPTURE_MAX}</Text>
        </View>

        <View style={[styles.metricBlock, styles.metricBlockLast]}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricTitle}>Base happiness</Text>
            <Text style={styles.metricHint}>{happinessLabel(species.base_happiness)}</Text>
          </View>
          <View style={styles.meterTrackWide}>
            <View
              style={[
                styles.meterFill,
                { width: `${happinessPct}%`, backgroundColor: accent, opacity: 0.85 },
              ]}
            />
          </View>
          <Text style={styles.metricFoot}>{species.base_happiness} / {HAPPINESS_MAX}</Text>
        </View>

        <View style={styles.eggBlock}>
          <Text style={styles.eggTitle}>Breeding</Text>
          <Text style={styles.eggLine}>
            Egg cycles: <Text style={styles.eggEm}>{eggCycles}</Text>
          </Text>
          <Text style={styles.eggSub}>
            Classic step estimate: ~{approxSteps.toLocaleString()} steps
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Appearance</Text>
        <View style={styles.chipRow}>
          <View style={[styles.chip, { borderColor: accent }]}>
            <Text style={styles.chipText}>{formatLabel(species.color.name)}</Text>
          </View>
          <View style={[styles.chip, { borderColor: accent }]}>
            <Text style={styles.chipText}>{formatLabel(species.shape.name)}</Text>
          </View>
        </View>
      </View>

      {flavor ? (
        <View style={[styles.card, styles.lastCard]}>
          <Text style={styles.cardTitle}>Pokédex voice-over</Text>
          <Text style={styles.flavor}>{flavor}</Text>
        </View>
      ) : (
        <View style={[styles.card, styles.lastCard]}>
          <Text style={styles.cardTitle}>Pokédex voice-over</Text>
          <Text style={styles.muted}>No English flavor text available.</Text>
        </View>
      )}
      </ScrollView>
    </View>
  )
}

const chrome = StyleSheet.create({
  safeArea: {
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: 3,
    paddingBottom: 3,
  },
  /** Sheet drag indicator: wider, thinner bar (iOS-like). */
  grabberPill: {
    width: 64,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(60, 60, 67, 0.32)',
  },
})

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  scroll: {
    flex: 1,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  heroCard: {
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
  },
  heroEyebrow: {
    fontSize: 14,
    fontWeight: '700',
    color: zoolixDetailTheme.slateMuted,
    letterSpacing: 0.3,
  },
  heroName: {
    marginTop: 4,
    fontSize: 26,
    fontWeight: '900',
    color: zoolixDetailTheme.ink,
    letterSpacing: -0.5,
  },
  bstRing: {
    marginTop: 18,
    alignItems: 'flex-start',
    gap: 4,
  },
  bstValue: {
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: -2,
  },
  bstCaption: {
    fontSize: 13,
    fontWeight: '700',
    color: zoolixDetailTheme.slate,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: zoolixDetailTheme.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
    shadowColor: zoolixDetailTheme.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  lastCard: {
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: zoolixDetailTheme.ink,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: zoolixDetailTheme.slateMuted,
    marginBottom: 16,
  },
  prowessRow: {
    gap: 14,
  },
  prowessItem: {
    gap: 6,
  },
  prowessLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: zoolixDetailTheme.slate,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  prowessValue: {
    fontSize: 20,
    fontWeight: '900',
    color: zoolixDetailTheme.ink,
  },
  meterTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: zoolixDetailTheme.statTrack,
    overflow: 'hidden',
  },
  meterTrackWide: {
    height: 10,
    borderRadius: 999,
    backgroundColor: zoolixDetailTheme.statTrack,
    overflow: 'hidden',
    marginTop: 8,
  },
  meterFill: {
    height: '100%',
    borderRadius: 999,
  },
  highlight: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: zoolixDetailTheme.border,
  },
  highlightLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: zoolixDetailTheme.slateMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  highlightValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  highlightNumber: {
    fontWeight: '900',
  },
  metricBlock: {
    marginBottom: 20,
  },
  metricBlockLast: {
    marginBottom: 0,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  metricTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  metricHint: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
    color: zoolixDetailTheme.slateMuted,
  },
  metricFoot: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: zoolixDetailTheme.slate,
  },
  eggBlock: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: zoolixDetailTheme.border,
  },
  eggTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
    marginBottom: 8,
  },
  eggLine: {
    fontSize: 15,
    color: zoolixDetailTheme.slate,
  },
  eggEm: {
    fontWeight: '900',
    color: zoolixDetailTheme.ink,
  },
  eggSub: {
    marginTop: 4,
    fontSize: 13,
    color: zoolixDetailTheme.slateMuted,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  flavor: {
    marginTop: 4,
    fontSize: 16,
    lineHeight: 26,
    fontStyle: 'italic',
    color: zoolixDetailTheme.inkSecondary,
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
})
