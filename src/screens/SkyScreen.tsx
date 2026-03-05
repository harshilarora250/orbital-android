import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import LiveBadge from '../components/LiveBadge';
import SpaceBackground from '../components/SpaceBackground';
import { Colors, Spacing, Radius } from '../theme';
import ISSService from '../services/ISSService';
import { ISSPosition } from '../models';

const { width } = Dimensions.get('window');
const MAP_W = width - Spacing.md * 2 - 32;
const MAP_H = MAP_W * 0.5;

function ISSMap({ pos }: { pos: ISSPosition }) {
  const x = ((pos.longitude + 180) / 360) * MAP_W;
  const y = ((90 - pos.latitude) / 180) * MAP_H;
  const glowPulse = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glowPulse, { toValue: 1,   duration: 1100, useNativeDriver: true }),
      Animated.timing(glowPulse, { toValue: 0.4, duration: 1100, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <View style={[m.container, { width: MAP_W, height: MAP_H }]}>
      {/* Grid */}
      {[0.25, 0.5, 0.75].map(t => <View key={`h${t}`} style={[m.hLine, { top: t * MAP_H }]} />)}
      {[0.25, 0.5, 0.75].map(t => <View key={`v${t}`} style={[m.vLine, { left: t * MAP_W }]} />)}
      {/* Equator */}
      <View style={[m.equator]} />
      {/* Glow */}
      <Animated.View style={[m.glow, { left: x - 22, top: y - 22, opacity: glowPulse }]} />
      {/* ISS icon */}
      <View style={[m.issMarker, { left: x - 10, top: y - 10 }]}>
        <Text style={{ fontSize: 18, lineHeight: 20 }}>🛸</Text>
      </View>
      {/* Coord label */}
      <Text style={m.coordTxt}>{pos.latitude.toFixed(1)}° {pos.latitude >= 0 ? 'N' : 'S'}  ·  {Math.abs(pos.longitude).toFixed(1)}° {pos.longitude >= 0 ? 'E' : 'W'}</Text>
    </View>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[sk.statVal, { color }]}>{value}</Text>
      {sub && <Text style={[sk.micro, { color: color + 'aa' }]}>{sub}</Text>}
      <Text style={sk.micro}>{label}</Text>
    </View>
  );
}

