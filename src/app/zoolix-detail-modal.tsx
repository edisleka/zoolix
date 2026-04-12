import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ZoolixPokemonDetailContent } from '../components/ZoolixPokemonDetailContent'
import { zoolixDetailTheme } from '../theme/colors'
import { formatLabel } from '../utils/pokemonDisplay'

export default function ZoolixDetailModalScreen() {
  const insets = useSafeAreaInsets()
  const { id } = useLocalSearchParams<{ id: string | string[] }>()
  const slug = typeof id === 'string' ? id : (id?.[0] ?? '')

  const openInsights = () => {
    if (!slug) {
      return
    }
    router.push({
      pathname: '/zoolix-insights',
      params: { id: slug },
    })
  }

  return (
    <View style={styles.root}>
      <Animated.View
        entering={FadeIn.duration(280)}
        style={[StyleSheet.absoluteFill, styles.backdrop]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => router.back()}
          accessibilityRole='button'
          accessibilityLabel='Close Pokémon details'
        />
      </Animated.View>
      <View
        style={[
          styles.sheetOuter,
          {
            paddingTop: Math.max(insets.top, 12) + 8,
            paddingBottom: Math.max(insets.bottom, 12) + 8,
            paddingHorizontal: 16,
          },
        ]}
        pointerEvents='box-none'
      >
        <View style={styles.sheetShadow}>
          <Animated.View
            entering={SlideInDown.springify().damping(19).stiffness(210)}
            style={styles.sheetInner}
          >
          <Animated.View entering={FadeIn.duration(320).delay(40)} style={styles.toolbar}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole='button'
              accessibilityLabel='Close'
              style={styles.toolbarIconHit}
            >
              <Ionicons name='close' size={28} color={zoolixDetailTheme.ink} />
            </Pressable>
            <Text style={styles.toolbarTitle} numberOfLines={1}>
              {slug ? formatLabel(slug) : 'Pokémon'}
            </Text>
            <Pressable
              onPress={openInsights}
              disabled={!slug}
              hitSlop={12}
              accessibilityRole='button'
              accessibilityLabel='Open insights'
              style={styles.toolbarActionHit}
            >
              <Text style={styles.toolbarActionLabel}>Insights</Text>
            </Pressable>
          </Animated.View>
          <View style={styles.body}>
            <ZoolixPokemonDetailContent
              slug={slug}
              syncNavigationHeader={false}
              scrollContentContainerStyle={styles.modalScrollContent}
            />
          </View>
          </Animated.View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheetOuter: {
    flex: 1,
    justifyContent: 'center',
  },
  sheetShadow: {
    flex: 1,
    maxHeight: '92%',
    borderRadius: 20,
    backgroundColor: 'transparent',
    shadowColor: zoolixDetailTheme.cardShadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  sheetInner: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: zoolixDetailTheme.screenBg,
    borderWidth: 1,
    borderColor: zoolixDetailTheme.border,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: zoolixDetailTheme.border,
    backgroundColor: zoolixDetailTheme.card,
  },
  toolbarIconHit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: zoolixDetailTheme.ink,
  },
  toolbarActionHit: {
    minWidth: 72,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  toolbarActionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: zoolixDetailTheme.ink,
  },
  body: {
    flex: 1,
  },
  modalScrollContent: {
    paddingBottom: 28,
  },
})
