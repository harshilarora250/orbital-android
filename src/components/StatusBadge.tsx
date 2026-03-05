import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LaunchStatus, launchStatusColor } from '../models';

export default function StatusBadge({ status }: { status: LaunchStatus }) {
  const color = launchStatusColor[status];
  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color + '50' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.txt, { color }]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  txt: { fontSize: 11, fontWeight: '700' },
});
