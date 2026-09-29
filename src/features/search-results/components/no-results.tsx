import { View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type NoResultsProps = { destination: string; onClear: () => void };

export function NoResults({ destination, onClear }: NoResultsProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Icon source="magnify-minus-outline" size={28} color={tc.fg.neutral[400]} />
      </View>
      <Text style={styles.title}>No stays match these filters</Text>
      <Text style={styles.description}>
        Try removing a filter to see more stays in {destination}.
      </Text>
      <Button
        mode="contained"
        buttonColor={tc.bg.amber[400]}
        textColor={tokens.color.neutral[900]}
        style={styles.button}
        contentStyle={styles.buttonContent}
        labelStyle={styles.buttonLabel}
        onPress={onClear}>
        Clear filters
      </Button>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    alignItems: 'center',
    paddingTop: 72,
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderRadius: 32,
    backgroundColor: tc.bg.neutral[100],
  },
  title: {
    textAlign: 'center',
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.04,
  },
  description: {
    marginTop: 18,
    textAlign: 'center',
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  button: { width: '100%', marginTop: 32, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
