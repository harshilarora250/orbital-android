import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Radius, Spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  glow?: boolean;
  glowColor?: string;
}

export default function GlassCard({ children, style, padding = Spacing.md, glow = false, glowColor = '#00d4ff' }: Props) {
  return (
    <View style={[
      styles.card,
      { padding },
      glow && { shadowColor: glowColor, shadowOpacity: 0.22, shadowRadius: 20, shadowOffset: { width: 0, height: 0 }, elevation: 14 },
      style,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(10, 16, 40, 0.78)',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(100, 200, 255, 0.13)',
  },
});
