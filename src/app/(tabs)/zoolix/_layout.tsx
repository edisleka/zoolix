import { Stack } from 'expo-router'

export default function ZoolixStackLayout() {
  return (
    <Stack>
      <Stack.Screen name='index' options={{ title: 'Zoolix' }} />
      <Stack.Screen name='[id]' options={{ title: 'Details' }} />
    </Stack>
  )
}
