import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius } from '../theme';
import { StorageService } from '../services/StorageService';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  { emoji: '🌌', title: 'Welcome to\nOrbital', subtitle: 'Real-time space intelligence\nin your pocket', accent: Colors.electricBlue, bg: ['#0a0e27', '#060d20'] as [string,string] },
  { emoji: '🚀', title: 'Track Every\nLaunch', subtitle: 'Live countdowns, mission details\n& alerts for every rocket launch', accent: Colors.violet, bg: ['#0a0e27', '#12082a'] as [string,string] },
  { emoji: '🛰️', title: 'Satellite\nExplorer', subtitle: '9,900+ satellites — search,\nfilter by orbit & operator', accent: Colors.softCyan, bg: ['#0a0e27', '#061820'] as [string,string] },
  { emoji: '🛸', title: 'ISS Live\nTracking', subtitle: 'Real-time position, speed &\naltitude — updated every 5s', accent: Colors.emerald, bg: ['#0a0e27', '#06201a'] as [string,string] },
];

const STAR_POSITIONS = Array.from({ length: 80 }, (_, i) => ({
  x: ((i * 137.508) % width),
  y: ((i * 97.3) % (height * 0.85)),
  size: i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.5 : 1,
  opacity: 0.15 + (i % 7) * 0.08,
}));

interface Props { onDone: () => void; }

export default function OnboardingScreen({ onDone }: Props) {
  const [index, setIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideScale = useRef(new Animated.Value(1)).current;
  const slide = SLIDES[index];

  const goNext = () => {
    if (index >= SLIDES.length - 1) { StorageService.setOnboardingDone().then(onDone); return; }
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slideScale, { toValue: 0.95, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setIndex(i => i + 1);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.spring(slideScale, { toValue: 1, tension: 120, friction: 10, useNativeDriver: true }),
      ]).start();
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={slide.bg} style={StyleSheet.absoluteFill} />
      {STAR_POSITIONS.map((s, i) => (
        <View key={i} style={[star.dot, { left: s.x, top: s.y, width: s.size, height: s.size, opacity: s.opacity }]} />
      ))}
      {/* Ambient glow behind emoji */}
      <View style={[star.glow, { backgroundColor: slide.accent }]} />

      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ alignItems: 'flex-end', paddingHorizontal: Spacing.lg, paddingTop: 8 }}>
          {index < SLIDES.length - 1 && (
            <TouchableOpacity onPress={() => StorageService.setOnboardingDone().then(onDone)}>
              <Text style={styles.skip}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: slideScale }] }]}>
          {/* Ring with emoji */}
          <View style={[styles.ring, { borderColor: slide.accent + '50' }]}>
            <View style={[styles.innerRing, { borderColor: slide.accent + '30' }]}>
              <View style={[styles.emojiWrap, { backgroundColor: slide.accent + '15' }]}>
                <Text style={styles.emoji}>{slide.emoji}</Text>
              </View>
            </View>
          </View>

          <Text style={[styles.title, { color: slide.accent }]}>{slide.title}</Text>
          <Text style={styles.subtitle}>{slide.subtitle}</Text>

          {/* Progress dots */}
          <View style={styles.dots}>
            {SLIDES.map((_, i) => (
              <Animated.View key={i} style={[styles.dot, {
                width: i === index ? 24 : 8,
                backgroundColor: i === index ? slide.accent : 'rgba(255,255,255,0.2)',
              }]} />
            ))}
          </View>

          {/* CTA button */}
          <TouchableOpacity onPress={goNext} activeOpacity={0.85} style={styles.btnWrap}>
            <LinearGradient colors={[slide.accent, slide.accent + 'cc']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
              <Text style={styles.btnTxt}>{index === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next  →'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xl },
  skip: { fontSize: 14, color: Colors.textTertiary, fontWeight: '600' },
  ring: { width: 160, height: 160, borderRadius: 80, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 36 },
  innerRing: { width: 128, height: 128, borderRadius: 64, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emojiWrap: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 48 },
  title: { fontSize: 34, fontWeight: '900', textAlign: 'center', marginBottom: 14, lineHeight: 40, letterSpacing: 0.3 },
  subtitle: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', lineHeight: 26, marginBottom: 44 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 44 },
  dot: { height: 8, borderRadius: 4 },
  btnWrap: { width: '100%' },
  btn: { paddingVertical: 17, borderRadius: Radius.xl, alignItems: 'center' },
  btnTxt: { fontSize: 17, fontWeight: '800', color: '#060914', letterSpacing: 0.3 },
});

const star = StyleSheet.create({
  dot: { position: 'absolute', borderRadius: 2, backgroundColor: 'white' },
  glow: { position: 'absolute', width: 300, height: 300, borderRadius: 150, top: height * 0.15, alignSelf: 'center', opacity: 0.04 },
});
