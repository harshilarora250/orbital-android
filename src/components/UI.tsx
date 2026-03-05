import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, R, S } from '../theme';
import { LaunchStatus, OrbitType } from '../store';

// ─── SpaceBackground ─────────────────────────────────────────────────────────
export function SpaceBackground({ children }: { children?: React.ReactNode }) {
  return (
    <LinearGradient colors={[C.bgTop, '#050810', C.bgBottom]} style={StyleSheet.absoluteFill}>
      <StarfieldCanvas />
      {children}
    </LinearGradient>
  );
}

// ─── StarfieldCanvas ─────────────────────────────────────────────────────────
const STARS = Array.from({ length: 100 }, (_, i) => ({
  x: Math.random(), y: Math.random(),
  size: Math.random() * 1.4 + 0.5,
  base: Math.random() * 0.5 + 0.15,
  phase: (i % 7) / 7,
}));

export function StarfieldCanvas() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 3000, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 3000, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {STARS.map((s, i) => (
        <Animated.View key={i} style={{
          position: 'absolute',
          left: `${s.x * 100}%`, top: `${s.y * 100}%`,
          width: s.size, height: s.size, borderRadius: s.size / 2,
          backgroundColor: '#fff',
          opacity: anim.interpolate({ inputRange: [0,1], outputRange: [s.base * 0.4, s.base] }),
        }} />
      ))}
    </View>
  );
}

// ─── GlassCard ───────────────────────────────────────────────────────────────
export function GlassCard({ children, style, padding = S.md, glow = false }:
  { children: React.ReactNode; style?: ViewStyle; padding?: number; glow?: boolean }) {
  return (
    <View style={[styles.card, glow && styles.cardGlow, style]}>
      <LinearGradient
        colors={['rgba(15,23,42,0.72)', 'rgba(10,14,39,0.52)']}
        style={[StyleSheet.absoluteFill, { borderRadius: R.xxl }]}
      />
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

// ─── StatusBadge ─────────────────────────────────────────────────────────────
export function StatusBadge({ status }: { status: LaunchStatus }) {
  const col = statusColor(status);
  return (
    <View style={[styles.badge, { backgroundColor: col + '28', borderColor: col + '66' }]}>
      <Text style={[styles.badgeText, { color: col }]}>{status}</Text>
    </View>
  );
}

// ─── OrbitTypeBadge ──────────────────────────────────────────────────────────
export function OrbitTypeBadge({ type }: { type: OrbitType }) {
  const col = type === 'LEO' ? C.electricBlue : type === 'MEO' ? C.violet : C.neonPink;
  return (
    <View style={[styles.badge, { backgroundColor: col + '28', borderColor: col + '66' }]}>
      <Text style={[styles.badgeText, { color: col }]}>{type}</Text>
    </View>
  );
}

// ─── LiveDot ─────────────────────────────────────────────────────────────────
export function LiveDot() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.8, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1.0, duration: 900, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <View style={styles.liveDotWrap}>
      <Animated.View style={[styles.liveDotRing, { transform: [{ scale: pulse }] }]} />
      <View style={styles.liveDotCore} />
    </View>
  );
}

// ─── LiveBadge ───────────────────────────────────────────────────────────────
export function LiveBadge() {
  return (
    <View style={styles.liveBadge}>
      <LiveDot />
      <Text style={styles.liveBadgeText}>LIVE</Text>
    </View>
  );
}

// ─── FilterPill ──────────────────────────────────────────────────────────────
export function FilterPill({ label, isActive, color = C.electricBlue, onPress }:
  { label: string; isActive: boolean; color?: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[
      styles.pill,
      isActive ? { backgroundColor: color + '2e', borderColor: color + '80' }
               : { backgroundColor: C.cardBg,   borderColor: C.cardBorder },
    ]}>
      <Text style={[styles.pillText, { color: isActive ? color : C.textTertiary, fontWeight: isActive ? '600' : '400' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── GradientButton ──────────────────────────────────────────────────────────
export function GradientButton({ title, colors, onPress, loading, disabled }:
  { title: string; colors: string[]; onPress: () => void; loading?: boolean; disabled?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={loading || disabled} activeOpacity={0.84}
      style={{ opacity: disabled && !loading ? 0.5 : 1 }}>
      <LinearGradient colors={colors as any} start={{ x:0,y:0 }} end={{ x:1,y:0 }} style={styles.gradBtn}>
        <Text style={styles.gradBtnText}>{loading ? '…' : title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ─── NeonButton ──────────────────────────────────────────────────────────────
export function NeonButton({ title, color, onPress }:
  { title: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress}
      style={[styles.neonBtn, { backgroundColor: color + '1e', borderColor: color + '73' }]}>
      <Text style={[styles.neonBtnText, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

// ─── ComingSoonBadge ─────────────────────────────────────────────────────────
export function ComingSoonBadge() {
  return (
    <View style={styles.comingSoon}>
      <Text style={styles.comingSoonText}>SOON</Text>
    </View>
  );
}

// ─── SubscriptionBadge ───────────────────────────────────────────────────────
export function SubscriptionBadge({ status }: { status: 'free'|'pro' }) {
  const col = status === 'pro' ? C.violet : C.textTertiary;
  return (
    <View style={[styles.badge, { backgroundColor: col + '1e', borderColor: 'transparent' }]}>
      <Text style={[styles.badgeText, { color: col }]}>{status === 'pro' ? '👑 PRO' : 'FREE PLAN'}</Text>
    </View>
  );
}

// ─── SectionDivider ──────────────────────────────────────────────────────────
export function Divider() {
  return <View style={{ height: 1, backgroundColor: C.cardBorder, marginVertical: S.sm }} />;
}

// ─── helpers ─────────────────────────────────────────────────────────────────
export function statusColor(s: LaunchStatus) {
  switch(s) {
    case 'Scheduled': return C.electricBlue;
    case 'Success':   return C.emerald;
    case 'Failure':   return C.danger;
    case 'Delayed':   return C.warning;
  }
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    borderRadius: R.xxl, borderWidth: 1, borderColor: C.cardBorder, overflow: 'hidden',
    elevation: 4,
  },
  cardGlow: { elevation: 10, shadowColor: C.electricBlue, shadowOpacity: 0.3, shadowRadius: 20 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, borderWidth: 1, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  liveDotWrap: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  liveDotRing: { position:'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: C.emerald + '4d' },
  liveDotCore: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: C.emerald },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: C.emerald + '14',
    borderRadius: 99, borderWidth: 1, borderColor: C.emerald + '4d',
  },
  liveBadgeText: { fontSize: 10, fontWeight: '700', color: C.emerald, letterSpacing: 1 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.sm, borderWidth: 1 },
  pillText: { fontSize: 12 },
  gradBtn: { borderRadius: R.xl, paddingVertical: 16, alignItems: 'center' },
  gradBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  neonBtn: { borderWidth: 1, borderRadius: R.md, paddingVertical: 14, alignItems: 'center' },
  neonBtnText: { fontSize: 14, fontWeight: '600' },
  comingSoon: {
    paddingHorizontal: 5, paddingVertical: 2, backgroundColor: C.violet + '25',
    borderRadius: 99, borderWidth: 0.75, borderColor: C.violet + '59',
  },
  comingSoonText: { fontSize: 8, fontWeight: '900', color: C.violet, letterSpacing: 0.5 },
});
