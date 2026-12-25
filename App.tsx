import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import appConfig from './app.json';

// Milestone 0 only: proves the app installs, draws and responds to touch.
export default function App() {
  const [taps, setTaps] = useState(0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>Zoom-out Game</Text>
      <Text style={styles.detail}>
        Install check {appConfig.expo.version} on {Platform.OS} {Platform.Version}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setTaps((count) => count + 1)}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>Tap me</Text>
      </Pressable>
      <Text style={styles.detail}>Taps: {taps}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0E14',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 24,
  },
  title: { color: '#FFFFFF', fontSize: 32, fontWeight: '700' },
  detail: { color: '#B6C0D1', fontSize: 16 },
  button: {
    backgroundColor: '#FFC83D',
    borderRadius: 32,
    paddingHorizontal: 40,
    paddingVertical: 18,
  },
  buttonPressed: { opacity: 0.7 },
  buttonText: { color: '#0B0E14', fontSize: 20, fontWeight: '700' },
});
