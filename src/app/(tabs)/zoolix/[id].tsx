import { router, useLocalSearchParams } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ZoolixPokemonDetailContent } from '../../../components/ZoolixPokemonDetailContent'
import { zoolixDetailTheme } from '../../../theme/colors'

export default function ZoolixDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>()
  const raw = typeof id === 'string' ? id : id?.[0]
  const slug = typeof raw === 'string' ? raw.trim() : ''

  if (!slug) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackTitle}>Pokémon not found</Text>
        <Text style={styles.fallbackBody}>
          This screen needs a valid Pokémon name or id in the URL.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={styles.fallbackButton}
          accessibilityRole='button'
          accessibilityLabel='Go back'
        >
          <Text style={styles.fallbackButtonLabel}>Go back</Text>
        </Pressable>
      </View>
    )
  }

  return <ZoolixPokemonDetailContent slug={slug} syncNavigationHeader />
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: zoolixDetailTheme.screenBg,
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
    textAlign: 'center',
  },
  fallbackBody: {
    fontSize: 15,
    lineHeight: 22,
    color: zoolixDetailTheme.slateMuted,
    textAlign: 'center',
    maxWidth: 320,
  },
  fallbackButton: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: zoolixDetailTheme.ink,
  },
  fallbackButtonLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
})
