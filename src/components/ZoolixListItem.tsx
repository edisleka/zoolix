import { Ionicons } from '@expo/vector-icons'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { getPokemonSpriteUrl } from '../lib/pokeapi'
import type { PokemonListItem } from '../types/pokemon'
import { formatLabel } from '../utils/pokemonDisplay'

type ZoolixListItemProps = {
  item: PokemonListItem
  isFavourite: boolean
  onPress: () => void
}

export function ZoolixListItem({ item, isFavourite, onPress }: ZoolixListItemProps) {
  const label = formatLabel(item.name)

  return (
    <Pressable
      style={[styles.row, isFavourite && styles.rowFavourite]}
      onPress={onPress}
      accessibilityLabel={isFavourite ? `${label}, favorite` : label}
    >
      <Image
        source={{
          uri: getPokemonSpriteUrl(item.url),
        }}
        style={styles.image}
      />
      <Text style={styles.rowText}>{label}</Text>
      {isFavourite ? (
        <View style={styles.starBadge} accessibilityElementsHidden>
          <Ionicons name='star' size={20} color='#d97706' />
        </View>
      ) : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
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
