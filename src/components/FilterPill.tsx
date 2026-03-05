import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors, Radius } from '../theme';

interface Props { label: string; isActive: boolean; color?: string; onPress: () => void; }

export default function FilterPill({ label, isActive, color = Colors.electricBlue, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={[styles.pill, isActive && { backgroundColor: color + '20', borderColor: color + '60' }]}>
      <Text style={[styles.txt, isActive && { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: 100, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' },
  txt: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },
});
