import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import LaunchesScreen from '../screens/LaunchesScreen';
import SatellitesScreen from '../screens/SatellitesScreen';
import SkyScreen from '../screens/SkyScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Colors, Radius } from '../theme';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Home',       label: 'Home',       Screen: HomeScreen,       accent: Colors.electricBlue },
  { name: 'Launches',   label: 'Launches',   Screen: LaunchesScreen,   accent: Colors.violet },
  { name: 'Satellites', label: 'Satellites', Screen: SatellitesScreen, accent: Colors.softCyan },
  { name: 'Sky',        label: 'Sky',        Screen: SkyScreen,        accent: Colors.neonPink },
  { name: 'Profile',    label: 'Profile',    Screen: ProfileScreen,    accent: Colors.emerald },
];

// SF Symbol equivalents as text — clean, no emoji, matches iOS look
const ICONS: Record<string, { active: string; inactive: string }> = {
  Home:       { active: '⌂',  inactive: '⌂'  },
  Launches:   { active: '↗',  inactive: '↗'  },
  Satellites: { active: '◉',  inactive: '◎'  },
  Sky:        { active: '✦',  inactive: '✧'  },
  Profile:    { active: '●',  inactive: '○'  },
};

function TabItem({ tab, focused, onPress }: { tab: typeof TABS[0]; focused: boolean; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: focused ? 1.05 : 1, tension: 180, friction: 14, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }),
    ]).start();
  }, [focused]);

  return (
    <TouchableOpacity style={s.tabBtn} onPress={onPress} activeOpacity={0.65}>
      <Animated.View style={[s.tabInner, { transform: [{ scale }] }]}>
        {/* Active pill background */}
        <Animated.View style={[
          s.activePill,
          {
            opacity,
            backgroundColor: tab.accent + '22',
            borderColor: tab.accent + '50',
          }
        ]} />

        {/* Icon */}
        <Text style={[
          s.icon,
          { color: focused ? tab.accent : Colors.textMuted }
        ]}>
          {focused ? ICONS[tab.name].active : ICONS[tab.name].inactive}
        </Text>

        {/* Label */}
        <Text style={[s.label, { color: focused ? tab.accent : Colors.textMuted }]}>
          {tab.label}
        </Text>

        {/* Active dot */}
        {focused && (
          <Animated.View style={[s.dot, { backgroundColor: tab.accent, shadowColor: tab.accent, opacity }]} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {/* Dark glass bg */}
      <View style={s.barBg} />
      {/* Top gradient border line */}
      <LinearGradient
        colors={[Colors.electricBlue + '70', Colors.violet + '50', Colors.neonPink + '70']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={s.topLine}
      />
      <View style={s.row}>
        {state.routes.map((route: any, i: number) => (
          <TabItem
            key={route.key}
            tab={TABS[i]}
            focused={state.index === i}
            onPress={() => navigation.navigate(route.name)}
          />
        ))}
      </View>
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator tabBar={p => <CustomTabBar {...p} />} screenOptions={{ headerShown: false }}>
      {TABS.map(({ name, Screen }) => (
        <Tab.Screen key={name} name={name} component={Screen} />
      ))}
    </Tab.Navigator>
  );
}

const s = StyleSheet.create({
  bar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
  },
  barBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 8, 20, 0.96)',
  },
  topLine: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 1,
  },
  row: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tabBtn: { flex: 1, alignItems: 'center' },
  tabInner: {
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 2,
    width: '100%',
  },
  activePill: {
    position: 'absolute',
    top: 0, left: 3, right: 3, bottom: 0,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  icon: {
    fontSize: 18,
    marginBottom: 3,
    fontWeight: '400',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  dot: {
    width: 4, height: 4, borderRadius: 2,
    marginTop: 3,
    shadowOpacity: 1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
});
