import { useLocalSearchParams } from 'expo-router'
import { Text, View } from 'react-native'

export default function ZoolixDetailsScreen() {
  const { id } = useLocalSearchParams()
  return (
    <View>
      <Text>Details for {id}</Text>
    </View>
  )
}
