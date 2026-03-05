import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import FilterPill from '../components/FilterPill';
import StatusBadge from '../components/StatusBadge';
import SpaceBackground from '../components/SpaceBackground';
import { Colors, Spacing, Radius } from '../theme';
import LaunchService from '../services/LaunchService';
import { StorageService } from '../services/StorageService';
import { Launch, launchStatusColor } from '../models';

// ── Detail Sheet ─────────────────────────────────────────────────────────────
function LaunchDetail({ launch, onClose }: { launch: Launch; onClose: () => void }) {
  const [, setTick] = useState(0);
  const [isFav, setIsFav] = useState(false);
  const slideY = useRef(new Animated.Value(600)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideY, { toValue: 0, tension: 70, friction: 13, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
    StorageService.getFavorites().then(f => setIsFav(f.some(x => x.refId === launch.id)));
    const i = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const close = () => {
    Animated.parallel([
      Animated.timing(slideY, { toValue: 600, duration: 260, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(onClose);
  };

  const diff = Math.max(0, launch.launchDate.getTime() - Date.now()) / 1000;
  const fmt = (n: number) => String(Math.floor(n)).padStart(2, '0');
  const isPast = launch.launchDate <= new Date();
  const statusColor = launchStatusColor[launch.status];

  const toggleFav = async () => {
    if (isFav) { await StorageService.removeFavorite(launch.id); setIsFav(false); }
    else {
      await StorageService.addFavorite({ id: Date.now().toString(), type: 'launch', refId: launch.id, name: launch.missionName, subtitle: launch.agency, savedAt: new Date() });
      setIsFav(true);
    }
  };

  return (
    <Modal transparent statusBarTranslucent onRequestClose={close}>
      <Animated.View style={[d.backdrop, { opacity: backdropOpacity }]} />
      <View style={d.sheetContainer}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={close} />
        <Animated.View style={[d.sheet, { transform: [{ translateY: slideY }] }]}>
          <LinearGradient colors={['#0c1232', '#060914']} style={StyleSheet.absoluteFill} />
          {/* Status glow at top */}
          <LinearGradient colors={[statusColor + '28', 'transparent']} style={[StyleSheet.absoluteFill, { height: 240, borderTopLeftRadius: 28, borderTopRightRadius: 28 }]} />

          {/* Handle */}
          <View style={d.handle} />

          {/* Header row */}
          <View style={d.headerRow}>
            <TouchableOpacity onPress={close} style={d.iconBtn}>
              <Text style={{ color: Colors.textSecondary, fontSize: 18, lineHeight: 20 }}>×</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleFav} style={[d.iconBtn, isFav && { borderColor: Colors.neonPink + '50', backgroundColor: Colors.neonPink + '12' }]}>
              <Text style={{ fontSize: 16 }}>{isFav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={{ paddingHorizontal: Spacing.lg, paddingTop: 56 }}>
              <Text style={d.agencyLabel}>{launch.agency.toUpperCase()}</Text>
              <Text style={d.missionTitle}>{launch.missionName}</Text>
              <Text style={d.rocketLabel}>🚀  {launch.rocket}</Text>
              <View style={{ marginTop: 12, marginBottom: 20, alignSelf: 'flex-start' }}>
                <StatusBadge status={launch.status} />
              </View>

              {/* Countdown */}
              {!isPast && (
                <GlassCard glow style={{ marginBottom: Spacing.md }}>
                  <Text style={[d.sectionMicro, { color: Colors.electricBlue, marginBottom: 12 }]}>T− COUNTDOWN</Text>
                  <View style={s.row}>
                    {[
                      { v: fmt(diff / 86400), l: 'DAYS' },
                      { v: fmt((diff % 86400) / 3600), l: 'HRS' },
                      { v: fmt((diff % 3600) / 60), l: 'MIN' },
                      { v: fmt(diff % 60), l: 'SEC' },
                    ].map(({ v, l }) => (
                      <View key={l} style={{ flex: 1, alignItems: 'center' }}>
                        <View style={s.cdBox}><Text style={s.cdNum}>{v}</Text></View>
                        <Text style={s.micro}>{l}</Text>
                      </View>
                    ))}
                  </View>
                </GlassCard>
              )}

              {/* Info rows */}
              <GlassCard style={{ marginBottom: Spacing.md }}>
                {[
                  { e: '📅', l: 'Launch Date', v: launch.launchDate.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) },
                  { e: '📍', l: 'Launch Site', v: launch.launchSite },
                  { e: '🏢', l: 'Agency',      v: launch.agency },
                  { e: '🚀', l: 'Vehicle',     v: launch.rocket },
                ].map(({ e, l, v }) => (
                  <View key={l} style={d.infoRow}>
                    <View style={d.infoIcon}><Text style={{ fontSize: 16 }}>{e}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.micro}>{l}</Text>
                      <Text style={d.infoVal}>{v}</Text>
                    </View>
                  </View>
                ))}
              </GlassCard>

              {!!launch.description && (
                <GlassCard>
                  <Text style={[d.sectionMicro, { color: Colors.violet, marginBottom: 10 }]}>MISSION OVERVIEW</Text>
                  <Text style={d.descTxt}>{launch.description}</Text>
                </GlassCard>
              )}
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function LaunchesScreen() {
  const [showPast, setShowPast] = useState(false);
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [selected, setSelected] = useState<Launch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = LaunchService.subscribe(l => { setLaunches(l); setLoading(false); });
    return u;
  }, []);

  const upcoming = launches.filter(l => l.launchDate > new Date()).sort((a, b) => a.launchDate.getTime() - b.launchDate.getTime());
  const past     = launches.filter(l => l.launchDate <= new Date()).sort((a, b) => b.launchDate.getTime() - a.launchDate.getTime());
  const displayed = showPast ? past : upcoming;

  return (
    <SpaceBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

          {/* Header */}
          <View style={[s.mx, { paddingTop: 28, marginBottom: Spacing.md }]}>
            <View style={[s.row, { marginBottom: 5 }]}>
              <Text style={s.pageTitle}>Launch Tracker</Text>
              {loading && <Text style={{ color: Colors.violet, marginLeft: 10, fontSize: 16 }}>⟳</Text>}
            </View>
            <View style={s.row}>
              <Text style={s.sub}>Upcoming rocket launches worldwide</Text>
              {!loading && <Text style={s.liveDot}>  ·  LIVE</Text>}
            </View>
          </View>

          {/* Tabs */}
          <View style={[s.row, s.mx, { gap: 8, marginBottom: Spacing.md }]}>
            <FilterPill label="Upcoming" isActive={!showPast} color={Colors.violet} onPress={() => setShowPast(false)} />
            <FilterPill label="Recent"   isActive={showPast}  color={Colors.violet} onPress={() => setShowPast(true)}  />
          </View>

          {/* Launch cards */}
          {displayed.map((launch, i) => {
            const isNext = i === 0 && !showPast;
            return (
              <TouchableOpacity key={launch.id} style={s.mx} onPress={() => setSelected(launch)} activeOpacity={0.82}>
                <GlassCard
                  style={[{ marginBottom: 10 }, isNext && { borderColor: Colors.electricBlue + '30' }]}
                  glow={isNext}
                  glowColor={Colors.electricBlue + '40'}
                >
                  {isNext && (
                    <View style={s.nextBadge}>
                      <Text style={s.nextBadgeTxt}>NEXT UP</Text>
                    </View>
                  )}
                  <View style={[s.row, { marginBottom: 8, alignItems: 'flex-start' }]}>
                    <Text style={[s.itemTitle, { flex: 1, marginRight: 10 }]} numberOfLines={2}>{launch.missionName}</Text>
                    <StatusBadge status={launch.status} />
                  </View>
                  <Text style={[s.sub, { marginBottom: 8 }]}>{launch.agency}  ·  {launch.rocket}</Text>
                  <View style={s.row}>
                    <Text style={s.meta}>📅  {launch.launchDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                    <Text style={[s.meta, { color: Colors.electricBlue, marginLeft: 'auto' }]}>Details  →</Text>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })}

          {/* Stats bar */}
          <GlassCard style={s.mx} padding={14}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              {[
                { v: upcoming.length, l: 'Upcoming',  c: Colors.electricBlue },
                { v: past.length,     l: 'Completed', c: Colors.emerald },
                { v: launches.length, l: 'Total',     c: Colors.violet },
              ].map(({ v, l, c }) => (
                <View key={l} style={{ alignItems: 'center' }}>
                  <Text style={[s.statNum, { color: c }]}>{v}</Text>
                  <Text style={s.micro}>{l}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
      {selected && <LaunchDetail launch={selected} onClose={() => setSelected(null)} />}
    </SpaceBackground>
  );
}

const s = StyleSheet.create({
  mx: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: '800', color: Colors.violet },
  sub: { fontSize: 12, color: Colors.textTertiary },
  meta: { fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  liveDot: { fontSize: 11, fontWeight: '800', color: Colors.emerald },
  itemTitle: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary, lineHeight: 22 },
  statNum: { fontSize: 26, fontWeight: '900', textAlign: 'center', marginBottom: 3 },
  micro: { fontSize: 9, color: Colors.textMuted, fontWeight: '600', letterSpacing: 0.5 },
  cdBox: { width: '100%', paddingVertical: 10, alignItems: 'center', borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.electricBlue + '3a', backgroundColor: Colors.electricBlue + '0e', marginBottom: 4 },
  cdNum: { fontSize: 22, fontWeight: '900', color: Colors.electricBlue, fontVariant: ['tabular-nums'] },
  nextBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3,
    backgroundColor: Colors.electricBlue + '18', borderRadius: 100, borderWidth: 1,
    borderColor: Colors.electricBlue + '40', marginBottom: 10 },
  nextBadgeTxt: { fontSize: 9, fontWeight: '800', color: Colors.electricBlue, letterSpacing: 1.5 },
});

const d = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.72)' },
  sheetContainer: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '92%', borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', backgroundColor: '#060914' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'center', marginTop: 10 },
  headerRow: { position: 'absolute', top: 20, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  agencyLabel: { fontSize: 11, color: Colors.violet, fontWeight: '800', letterSpacing: 2.5, marginBottom: 8 },
  missionTitle: { fontSize: 26, fontWeight: '900', color: Colors.textPrimary, lineHeight: 32, marginBottom: 6 },
  rocketLabel: { fontSize: 13, color: Colors.textTertiary, marginBottom: 4 },
  sectionMicro: { fontSize: 10, fontWeight: '800', letterSpacing: 2, textAlign: 'center' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  infoIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  infoVal: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500', marginTop: 3, lineHeight: 20 },
  descTxt: { fontSize: 14, color: Colors.textSecondary, lineHeight: 23 },
});
