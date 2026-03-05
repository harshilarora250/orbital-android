import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Animated, Dimensions, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius } from '../theme';
import AuthService from '../services/AuthService';

const { width, height } = Dimensions.get('window');

// Deterministic stars
const STARS = Array.from({ length: 90 }, (_, i) => {
  const s = i * 2654435761;
  return { x: ((s * 1234567) % 10000) / 10000 * width, y: ((s * 7654321) % 10000) / 10000 * height * 0.7, size: i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.5 : 0.9, op: 0.08 + (i % 9) * 0.07 };
});

type Tab = 'signin' | 'signup';

function Field({ icon, placeholder, value, onChangeText, secure, keyboardType, error, autoFocus }: any) {
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(borderAnim, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [focused]);
  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? Colors.danger + '55' : 'rgba(255,255,255,0.09)', error ? Colors.danger : Colors.electricBlue + 'cc'],
  });
  const bgColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0.04)', 'rgba(0,212,255,0.05)'],
  });
  return (
    <View style={{ marginBottom: 12 }}>
      <Animated.View style={[f.wrap, { borderColor, backgroundColor: bgColor }]}>
        <Text style={f.icon}>{icon}</Text>
        <TextInput
          style={f.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure}
          keyboardType={keyboardType || 'default'}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </Animated.View>
      {error ? <Text style={f.err}>{error}</Text> : null}
    </View>
  );
}

const f = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 16, height: 54 },
  icon: { fontSize: 17, marginRight: 12, width: 24 },
  input: { flex: 1, fontSize: 15, color: Colors.textPrimary, fontWeight: '400' },
  err: { fontSize: 11, color: Colors.danger, marginTop: 5, marginLeft: 4 },
});

