import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { SearchField } from '@/features/home/components/search-field';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type StaySearchCardProps = {
  onDestinationPress: () => void;
  onDatePress: () => void;
  onGuestsPress: () => void;
  onSearchPress: () => void;
  dateLabel: string;
  destinationLabel: string;
  guestsLabel: string;
  canSearch: boolean;
};

export function StaySearchCard({
  canSearch,
  dateLabel,
  destinationLabel,
  guestsLabel,
  onDatePress,
  onDestinationPress,
  onGuestsPress,
  onSearchPress,
}: StaySearchCardProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>STAYS</Text>
      <View style={styles.fields}>
        <SearchField icon="map-marker-outline" label={destinationLabel || 'Where are you going?'} onPress={onDestinationPress} />
        <SearchField icon="calendar-blank-outline" label={dateLabel} onPress={onDatePress} />
        <SearchField icon="account-outline" label={guestsLabel} onPress={onGuestsPress} />
      </View>
      <Button
        disabled={!canSearch}
        mode="contained"
        buttonColor={tc.bg.amber[400]}
        textColor={tokens.color.neutral[900]}
        style={styles.button}
        contentStyle={styles.buttonContent}
        labelStyle={styles.buttonLabel}
        onPress={onSearchPress}>
        Search stays
      </Button>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    width: '100%', height: 312,
    backgroundColor: tc.bg.neutral[0], borderWidth: 1, borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.medium, paddingVertical: 16, paddingHorizontal: 15, gap: 8,
  },
  eyebrow: {
    color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 10,
    lineHeight: 16, letterSpacing: 0.8,
  },
  fields: { gap: 8 },
  button: { borderRadius: tokens.radius.small },
  buttonContent: { height: 56 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
}));
