import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const STARS = Array.from({ length: 100 }, (_, i) => ({
  x: Math.random() * width,
  y: Math.random() * height,
  size: Math.random() * 2 + 0.5,
  opacity: Math.random() * 0.6 + 0.2,
  delay: Math.random() * 3000,
}));

function Star({ x, y, size, opacity, delay }: typeof STARS[0]) {
  const anim = useRef(new Animated.Value(opacity)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: opacity * 0.3, duration: 1500 + delay * 0.3, useNativeDriver: true }),
        Animated.timing(anim, { toValue: opacity, duration: 1500 + delay * 0.3, useNativeDriver: true }),
      ])
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => { clearTimeout(t); loop.stop(); };
  }, []);
  return (
    <Animated.View style={[styles.star, { left: x, top: y, width: size, height: size, borderRadius: size/2, opacity: anim }]} />
  );
}

export default function Starfield() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {STARS.map((s, i) => <Star key={i} {...s} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  star: { position: 'absolute', backgroundColor: 'white' },
});