export default function AuthScreen() {
  const [tab, setTab] = useState<Tab>('signin');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [showReset, setShowReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const logoScale   = useRef(new Animated.Value(0.75)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardFade    = useRef(new Animated.Value(0)).current;
  const formFade    = useRef(new Animated.Value(1)).current;
  const tabAnim     = useRef(new Animated.Value(0)).current;
  const glowAnim    = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, tension: 70, friction: 9, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(cardFade, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    // Glow pulse on logo ring
    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1,   duration: 2200, useNativeDriver: false }),
      Animated.timing(glowAnim, { toValue: 0.4, duration: 2200, useNativeDriver: false }),
    ])).start();
  }, []);

  const switchTab = (t: Tab) => {
    setErrors({});
    Animated.sequence([
      Animated.timing(formFade, { toValue: 0, duration: 130, useNativeDriver: true }),
    ]).start(() => {
      setTab(t); setEmail(''); setPassword(''); setName(''); setShowReset(false); setResetSent(false);
      Animated.timing(formFade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
    Animated.spring(tabAnim, { toValue: t === 'signin' ? 0 : 1, tension: 130, friction: 13, useNativeDriver: false }).start();
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim().includes('@')) e.email = 'Enter a valid email';
    if (password.length < 6) e.password = 'Minimum 6 characters';
    if (tab === 'signup' && !name.trim()) e.name = 'Display name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (tab === 'signin') await AuthService.signIn(email, password);
      else await AuthService.signUp(email, password, name);
    } catch (err: any) {
      Alert.alert('Sign in failed', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim().includes('@')) { setErrors({ email: 'Enter your email address first' }); return; }
    setLoading(true);
    try {
      await AuthService.resetPassword(email);
      setResetSent(true);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const indicatorLeft = tabAnim.interpolate({ inputRange: [0, 1], outputRange: ['2%', '51%'] });
  const ringBorderColor = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [Colors.electricBlue + '35', Colors.electricBlue + 'aa'] });
  const ringGlow = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [4, 14] });

  return (
    <View style={{ flex: 1, backgroundColor: '#060914' }}>
      <LinearGradient colors={['#0a0e27', '#060914', '#000']} style={StyleSheet.absoluteFill} />

      {/* Stars */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {STARS.map((s, i) => (
          <View key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.size, height: s.size, borderRadius: s.size / 2, backgroundColor: 'white', opacity: s.op }} />
        ))}
      </View>

      {/* Top nebula glow */}
      <View pointerEvents="none" style={{ position: 'absolute', top: -80, alignSelf: 'center', width: 340, height: 340, borderRadius: 170, backgroundColor: Colors.electricBlue, opacity: 0.05 }} />
      <View pointerEvents="none" style={{ position: 'absolute', top: 40, right: -60, width: 200, height: 200, borderRadius: 100, backgroundColor: Colors.violet, opacity: 0.04 }} />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={a.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── Logo ── */}
            <Animated.View style={[a.logoWrap, { transform: [{ scale: logoScale }], opacity: logoOpacity }]}>
              <Animated.View style={[a.outerRing, { borderColor: ringBorderColor, shadowRadius: ringGlow, shadowColor: Colors.electricBlue, shadowOpacity: 0.6, shadowOffset: { width: 0, height: 0 } }]}>
                <View style={a.midRing}>
                  <View style={a.innerCircle}>
                    {/* Crosshair target */}
                    <View style={a.crossH} />
                    <View style={a.crossV} />
                  </View>
                  {/* Orbiting dot */}
                  <View style={a.orbitDot} />
                </View>
              </Animated.View>
              <Text style={a.logoTitle}>ORBITAL</Text>
              <Text style={a.logoSub}>SPACE INTELLIGENCE</Text>
            </Animated.View>

            {/* ── Auth Card ── */}
            <Animated.View style={[a.card, { opacity: cardFade }]}>
              <LinearGradient
                colors={['rgba(14, 22, 52, 0.96)', 'rgba(7, 11, 26, 0.98)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={a.cardBorder} />

              {/* Tab switcher */}
              <View style={a.tabRow}>
                <Animated.View style={[a.tabIndicator, { left: indicatorLeft }]} />
                <TouchableOpacity style={a.tabBtn} onPress={() => switchTab('signin')}>
                  <Text style={[a.tabTxt, tab === 'signin' && a.tabTxtActive]}>Sign In</Text>
                </TouchableOpacity>
                <TouchableOpacity style={a.tabBtn} onPress={() => switchTab('signup')}>
                  <Text style={[a.tabTxt, tab === 'signup' && a.tabTxtActive]}>Create Account</Text>
                </TouchableOpacity>
              </View>

              {/* Form */}
              <Animated.View style={{ opacity: formFade, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg }}>
                {tab === 'signup' && (
                  <Field icon="👤" placeholder="Display name" value={name} onChangeText={setName} error={errors.name} />
                )}
                <Field icon="✉️" placeholder="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" error={errors.email} />
                <Field icon="🔒" placeholder="Password" value={password} onChangeText={setPassword} secure error={errors.password} />

                {tab === 'signin' && !showReset && (
                  <TouchableOpacity onPress={() => setShowReset(true)} style={{ alignSelf: 'flex-end', marginBottom: 18, marginTop: -2 }}>
                    <Text style={a.forgotTxt}>Forgot password?</Text>
                  </TouchableOpacity>
                )}
                {!showReset && <View style={{ height: tab === 'signup' ? 18 : 0 }} />}

                {showReset && (
                  <View style={{ marginBottom: 18 }}>
                    {resetSent ? (
                      <View style={a.sentBox}>
                        <Text style={{ fontSize: 13, color: Colors.emerald, textAlign: 'center' }}>✓  Reset email sent — check your inbox</Text>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={handleReset} style={a.resetBox}>
                        <Text style={{ fontSize: 13, color: Colors.electricBlue, fontWeight: '600' }}>Send password reset email</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Submit */}
                <TouchableOpacity onPress={handleSubmit} activeOpacity={0.84} disabled={loading}>
                  <LinearGradient
                    colors={tab === 'signin' ? [Colors.electricBlue, '#0af'] : [Colors.violet, Colors.neonPink]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={a.submitBtn}
                  >
                    {loading
                      ? <ActivityIndicator color="#06091a" size="small" />
                      : <Text style={a.submitTxt}>{tab === 'signin' ? 'Sign In' : 'Create Account'}</Text>
                    }
                  </LinearGradient>
                </TouchableOpacity>

                {/* Divider */}
                <View style={a.divRow}>
                  <View style={a.divLine} />
                  <Text style={a.divTxt}>or</Text>
                  <View style={a.divLine} />
                </View>

                {/* Guest */}
                <TouchableOpacity
                  onPress={() => AuthService.signIn('guest@orbital.app', 'guest123')}
                  activeOpacity={0.8}
                  style={a.guestBtn}
                >
                  <Text style={a.guestTxt}>🌌  Continue as Guest</Text>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>

            <Text style={a.terms}>By continuing you agree to our{'\n'}Terms of Service and Privacy Policy</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const RING = 92;
const a = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xl },
  // Logo
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  outerRing: { width: RING, height: RING, borderRadius: RING / 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 16, elevation: 8 },
  midRing: { width: RING * 0.74, height: RING * 0.74, borderRadius: RING * 0.37, borderWidth: 1, borderColor: Colors.violet + '40', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,212,255,0.04)' },
  innerCircle: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  crossH: { position: 'absolute', width: 18, height: 1.5, backgroundColor: Colors.electricBlue + '90', borderRadius: 1 },
  crossV: { position: 'absolute', width: 1.5, height: 18, backgroundColor: Colors.electricBlue + '90', borderRadius: 1 },
  orbitDot: { position: 'absolute', top: -3, right: -3, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.electricBlue, shadowColor: Colors.electricBlue, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  logoTitle: { fontSize: 30, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 6, marginBottom: 5 },
  logoSub: { fontSize: 10, color: Colors.textMuted, letterSpacing: 3.5, fontWeight: '600' },
  // Card
  card: { borderRadius: Radius.xl, overflow: 'hidden', marginBottom: 20 },
  cardBorder: { ...StyleSheet.absoluteFillObject, borderRadius: Radius.xl, borderWidth: 1, borderColor: 'rgba(0,212,255,0.14)' },
  // Tabs
  tabRow: { flexDirection: 'row', margin: Spacing.md, marginBottom: 0, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: Radius.md, padding: 4, position: 'relative', height: 46 },
  tabIndicator: { position: 'absolute', top: 4, width: '47%', height: 38, backgroundColor: 'rgba(0,212,255,0.1)', borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.electricBlue + '28' },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  tabTxt: { fontSize: 14, fontWeight: '500', color: Colors.textMuted },
  tabTxtActive: { color: Colors.textPrimary, fontWeight: '700' },
  // Form
  forgotTxt: { fontSize: 12, color: Colors.electricBlue, fontWeight: '500' },
  submitBtn: { height: 54, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  submitTxt: { fontSize: 16, fontWeight: '800', color: '#060914', letterSpacing: 0.3 },
  resetBox: { backgroundColor: Colors.electricBlue + '0d', borderRadius: Radius.md, padding: 14, borderWidth: 1, borderColor: Colors.electricBlue + '28', alignItems: 'center' },
  sentBox: { backgroundColor: Colors.emerald + '0d', borderRadius: Radius.md, padding: 14, borderWidth: 1, borderColor: Colors.emerald + '28', alignItems: 'center' },
  divRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  divLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  divTxt: { fontSize: 11, color: Colors.textMuted, marginHorizontal: 14, fontWeight: '500' },
  guestBtn: { height: 50, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', backgroundColor: 'rgba(255,255,255,0.03)' },
  guestTxt: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  terms: { fontSize: 11, color: Colors.textMuted, textAlign: 'center', lineHeight: 19 },
});
