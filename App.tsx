import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { firstGame } from './src/content/firstGame';
import { GameScreen } from './src/screens/GameScreen';
import { colours } from './src/screens/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.background}>
        <GameScreen content={firstGame} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colours.background },
});
