// Clear localStorage and AsyncStorage between tests to prevent state leakage
beforeEach(async () => {
  if (typeof globalThis.localStorage !== 'undefined') {
    globalThis.localStorage.clear();
  }
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    await AsyncStorage.clear();
  } catch (_) {
    // AsyncStorage mock not available in all test suites
  }
});
