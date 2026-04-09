import { router } from 'expo-router'
import { Button, Text, View } from 'react-native'

export default function ZoolixScreen() {
  return (
    <View>
      <Text>Hello World</Text>
      <Button
        title='Open test details'
        onPress={() =>
          router.push({
            pathname: '/zoolix/[id]',
            params: { id: 'test-id' },
          })
        }
      />
    </View>
  )
}
