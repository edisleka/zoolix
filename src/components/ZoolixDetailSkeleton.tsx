import { useEffect, useRef } from 'react'
import { Animated, ScrollView, StyleSheet, View } from 'react-native'
import Reanimated, { FadeIn } from 'react-native-reanimated'
import { zoolixDetailTheme } from '../theme/colors'

const BONE = '#e2e8f0'

export function ZoolixDetailSkeleton() {
  const pulse = useRef(new Animated.Value(0.42)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.92,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.42,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [pulse])

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      accessibilityLabel='Loading Pokémon details'
    >
      <Reanimated.View entering={FadeIn.duration(260)}>
        <View style={[styles.hero, { backgroundColor: zoolixDetailTheme.heroFallback }]}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroTitles}>
              <Animated.View style={[styles.dexBone, { opacity: pulse, backgroundColor: BONE }]} />
              <Animated.View style={[styles.nameBone, { opacity: pulse, backgroundColor: BONE }]} />
            </View>
            <Animated.View style={[styles.favBone, { opacity: pulse, backgroundColor: BONE }]} />
          </View>
          <View style={styles.typeRow}>
            <Animated.View style={[styles.typeBone, { opacity: pulse, backgroundColor: BONE }]} />
            <Animated.View style={[styles.typeBone, { opacity: pulse, backgroundColor: BONE }]} />
          </View>
          <View style={styles.spriteFrame}>
            <Animated.View style={[styles.spriteBone, { opacity: pulse, backgroundColor: BONE }]} />
          </View>
        </View>

        <View style={styles.card}>
          <Animated.View style={[styles.cardTitleBone, { opacity: pulse, backgroundColor: BONE }]} />
          <View style={styles.aboutGrid}>
            {[0, 1, 2].map((k) => (
              <Animated.View
                key={k}
                style={[styles.aboutCellBone, { opacity: pulse, backgroundColor: BONE }]}
              />
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Animated.View style={[styles.cardTitleBone, { opacity: pulse, backgroundColor: BONE }]} />
          <View style={styles.statList}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <View key={k} style={styles.statRow}>
                <Animated.View style={[styles.statNameBone, { opacity: pulse, backgroundColor: BONE }]} />
                <Animated.View style={[styles.statValueBone, { opacity: pulse, backgroundColor: BONE }]} />
                <Animated.View style={[styles.statBarBone, { opacity: pulse, backgroundColor: BONE }]} />
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, styles.lastCard]}>
          <Animated.View style={[styles.cardTitleBone, { opacity: pulse, backgroundColor: BONE }]} />
          <View style={styles.abilityList}>
            {[0, 1, 2].map((k) => (
              <Animated.View
                key={k}
                style={[styles.abilityLineBone, { opacity: pulse, backgroundColor: BONE }]}
              />
            ))}
          </View>
        </View>
      </Reanimated.View>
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
    gap: 10,
  },
  dexBone: {
    width: 72,
    height: 14,
    borderRadius: 6,
  },
  nameBone: {
    width: '68%',
    maxWidth: 220,
    height: 30,
    borderRadius: 8,
  },
  favBone: {
    width: 50,
    height: 50,
    borderRadius: 14,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  typeBone: {
    width: 78,
    height: 30,
    borderRadius: 999,
  },
  spriteFrame: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spriteBone: {
    width: 220,
    height: 220,
    borderRadius: 20,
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
  cardTitleBone: {
    width: 120,
    height: 18,
    borderRadius: 6,
    marginBottom: 14,
  },
  aboutGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  aboutCellBone: {
    flex: 1,
    height: 72,
    borderRadius: 12,
  },
  statList: {
    gap: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statNameBone: {
    width: 88,
    height: 13,
    borderRadius: 4,
  },
  statValueBone: {
    width: 36,
    height: 14,
    borderRadius: 4,
  },
  statBarBone: {
    flex: 1,
    height: 8,
    borderRadius: 999,
  },
  abilityList: {
    gap: 14,
    paddingTop: 4,
  },
  abilityLineBone: {
    height: 16,
    width: '75%',
    borderRadius: 6,
  },
})
