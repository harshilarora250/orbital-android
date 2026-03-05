import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '../components/GlassCard';
import SpaceBackground from '../components/SpaceBackground';
import { Colors, Spacing, Radius } from '../theme';
import { StorageService } from '../services/StorageService';
import AuthService from '../services/AuthService';
import { FavoriteItem } from '../models';

export default function ProfileScreen() {
  const [launchAlerts, setLaunchAlerts] = useState(true);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [user, setUser] = useState(AuthService.currentUser);

  useEffect(() => {
    StorageService.getLaunchAlerts().then(setLaunchAlerts);
    StorageService.getFavorites().then(setFavorites);
    const u = AuthService.subscribe(setUser);
    return u;
  }, []);

  const toggleAlerts = async (v: boolean) => { setLaunchAlerts(v); await StorageService.setLaunchAlerts(v); };
  const removeFav = async (refId: string) => {
    await StorageService.removeFavorite(refId);
    setFavorites(await StorageService.getFavorites());
  };
  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => AuthService.signOut() },
    ]);
  };

  const initials = AuthService.getInitials();
  const displayName = user?.displayName || 'Explorer';
  const email = user?.email || '';
  const isGuest = email === 'guest@orbital.app';

  return (
    <SpaceBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

          {/* Header */}
          <View style={[p.mx, { paddingTop: 28, marginBottom: Spacing.lg }]}>
            <Text style={p.pageTitle}>Profile</Text>
          </View>

          {/* User Hero Card */}
          <View style={p.mx}>
            <LinearGradient
              colors={['rgba(0,212,255,0.10)', 'rgba(168,85,247,0.07)', 'rgba(10,14,39,0.95)']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={p.heroCard}
            >
              <View style={p.heroCardBorder} />
              <View style={p.row}>
                <LinearGradient colors={[Colors.electricBlue, Colors.violet]} style={p.avatar}>
                  <Text style={p.initials}>{initials}</Text>
                </LinearGradient>
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={p.userName}>{displayName}</Text>
                  <Text style={p.emailTxt}>{isGuest ? 'Guest Account' : email}</Text>
                  <View style={[p.tierPill, isGuest && { borderColor: Colors.textMuted + '30' }]}>
                    <Text style={p.tierTxt}>{isGuest ? 'GUEST' : 'FREE TIER'}</Text>
                  </View>
                </View>
              </View>
              {/* Stats */}
              <View style={p.statsRow}>
                {[
                  { v: favorites.filter(f => f.type === 'launch').length,    l: 'Saved\nLaunches' },
                  { v: favorites.filter(f => f.type === 'satellite').length, l: 'Saved\nSatellites' },
                  { v: 0,                                                    l: 'Active\nAlerts' },
                ].map(({ v, l }, i) => (
                  <React.Fragment key={l}>
                    {i > 0 && <View style={p.statSep} />}
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={p.statNum}>{v}</Text>
                      <Text style={p.statLabel}>{l}</Text>
                    </View>
                  </React.Fragment>
                ))}
              </View>
            </LinearGradient>
          </View>

          {/* Pro Banner */}
          <TouchableOpacity style={p.mx} activeOpacity={0.85}>
            <LinearGradient colors={['rgba(168,85,247,0.16)', 'rgba(244,114,182,0.10)']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={p.proBanner}>
              <View style={p.proBannerBorder} />
              <View style={[p.proIcon, { backgroundColor: Colors.violet + '1a' }]}>
                <Text style={{ fontSize: 20 }}>⭐</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={p.proTitle}>Orbital Pro</Text>
                <Text style={p.sub}>Advanced analytics, pass predictions & more</Text>
              </View>
              <View style={p.soonPill}><Text style={p.soonTxt}>Soon</Text></View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Favorites */}
          <GlassCard style={p.mx}>
            <View style={[p.rowBetween, { marginBottom: favorites.length > 0 ? 14 : 0 }]}>
              <Text style={p.sectionTitle}>Saved Favorites</Text>
              <Text style={[p.sub, { color: Colors.neonPink, fontWeight: '700' }]}>❤️  {favorites.length}</Text>
            </View>
            {favorites.length === 0 ? (
              <View style={p.emptyState}>
                <Text style={{ fontSize: 34, marginBottom: 8 }}>🤍</Text>
                <Text style={[p.sub, { fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 }]}>Nothing saved yet</Text>
                <Text style={p.sub}>Tap ❤️ on any launch or satellite</Text>
              </View>
            ) : favorites.map(fav => (
              <View key={fav.id} style={p.favRow}>
                <View style={[p.favIcon, { backgroundColor: fav.type === 'launch' ? Colors.violet + '15' : Colors.electricBlue + '15' }]}>
                  <Text style={{ fontSize: 16 }}>{fav.type === 'launch' ? '🚀' : '🛰️'}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={p.favName} numberOfLines={1}>{fav.name}</Text>
                  <Text style={p.sub}>{fav.subtitle}</Text>
                </View>
                <TouchableOpacity onPress={() => removeFav(fav.refId)} style={p.deleteBtn}>
                  <Text style={{ fontSize: 12, color: Colors.danger }}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </GlassCard>

          {/* Settings */}
          <GlassCard style={p.mx}>
            <Text style={[p.sectionTitle, { marginBottom: 4 }]}>Settings</Text>
            {/* Launch alerts toggle */}
            <View style={p.settingRow}>
              <View style={[p.settingIcon, { backgroundColor: Colors.electricBlue + '15' }]}><Text style={{ fontSize: 14 }}>🔔</Text></View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={p.settingLabel}>Launch Alerts</Text>
                <Text style={p.sub}>Notify before launches</Text>
              </View>
              <Switch
                value={launchAlerts}
                onValueChange={toggleAlerts}
                trackColor={{ false: 'rgba(255,255,255,0.08)', true: Colors.electricBlue + '70' }}
                thumbColor={launchAlerts ? Colors.electricBlue : '#555'}
              />
            </View>
            {[
              { e: '🛸', l: 'ISS Pass Alerts',  s: 'Notify when ISS passes overhead', c: Colors.violet,   soon: true },
              { e: '🌙', l: 'Dark Mode',         s: 'Always enabled',                  c: Colors.softCyan, soon: false },
              { e: '📍', l: 'Location',          s: 'Used for pass predictions',       c: Colors.emerald,  soon: false },
            ].map(({ e, l, s, c, soon }) => (
              <View key={l} style={p.settingRow}>
                <View style={[p.settingIcon, { backgroundColor: c + '15' }]}><Text style={{ fontSize: 14 }}>{e}</Text></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={p.settingLabel}>{l}</Text>
                  <Text style={p.sub}>{s}</Text>
                </View>
                {soon
                  ? <View style={p.soonPillSm}><Text style={p.soonTxtSm}>Soon</Text></View>
                  : <Text style={{ color: Colors.textMuted, fontSize: 16 }}>›</Text>
                }
              </View>
            ))}
          </GlassCard>

          {/* About */}
          <GlassCard style={p.mx}>
            <Text style={[p.sectionTitle, { marginBottom: 4 }]}>About Orbital</Text>
            {[
              { l: 'Version',      v: '1.0.0  (1)' },
              { l: 'Data',         v: 'CelesTrak · LL2' },
              { l: 'ISS Tracking', v: 'wheretheiss.at' },
              { l: 'Built with',   v: 'Expo SDK 51' },
            ].map(({ l, v }) => (
              <View key={l} style={[p.rowBetween, p.infoRow]}>
                <Text style={p.sub}>{l}</Text>
                <Text style={[p.sub, { color: Colors.textSecondary }]}>{v}</Text>
              </View>
            ))}
          </GlassCard>

          {/* Sign Out */}
          <TouchableOpacity style={p.mx} onPress={handleSignOut} activeOpacity={0.8}>
            <View style={p.signOutBtn}>
              <Text style={p.signOutTxt}>Sign Out</Text>
            </View>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </SpaceBackground>
  );
}

const p = StyleSheet.create({
  mx: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary },
  sub: { fontSize: 12, color: Colors.textTertiary, lineHeight: 18 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 14 },
  // Hero card
  heroCard: { borderRadius: Radius.xl, padding: Spacing.lg },
  heroCardBorder: { ...StyleSheet.absoluteFillObject, borderRadius: Radius.xl, borderWidth: 1, borderColor: 'rgba(0,212,255,0.16)' },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 26, fontWeight: '900', color: '#fff' },
  userName: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginBottom: 3 },
  emailTxt: { fontSize: 12, color: Colors.textTertiary, marginBottom: 8 },
  tierPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  tierTxt: { fontSize: 9, fontWeight: '800', color: Colors.textMuted, letterSpacing: 1.2 },
  statsRow: { flexDirection: 'row', marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  statSep: { width: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 4 },
  statNum: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  statLabel: { fontSize: 10, color: Colors.textTertiary, fontWeight: '500', textAlign: 'center', lineHeight: 14 },
  // Pro
  proBanner: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg, padding: Spacing.md, overflow: 'hidden' },
  proBannerBorder: { ...StyleSheet.absoluteFillObject, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.violet + '30' },
  proIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  proTitle: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary, marginBottom: 3 },
  soonPill: { paddingHorizontal: 12, paddingVertical: 5, backgroundColor: Colors.violet + '18', borderRadius: 100, borderWidth: 1, borderColor: Colors.violet + '32' },
  soonTxt: { fontSize: 11, color: Colors.violet, fontWeight: '700' },
  soonPillSm: { paddingHorizontal: 8, paddingVertical: 3, backgroundColor: Colors.violet + '14', borderRadius: 100 },
  soonTxtSm: { fontSize: 10, color: Colors.violet, fontWeight: '700' },
  // Favorites
  emptyState: { alignItems: 'center', paddingVertical: 28 },
  favRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  favIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  favName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 2 },
  deleteBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.danger + '10', alignItems: 'center', justifyContent: 'center' },
  // Settings
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 2 },
  infoRow: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  // Sign out
  signOutBtn: { borderWidth: 1, borderColor: Colors.danger + '38', borderRadius: Radius.md, padding: 15, alignItems: 'center', backgroundColor: Colors.danger + '07' },
  signOutTxt: { fontSize: 15, fontWeight: '700', color: Colors.danger },
});
