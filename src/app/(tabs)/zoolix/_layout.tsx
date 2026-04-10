import { Stack } from 'expo-router'

export default function ZoolixStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0f172a' },
        headerTintColor: '#f8fafc',
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#f8fafc' },
      }}
    >
      <Stack.Screen name='index' options={{ title: 'Zoolix' }} />
      <Stack.Screen name='[id]' options={{ title: 'Details' }} />
    </Stack>
  )
}
