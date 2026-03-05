import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import GlassCard from '../components/GlassCard';
import GradientText from '../components/GradientText';
import LiveBadge from '../components/LiveBadge';
import FilterPill from '../components/FilterPill';
import StatusBadge from '../components/StatusBadge';
import SpaceBackground from '../components/SpaceBackground';
import { Colors, Spacing, Radius } from '../theme';
import SatelliteService from '../services/SatelliteService';
import LaunchService from '../services/LaunchService';
import { Launch } from '../models';

const COUNTRY_DATA = [
  { name: 'USA',    count: 3415, color: Colors.electricBlue },
  { name: 'China',  count: 628,  color: Colors.violet },
  { name: 'UK',     count: 486,  color: Colors.softCyan },
  { name: 'Russia', count: 169,  color: Colors.neonPink },
  { name: 'India',  count: 124,  color: Colors.emerald },
];
const COMPANY_DATA = [
  { name: 'SpaceX', count: 5000, color: Colors.electricBlue },
  { name: 'OneWeb', count: 648,  color: Colors.violet },
  { name: 'CNSA',   count: 628,  color: Colors.neonPink },
  { name: 'Planet', count: 200,  color: Colors.softCyan },
  { name: 'Other',  count: 866,  color: Colors.emerald },
];

function CountdownUnit({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.cdUnit}>
      <View style={s.cdBox}>
        <Text style={s.cdNum}>{value}</Text>
      </View>
      <Text style={s.micro}>{label}</Text>
    </View>
  );
}

function NextLaunchCard({ launch }: { launch: Launch }) {
  const [, setTick] = useState(0);
  useEffect(() => { const i = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(i); }, []);
  const diff = Math.max(0, launch.launchDate.getTime() - Date.now()) / 1000;
  const fmt = (n: number) => String(Math.floor(n)).padStart(2, '0');
  return (
    <GlassCard glow glowColor={Colors.electricBlue + '80'}>
      <View style={s.row}>
        <Text style={s.dimLabel}>Next Launch</Text>
        <View style={[s.badge, { backgroundColor: Colors.violet + '1a', borderColor: Colors.violet + '44' }]}>
          <Text style={[s.badgeTxt, { color: Colors.violet }]}>{launch.agency}</Text>
        </View>
      </View>
      <Text style={s.missionTitle} numberOfLines={2}>{launch.missionName}</Text>
      <Text style={s.locationTxt} numberOfLines={1}>📍  {launch.launchSite}</Text>
      <View style={[s.row, { gap: 8, marginTop: 16 }]}>
        <CountdownUnit value={fmt(diff / 86400)}          label="DAYS" />
        <CountdownUnit value={fmt((diff % 86400) / 3600)} label="HRS"  />
        <CountdownUnit value={fmt((diff % 3600) / 60)}    label="MIN"  />
        <CountdownUnit value={fmt(diff % 60)}              label="SEC"  />
      </View>
    </GlassCard>
  );
}

