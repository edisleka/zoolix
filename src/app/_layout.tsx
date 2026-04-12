import { Stack } from 'expo-router'
import { Platform } from 'react-native'

/** Android allows at most three detents; iOS can use more for smoother drag stops. */
const ZOOLIX_INSIGHTS_SHEET_DETENTS =
  Platform.OS === 'ios' ? [0.4, 0.5, 0.62, 0.75, 0.88, 1] : [0.25, 0.5, 0.78]

const ZOOLIX_INSIGHTS_SHEET_INITIAL_DETENT_INDEX = Platform.OS === 'ios' ? 1 : 0

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
      <Stack.Screen
        name='zoolix-detail-modal'
        options={{
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name='zoolix-insights'
        options={{
          headerShown: false,
          presentation: 'formSheet',
          sheetAllowedDetents: ZOOLIX_INSIGHTS_SHEET_DETENTS,
          sheetInitialDetentIndex: ZOOLIX_INSIGHTS_SHEET_INITIAL_DETENT_INDEX,
          sheetGrabberVisible: false,
          sheetCornerRadius: 24,
          sheetExpandsWhenScrolledToEdge: true,
          contentStyle: { backgroundColor: '#f8fafc' },
        }}
      />
    </Stack>
  )
}
