import { useLocalSearchParams } from 'expo-router'
import { ZoolixPokemonDetailContent } from '../../../components/ZoolixPokemonDetailContent'

export default function ZoolixDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>()
  const slug = typeof id === 'string' ? id : (id?.[0] ?? '')

  return <ZoolixPokemonDetailContent slug={slug} syncNavigationHeader />
}
