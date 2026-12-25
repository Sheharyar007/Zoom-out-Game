import { Modal, StyleSheet, Text, View } from 'react-native';

import { Button } from './Button';
import { colours } from './theme';

type GiveUpDialogProps = { visible: boolean; onCancel: () => void; onConfirm: () => void };

export function GiveUpDialog({ visible, onCancel, onConfirm }: GiveUpDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text accessibilityRole="header" style={styles.title}>
            Give up on this image?
          </Text>
          <Text style={styles.detail}>You will see the answer and score 0 for it.</Text>
          <Button title="Keep guessing" onPress={onCancel} />
          <Button title="Yes, give up" kind="secondary" onPress={onConfirm} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  box: {
    width: '100%',
    maxWidth: 360,
    gap: 12,
    padding: 20,
    borderRadius: 20,
    backgroundColor: colours.background,
    borderWidth: 1,
    borderColor: colours.outline,
  },
  title: { color: colours.text, fontSize: 20, fontWeight: '700' },
  detail: { color: colours.muted, fontSize: 16 },
});