export default function HomeScreen() {
  const [mode, setMode] = useState<'Country' | 'Company'>('Country');
  const [displayCount, setDisplayCount] = useState(8200);
  const [nextLaunch, setNextLaunch] = useState<Launch | null>(null);
  const [pastLaunches, setPastLaunches] = useState<Launch[]>([]);
  const barAnim = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const data = mode === 'Country' ? COUNTRY_DATA : COMPANY_DATA;
  const maxCount = Math.max(...data.map(d => d.count));

  const animateCount = (end: number) => {
    const start = Math.max(end - 160, 0);
    const steps = 60;
    for (let i = 0; i < steps; i++)
      setTimeout(() => setDisplayCount(i === steps - 1 ? end : Math.floor(start + (end - start) * i / steps)), i * 25);
  };

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    Animated.timing(barAnim, { toValue: 1, duration: 1100, useNativeDriver: false }).start();
    animateCount(8342);
    const u1 = SatelliteService.subscribe((_, c) => { if (c > 0) animateCount(c); });
    const u2 = LaunchService.subscribe(launches => {
      const up = launches.filter(l => l.launchDate > new Date()).sort((a, b) => a.launchDate.getTime() - b.launchDate.getTime());
      const past = launches.filter(l => l.launchDate <= new Date()).sort((a, b) => b.launchDate.getTime() - a.launchDate.getTime());
      setNextLaunch(up[0] || null);
      setPastLaunches(past.slice(0, 3));
    });
    return () => { u1(); u2(); };
  }, []);

  useEffect(() => {
    barAnim.setValue(0);
    Animated.timing(barAnim, { toValue: 1, duration: 650, useNativeDriver: false }).start();
  }, [mode]);

  return (
    <SpaceBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

          {/* ── Hero ── */}
          <View style={s.hero}>
            <GradientText style={s.heroTitle} colors={[Colors.electricBlue, Colors.softCyan, Colors.violet]}>
              ORBITAL
            </GradientText>
            <View style={s.row}>
              <Text style={s.heroSub}>Real-time space intelligence</Text>
              <Text style={s.liveText}>  ·  LIVE</Text>
            </View>
          </View>

          {/* ── Satellite Counter ── */}
          <Animated.View style={[s.mx, { opacity: fadeIn }]}>
            <GlassCard glow glowColor={Colors.electricBlue + '55'}>
              {/* Ambient top-right glow */}
              <View pointerEvents="none" style={s.ambientGlow} />
              <View style={s.row}>
                <Text style={[s.cardIconLabel, { flex: 1 }]}>📡  Satellites in Orbit</Text>
                <LiveBadge />
              </View>
              <View style={[s.row, { alignItems: 'flex-end', marginTop: 4, marginBottom: 2 }]}>
                <GradientText style={s.bigNum} colors={[Colors.electricBlue, Colors.softCyan]}>
                  {displayCount.toLocaleString()}
                </GradientText>
                <Text style={[s.upTag, { marginBottom: 12, marginLeft: 12 }]}>↑ +12 this week</Text>
              </View>
              <Text style={[s.dimLabel, { marginBottom: 16 }]}>Active operational satellites</Text>
              {/* Orbit pills */}
              <View style={s.row}>
                {[
                  { l: 'LEO', v: '8,350+', c: Colors.electricBlue },
                  { l: 'MEO', v: '~140',   c: Colors.violet },
                  { l: 'GEO', v: '~580',   c: Colors.neonPink },
                ].map(({ l, v, c }, i) => (
                  <React.Fragment key={l}>
                    {i > 0 && <View style={{ width: 8 }} />}
                    <View style={[s.orbitPill, { backgroundColor: c + '12' }]}>
                      <Text style={[s.orbitVal, { color: c }]}>{v}</Text>
                      <Text style={s.micro}>{l}</Text>
                    </View>
                  </React.Fragment>
                ))}
              </View>
            </GlassCard>
          </Animated.View>

          {/* ── Quick Stats ── */}
          <View style={[s.row, s.mx, { gap: 12 }]}>
            {[
              { v: '156', l: 'Launches\nYTD',  c: Colors.violet },
              { v: '23',  l: 'Active\nCountries', c: Colors.softCyan },
            ].map(({ v, l, c }) => (
              <GlassCard key={l} style={{ flex: 1 }} padding={16}>
                <Text style={[s.statNum, { color: c }]}>{v}</Text>
                <Text style={[s.micro, { textAlign: 'center', marginTop: 4, lineHeight: 14 }]}>{l}</Text>
              </GlassCard>
            ))}
          </View>

          {/* ── Next Launch ── */}
          {nextLaunch && <View style={s.mx}><NextLaunchCard launch={nextLaunch} /></View>}

          {/* ── Orbit Activity ── */}
          <GlassCard style={s.mx}>
            <View style={[s.row, { marginBottom: 16, flexWrap: 'wrap', gap: 8 }]}>
              <Text style={[s.cardIconLabel, { flex: 1 }]}>🌍  By {mode}</Text>
              <View style={s.row}>
                <FilterPill label="Country" isActive={mode === 'Country'} onPress={() => setMode('Country')} />
                <View style={{ width: 6 }} />
                <FilterPill label="Company" isActive={mode === 'Company'} onPress={() => setMode('Company')} />
              </View>
            </View>
            {data.map(item => (
              <View key={item.name} style={[s.row, { marginBottom: 13, gap: 8 }]}>
                <Text style={[s.dimLabel, { width: 52 }]}>{item.name}</Text>
                <View style={{ flex: 1, height: 7, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                  <Animated.View style={{
                    height: 7, borderRadius: 4, backgroundColor: item.color,
                    shadowColor: item.color, shadowOpacity: 0.8, shadowRadius: 4, elevation: 3,
                    width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${(item.count / maxCount * 100).toFixed(1)}%`] }),
                  }} />
                </View>
                <Text style={[s.micro, { width: 36, textAlign: 'right', color: item.color, fontWeight: '700' }]}>
                  {item.count >= 1000 ? `${(item.count / 1000).toFixed(1)}k` : item.count}
                </Text>
              </View>
            ))}
            <View style={s.divider} />
            <View style={s.row}>
              <Text style={[s.dimLabel, { flex: 1 }]}>Total tracked</Text>
              <Text style={[s.micro, { color: Colors.electricBlue, fontWeight: '700' }]}>
                {data.reduce((a, b) => a + b.count, 0).toLocaleString()}
              </Text>
            </View>
          </GlassCard>

          {/* ── Recent Activity ── */}
          <View style={s.mx}>
            <Text style={s.sectionHeader}>Recent Activity</Text>
            {pastLaunches.map(launch => (
              <GlassCard key={launch.id} style={{ marginBottom: 10 }} padding={12}>
                <View style={[s.row, { gap: 12 }]}>
                  <View style={[s.iconBox, { backgroundColor: Colors.electricBlue + '15' }]}>
                    <Text style={{ fontSize: 16 }}>🚀</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.itemTitle} numberOfLines={1}>{launch.missionName}</Text>
                    <Text style={s.dimLabel}>{launch.agency}</Text>
                  </View>
                  <StatusBadge status={launch.status} />
                </View>
              </GlassCard>
            ))}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </SpaceBackground>
  );
}

const s = StyleSheet.create({
  mx: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  // Hero
  hero: { alignItems: 'center', paddingTop: 28, paddingBottom: 20 },
  heroTitle: { fontSize: 38, fontWeight: '900', letterSpacing: 7, marginBottom: 8 },
  heroSub: { fontSize: 13, color: Colors.textTertiary },
  liveText: { fontSize: 11, fontWeight: '800', color: Colors.emerald, letterSpacing: 0.3 },
  // Satellite card
  ambientGlow: {
    position: 'absolute', top: -30, right: -30, width: 160, height: 160,
    borderRadius: 80, backgroundColor: Colors.electricBlue, opacity: 0.05,
  },
  bigNum: { fontSize: 60, fontWeight: '900', lineHeight: 68 },
  upTag: { fontSize: 12, color: Colors.emerald, fontWeight: '600' },
  orbitPill: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Radius.sm },
  orbitVal: { fontSize: 13, fontWeight: '800', marginBottom: 3 },
  // Typography
  cardIconLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  dimLabel: { fontSize: 12, color: Colors.textTertiary },
  micro: { fontSize: 10, color: Colors.textMuted, fontWeight: '600', letterSpacing: 0.4 },
  sectionHeader: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  statNum: { fontSize: 34, fontWeight: '900', textAlign: 'center' },
  missionTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginTop: 10, marginBottom: 5, lineHeight: 24 },
  locationTxt: { fontSize: 12, color: Colors.textTertiary },
  itemTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  // Countdown
  cdUnit: { flex: 1, alignItems: 'center' },
  cdBox: { width: '100%', paddingVertical: 11, alignItems: 'center', borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.electricBlue + '3a', backgroundColor: Colors.electricBlue + '0e', marginBottom: 5 },
  cdNum: { fontSize: 24, fontWeight: '900', color: Colors.electricBlue, fontVariant: ['tabular-nums'] },
  // Misc
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1 },
  badgeTxt: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
