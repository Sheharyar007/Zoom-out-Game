// Neither library has its native part under Jest, so use the stand-ins they ship.
// Animations jump straight to their end.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
