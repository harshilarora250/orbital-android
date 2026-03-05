import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';

const { width, height } = Dimensions.get('window');

// Seeded deterministic stars so they don't re-randomize on re-render
const STARS = Array.from({ length: 120 }, (_, i) => {
  const seed = i * 2654435761;
  return {
    x: ((seed * 1234567) % 10000) / 10000,
    y: ((seed * 7654321) % 10000) / 10000,
    size: (((seed * 9999991) % 1000) / 1000) * 1.8 + 0.4,
    baseOpacity: (((seed * 1111111) % 1000) / 1000) * 0.55 + 0.15,
    delay: (((seed * 3333333) % 1000) / 1000) * 4000,
    duration: (((seed * 5555555) % 1000) / 1000) * 2000 + 1500,
  };
});

function Star({ x, y, size, baseOpacity, delay, duration }: typeof STARS[0]) {
  const anim = useRef(new Animated.Value(baseOpacity)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: baseOpacity * 0.25, duration, useNativeDriver: true, delay }),
        Animated.timing(anim, { toValue: baseOpacity, duration, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute',
      left: x * width,
      top: y * height,
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: 'white',
      opacity: anim,
    }} />
  );
}

export default function SpaceBackground({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0a0e27', '#050812', '#000000']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      {/* Subtle nebula glows */}
      <View style={[styles.nebula, { top: -80, right: -80, backgroundColor: Colors.electricBlue, width: 280, height: 280, borderRadius: 140, opacity: 0.04 }]} />
      <View style={[styles.nebula, { bottom: 100, left: -60, backgroundColor: Colors.violet, width: 220, height: 220, borderRadius: 110, opacity: 0.05 }]} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {STARS.map((s, i) => <Star key={i} {...s} />)}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a0e27' },
  nebula: { position: 'absolute', transform: [{ scale: 1 }] },
});
