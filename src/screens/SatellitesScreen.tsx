import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import FilterPill from '../components/FilterPill';
import LiveBadge from '../components/LiveBadge';
import SpaceBackground from '../components/SpaceBackground';
import { Colors, Spacing, Radius } from '../theme';
import SatelliteService from '../services/SatelliteService';
import { Satellite, sampleSatellites } from '../models';

const ORBIT_FILTERS = ['All', 'LEO', 'MEO', 'GEO'];

function SatDetail({ sat, onClose }: { sat: Satellite; onClose: () => void }) {
  const slideY = React.useRef(new Animated.Value(600)).current;
  const bdOpacity = React.useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideY, { toValue: 0, tension: 70, friction: 13, useNativeDriver: true }),
      Animated.timing(bdOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
  }, []);
  const close = () => {
    Animated.parallel([
      Animated.timing(slideY, { toValue: 600, duration: 260, useNativeDriver: true }),
      Animated.timing(bdOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(onClose);
  };
  const rows = [
    { l: 'NORAD ID',     v: sat.noradId },
    { l: 'Operator',     v: sat.operator },
    { l: 'Country',      v: sat.country },
    { l: 'Orbit Type',   v: sat.orbitType },
    { l: 'Launch Date',  v: sat.launchDate },
    { l: 'Altitude',     v: sat.altitude },
    { l: 'Inclination',  v: sat.inclination },
    { l: 'Period',       v: sat.period },
  ];
  return (
    <Modal transparent statusBarTranslucent onRequestClose={close}>
      <Animated.View style={[dt.backdrop, { opacity: bdOpacity }]} />
      <View style={dt.container}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={close} />
        <Animated.View style={[dt.sheet, { transform: [{ translateY: slideY }] }]}>
          <LinearGradient colors={['#0c1232', '#060914']} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[Colors.softCyan + '1e', 'transparent']} style={[StyleSheet.absoluteFill, { height: 200 }]} />
          <View style={dt.handle} />
          <TouchableOpacity onPress={close} style={dt.closeBtn}>
            <Text style={{ color: Colors.textSecondary, fontSize: 18, lineHeight: 20 }}>×</Text>
          </TouchableOpacity>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={{ padding: Spacing.lg, paddingTop: 56 }}>
              <View style={[s.row, { marginBottom: 6 }]}>
                <View style={[dt.orbitBadge, { backgroundColor: Colors.softCyan + '18', borderColor: Colors.softCyan + '40' }]}>
                  <Text style={[dt.orbitBadgeTxt, { color: Colors.softCyan }]}>{sat.orbitType}</Text>
                </View>
              </View>
              <Text style={dt.satName}>{sat.name}</Text>
              <Text style={dt.opLabel}>{sat.operator}</Text>
              <View style={[{ height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 20 }]} />
              <GlassCard>
                {rows.map(({ l, v }) => (
                  <View key={l} style={dt.infoRow}>
                    <Text style={dt.infoLabel}>{l}</Text>
                    <Text style={dt.infoVal}>{v}</Text>
                  </View>
                ))}
              </GlassCard>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

export default function SatellitesScreen() {
  const [satellites, setSatellites] = useState<Satellite[]>(sampleSatellites);
  const [totalCount, setTotalCount] = useState(9900);
  const [search, setSearch] = useState('');
  const [orbitFilter, setOrbitFilter] = useState('All');
  const [selected, setSelected] = useState<Satellite | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const u = SatelliteService.subscribe((sats, count) => {
      if (sats.length) setSatellites(sats);
      if (count) setTotalCount(count);
    });
    return u;
  }, []);

  const filtered = satellites.filter(sat => {
    const q = search.toLowerCase();
    const matchSearch = !q || sat.name.toLowerCase().includes(q) || sat.operator.toLowerCase().includes(q) || sat.noradId.includes(q);
    const matchOrbit  = orbitFilter === 'All' || sat.orbitType === orbitFilter;
    return matchSearch && matchOrbit;
  });

  return (
    <SpaceBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

          {/* Header */}
          <View style={[s.mx, { paddingTop: 28, marginBottom: Spacing.md }]}>
            <View style={[s.row, { marginBottom: 5 }]}>
              <Text style={s.pageTitle}>Satellites</Text>
              <LiveBadge />
            </View>
            <Text style={s.sub}>{totalCount.toLocaleString()}+ tracked objects in orbit</Text>
          </View>

          {/* Search */}
          <View style={[s.mx, { marginBottom: 12 }]}>
            <View style={[s.searchBar, searchFocused && { borderColor: Colors.electricBlue + '80', backgroundColor: 'rgba(0,212,255,0.04)' }]}>
              <Text style={s.searchIcon}>🔍</Text>
              <TextInput
                style={s.searchInput}
                placeholder="Search by name, operator, NORAD ID…"
                placeholderTextColor={Colors.textMuted}
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Text style={{ color: Colors.textMuted, fontSize: 16, paddingHorizontal: 4 }}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Orbit filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }} contentContainerStyle={{ paddingHorizontal: Spacing.md, gap: 8 }}>
            {ORBIT_FILTERS.map(f => (
              <FilterPill key={f} label={f} isActive={orbitFilter === f} color={Colors.softCyan} onPress={() => setOrbitFilter(f)} />
            ))}
          </ScrollView>

          {/* Count bar */}
          <GlassCard style={s.mx} padding={14}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              {[
                { v: '8,350+', l: 'LEO',  c: Colors.electricBlue },
                { v: '~140',   l: 'MEO',  c: Colors.violet },
                { v: '~580',   l: 'GEO',  c: Colors.neonPink },
                { v: filtered.length.toString(), l: 'Shown', c: Colors.emerald },
              ].map(({ v, l, c }) => (
                <View key={l} style={{ alignItems: 'center' }}>
                  <Text style={[s.statNum, { color: c }]}>{v}</Text>
                  <Text style={s.micro}>{l}</Text>
                </View>
              ))}
            </View>
          </GlassCard>

          {/* Satellite list */}
          {filtered.map(sat => (
            <TouchableOpacity key={sat.id} style={s.mx} onPress={() => setSelected(sat)} activeOpacity={0.82}>
              <GlassCard style={{ marginBottom: 8 }} padding={14}>
                <View style={[s.row, { gap: 12 }]}>
                  <View style={[s.satIcon, { backgroundColor: Colors.softCyan + '12' }]}>
                    <Text style={{ fontSize: 18 }}>🛰️</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.satName} numberOfLines={1}>{sat.name}</Text>
                    <Text style={[s.sub, { marginTop: 2 }]}>{sat.operator}  ·  {sat.country}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 5 }}>
                    <View style={[s.orbitPill, { backgroundColor: Colors.softCyan + '12', borderColor: Colors.softCyan + '30' }]}>
                      <Text style={[s.orbitPillTxt, { color: Colors.softCyan }]}>{sat.orbitType}</Text>
                    </View>
                    <Text style={[s.micro, { color: Colors.textMuted }]}>#{sat.noradId}</Text>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}

          {filtered.length === 0 && (
            <GlassCard style={s.mx}>
              <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                <Text style={{ fontSize: 36, marginBottom: 10 }}>🔭</Text>
                <Text style={s.sub}>No satellites match your search</Text>
              </View>
            </GlassCard>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
      {selected && <SatDetail sat={selected} onClose={() => setSelected(null)} />}
    </SpaceBackground>
  );
}

const s = StyleSheet.create({
  mx: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: '800', color: Colors.softCyan, marginRight: 10 },
  sub: { fontSize: 12, color: Colors.textTertiary },
  micro: { fontSize: 9, color: Colors.textMuted, fontWeight: '600', letterSpacing: 0.4 },
  statNum: { fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 3 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', borderRadius: Radius.md, paddingHorizontal: 14, height: 48 },
  searchIcon: { fontSize: 15, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: Colors.textPrimary },
  satIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  satName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  orbitPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100, borderWidth: 1 },
  orbitPillTxt: { fontSize: 10, fontWeight: '700' },
});

const dt = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.72)' },
  container: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '86%', borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', backgroundColor: '#060914' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'center', marginTop: 10 },
  closeBtn: { position: 'absolute', top: 20, right: 16, zIndex: 10, width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  orbitBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1 },
  orbitBadgeTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  satName: { fontSize: 24, fontWeight: '900', color: Colors.textPrimary, lineHeight: 30, marginBottom: 6 },
  opLabel: { fontSize: 13, color: Colors.textTertiary },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  infoLabel: { fontSize: 12, color: Colors.textTertiary },
  infoVal: { fontSize: 13, color: Colors.textPrimary, fontWeight: '500' },
});
