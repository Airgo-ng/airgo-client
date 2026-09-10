import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type CheckoutTextFieldProps = Pick<
  TextInputProps,
  'autoCapitalize' | 'autoComplete' | 'keyboardType' | 'onChangeText' | 'textContentType' | 'value'
> & { label: string };

export function CheckoutTextField({ label, ...inputProps }: CheckoutTextFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        autoCorrect={false}
        placeholderTextColor={tokens.color.neutral[400]}
        selectionColor={tokens.color.navy[700]}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
    height: 65,
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.neutral[0],
  },
  label: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  input: {
    height: 25,
    padding: 0,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
});
