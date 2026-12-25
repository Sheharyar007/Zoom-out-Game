import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { sampleGame } from './src/content/sampleGame';
import { GameScreen } from './src/screens/GameScreen';
import { colours } from './src/screens/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.background}>
        <GameScreen content={sampleGame} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colours.background },
});
