import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs'

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name='zoolix'>
        <Icon
          sf={{ default: 'list.bullet', selected: 'list.bullet.rectangle.fill' }}
          drawable='ic_menu_sort_by_size'
        />
        <Label>Zoolix</Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name='favorites'>
        <Icon
          sf={{ default: 'star', selected: 'star.fill' }}
          drawable='star_big_off'
        />
        <Label>Favorites</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
