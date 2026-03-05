import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Colors } from '../theme';

export default function LiveBadge() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 2.0, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <View style={styles.container}>
      <View style={styles.dotWrap}>
        <Animated.View style={[styles.ring, { transform: [{ scale: pulse }] }]} />
        <View style={styles.dot} />
      </View>
      <Text style={styles.txt}>LIVE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: Colors.emerald + '12', borderRadius: 100, borderWidth: 1, borderColor: Colors.emerald + '35' },
  dotWrap: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.emerald + '40' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.emerald },
  txt: { fontSize: 9, fontWeight: '800', color: Colors.emerald, letterSpacing: 1.2 },
});
