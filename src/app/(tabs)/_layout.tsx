import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs'

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name='zoolix'>
        <Icon
          sf={{ default: 'pawprint', selected: 'pawprint.fill' }}
        />
        <Label>Zoolix</Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name='favorites'>
        <Icon
          sf={{ default: 'heart', selected: 'heart.fill' }}
        />
        <Label>Favorites</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
