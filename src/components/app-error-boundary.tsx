import { Component, type ErrorInfo, type PropsWithChildren } from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';

type State = { hasError: boolean };

export class AppErrorBoundary extends Component<PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (__DEV__) console.error('Uncaught application error', error, info.componentStack);
    // Connect Sentry or your preferred crash reporter here for production builds.
  }

  private retry = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    return <ErrorFallback onRetry={this.retry} />;
  }
}

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text variant="headlineSmall">Something went wrong</Text>
      <Text variant="bodyMedium">AirGo could not load this screen. Please try again.</Text>
      <Button mode="contained" buttonColor={tokens.color.amber[400]} textColor={tokens.color.neutral[900]} onPress={onRetry}>Try again</Button>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
}));
