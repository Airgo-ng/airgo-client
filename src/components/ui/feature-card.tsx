import { StyleSheet, View } from 'react-native';
import { Icon, Surface, Text, useTheme } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

type FeatureCardProps = { icon: string; title: string; description: string };

export function FeatureCard({ icon, title, description }: FeatureCardProps) {
  const theme = useTheme();
  return (
    <Surface style={styles.card} elevation={0}>
      <View style={[styles.icon, { backgroundColor: theme.colors.primaryContainer }]}>
        <Icon source={icon} size={24} color={theme.colors.onPrimaryContainer} />
      </View>
      <View style={styles.copy}>
        <Text variant="titleMedium">{title}</Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {description}
        </Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: tokens.spacing.md, padding: tokens.spacing.md, borderRadius: tokens.radius.medium },
  icon: { width: 48, height: 48, borderRadius: tokens.radius.small, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: tokens.spacing.xs },
});
