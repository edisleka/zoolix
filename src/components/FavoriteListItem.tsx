import { Ionicons } from '@expo/vector-icons'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import type { FavoriteEntry } from '../lib/favoritesStorage'
import { getPokemonSpriteUrlById } from '../lib/pokeapi'
import { zoolixDetailTheme } from '../theme/colors'
import { formatLabel } from '../utils/pokemonDisplay'

type FavoriteListItemProps = {
  item: FavoriteEntry
  onPress: () => void
  onRemove: () => void
}

export function FavoriteListItem({ item, onPress, onRemove }: FavoriteListItemProps) {
  const label = formatLabel(item.name)

  return (
    <View style={styles.row}>
      <Pressable style={styles.rowMain} onPress={onPress}>
        <Image source={{ uri: getPokemonSpriteUrlById(item.id) }} style={styles.image} />
        <Text style={styles.rowText} numberOfLines={1}>
          {label}
        </Text>
        <View style={styles.starBadge} accessibilityElementsHidden>
          <Ionicons name='star' size={18} color='#d97706' />
        </View>
      </Pressable>
      <Pressable
        style={styles.removeHit}
        onPress={onRemove}
        accessibilityLabel={`Remove ${label} from favorites`}
        hitSlop={10}
      >
        <Ionicons name='trash-outline' size={22} color={zoolixDetailTheme.slateMuted} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    borderRadius: 12,
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 2,
    backgroundColor: '#fffbeb',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
    gap: 8,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
    paddingRight: 6,
  },
  starBadge: {
    padding: 4,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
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