export default function SkyScreen() {
  const [pos, setPos] = useState<ISSPosition | null>(null);
  const [loading, setLoading] = useState(true);
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const u = ISSService.subscribe(p => {
      setPos(p);
      if (p && loading) {
        setLoading(false);
        Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }).start();
      }
    });
    return u;
  }, [loading]);

  const isDaylight = pos?.visibility === 'daylight';

  return (
    <SpaceBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

          {/* Header */}
          <View style={[sk.mx, { paddingTop: 28, marginBottom: Spacing.md }]}>
            <View style={[sk.row, { marginBottom: 5, gap: 10 }]}>
              <Text style={sk.pageTitle}>Sky Map</Text>
              {pos && <LiveBadge />}
            </View>
            <Text style={sk.sub}>Real-time ISS position  ·  wheretheiss.at</Text>
          </View>

          {/* ISS position card */}
          {pos ? (
            <Animated.View style={[sk.mx, { opacity: fadeIn }]}>
              <GlassCard glow glowColor={Colors.softCyan + '60'}>
                <View pointerEvents="none" style={sk.ambientGlow} />
                {/* Header */}
                <View style={[sk.row, { marginBottom: 14 }]}>
                  <View style={[sk.issAvatar, { backgroundColor: isDaylight ? Colors.warning + '18' : Colors.violet + '18' }]}>
                    <Text style={{ fontSize: 20 }}>🛸</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={sk.issTitle}>International Space Station</Text>
                    <Text style={[sk.sub, { color: isDaylight ? Colors.warning : Colors.softCyan }]}>
                      {isDaylight ? '☀️  In Sunlight' : '🌑  In Earth\'s Shadow'}
                    </Text>
                  </View>
                  <Text style={sk.liveLabel}>LIVE</Text>
                </View>

                <View style={sk.divider} />

                {/* Stats */}
                <View style={[sk.row, { justifyContent: 'space-between', marginVertical: 14 }]}>
                  <StatCard label="Latitude"  value={`${Math.abs(pos.latitude).toFixed(2)}°`}  sub={pos.latitude  >= 0 ? 'N' : 'S'} color={Colors.electricBlue} />
                  <View style={sk.statSep} />
                  <StatCard label="Longitude" value={`${Math.abs(pos.longitude).toFixed(2)}°`} sub={pos.longitude >= 0 ? 'E' : 'W'} color={Colors.softCyan} />
                  <View style={sk.statSep} />
                  <StatCard label="Altitude"  value={ISSService.altitudeString}                 color={Colors.violet} />
                  <View style={sk.statSep} />
                  <StatCard label="Speed"     value={ISSService.speedString}                    color={Colors.neonPink} />
                </View>

                <View style={sk.divider} />

                {/* Map */}
                <View style={{ marginTop: 14 }}>
                  <ISSMap pos={pos} />
                </View>
              </GlassCard>
            </Animated.View>
          ) : (
            <GlassCard style={sk.mx}>
              <View style={{ alignItems: 'center', paddingVertical: 28 }}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🛸</Text>
                <Text style={sk.sub}>{loading ? 'Connecting to ISS tracking…' : 'Could not fetch position'}</Text>
              </View>
            </GlassCard>
          )}

          {/* ISS Info */}
          <GlassCard style={sk.mx}>
            <Text style={[sk.sectionTitle, { marginBottom: 14 }]}>🛸  About the ISS</Text>
            {[
              { l: 'Full Name',      v: 'International Space Station' },
              { l: 'NORAD ID',       v: '25544' },
              { l: 'First Launch',   v: 'November 20, 1998' },
              { l: 'Orbit Type',     v: 'LEO  (~408 km)' },
              { l: 'Orbital Speed',  v: '~7.66 km/s' },
              { l: 'Orbital Period', v: '~92.68 minutes' },
              { l: 'Current Crew',   v: '7 (typical)' },
            ].map(({ l, v }) => (
              <View key={l} style={[sk.infoRow]}>
                <Text style={sk.sub}>{l}</Text>
                <Text style={[sk.sub, { color: Colors.textPrimary, fontWeight: '500' }]}>{v}</Text>
              </View>
            ))}
          </GlassCard>

          {/* Visible passes teaser */}
          <GlassCard style={sk.mx}>
            <View style={sk.row}>
              <View style={[sk.issAvatar, { backgroundColor: Colors.emerald + '15', marginRight: 12 }]}>
                <Text style={{ fontSize: 18 }}>🌟</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[sk.sub, { color: Colors.textPrimary, fontWeight: '600', marginBottom: 3 }]}>Visible Passes</Text>
                <Text style={sk.sub}>Know when ISS passes over you</Text>
              </View>
              <View style={sk.soonPill}><Text style={sk.soonTxt}>Soon</Text></View>
            </View>
          </GlassCard>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </SpaceBackground>
  );
}

const sk = StyleSheet.create({
  mx: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: '800', color: Colors.softCyan },
  sub: { fontSize: 12, color: Colors.textTertiary },
  micro: { fontSize: 9, color: Colors.textMuted, fontWeight: '600' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  issTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 3 },
  issAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  liveLabel: { fontSize: 9, fontWeight: '800', color: Colors.emerald, letterSpacing: 1.5 },
  statVal: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  statSep: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.06)' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  soonPill: { paddingHorizontal: 12, paddingVertical: 5, backgroundColor: Colors.violet + '18', borderRadius: 100, borderWidth: 1, borderColor: Colors.violet + '35' },
  soonTxt: { fontSize: 11, color: Colors.violet, fontWeight: '700' },
  ambientGlow: { position: 'absolute', top: -20, right: -20, width: 140, height: 140, borderRadius: 70, backgroundColor: Colors.softCyan, opacity: 0.04 },
});

const m = StyleSheet.create({
  container: { backgroundColor: 'rgba(0,15,40,0.9)', borderRadius: Radius.md, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,212,255,0.1)' },
  hLine: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(0,212,255,0.1)' },
  vLine: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(0,212,255,0.1)' },
  equator: { position: 'absolute', top: MAP_H / 2, left: 0, right: 0, height: 1, backgroundColor: 'rgba(0,212,255,0.2)' },
  glow: { position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.softCyan + '50' },
  issMarker: { position: 'absolute', width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  coordTxt: { position: 'absolute', bottom: 6, right: 8, fontSize: 9, color: Colors.electricBlue, fontWeight: '600' },
});
