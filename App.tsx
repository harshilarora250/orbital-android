import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import TabNavigator from './src/navigation/TabNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import AuthScreen from './src/screens/AuthScreen';
import { StorageService } from './src/services/StorageService';
import AuthService from './src/services/AuthService';
import { Colors } from './src/theme';

export default function App() {
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      StorageService.getOnboardingDone(),
      AuthService.init(),
    ]).then(([done]) => {
      setOnboardingDone(done);
      setUser(AuthService.currentUser);
      setReady(true);
    });

    const unsub = AuthService.subscribe(u => setUser(u));
    return unsub;
  }, []);

  if (!ready) return <View style={{ flex: 1, backgroundColor: Colors.bgTop }} />;

  if (!onboardingDone) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <OnboardingScreen onDone={() => setOnboardingDone(true)} />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (!user) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <AuthScreen />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <TabNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
