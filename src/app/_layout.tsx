import { Slot, Stack } from 'expo-router';
import React, { useEffect, useState, createContext } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { getLocales } from 'expo-localization';
import { RootSiblingParent } from 'react-native-root-siblings';
import { I18n } from 'i18n-js';
import translations from '@utils/i18n';
import { LogBox } from 'react-native';
import { useCapitoService } from "@hooks/useCapitoService";
import { ApolloClientProvider } from "@components/apollo/ApolloClientProvider";
import { OCRContextProvider } from '@context/OCRContextProvider';
import {
  useFonts,
  Inter_900Black,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_400Regular,
} from '@expo-google-fonts/inter';
import {
  AmaticSC_400Regular,
  AmaticSC_700Bold,
} from '@expo-google-fonts/amatic-sc';
import * as SplashScreen from 'expo-splash-screen';
import Animated, { FadeIn } from 'react-native-reanimated';
import AnimatedSplashScreen from '@/components/screen/AnimatedSplashScreen';
import * as SecureStore from "expo-secure-store";
import { ClerkProvider } from "@clerk/clerk-expo";

const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

interface I18nType {
  translate: (key: string) => string;
  // Define other methods you use from i18n
}

export const I18nContext = createContext<I18nType | null>(null);

export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const [splashAnimationFinished, setSplashAnimationFinished] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Inter: Inter_400Regular,
    InterSemi: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    InterBlack: Inter_900Black,
    Amatic: AmaticSC_400Regular,
    AmaticBold: AmaticSC_700Bold,
  });

  const { capitoAuthentication } = useCapitoService();
  
  useEffect(() => {
/*

  @ReactMethod
  public void addListener(String eventName) {

  }

  @ReactMethod
  public void removeListeners(Integer count) {

  }
  this code needs to be add to node_modules/@react-native-voice/voice/android/src/main/java/com/wenkes/voice/VoiceModule.java
  */ 




    // Suppress specific warnings using LogBox
    LogBox.ignoreLogs(['new NativeEventEmitter']); // Ignore log notification by message
    LogBox.ignoreAllLogs(); //Ignore all log notifications
    (async () => {
      try {
        console.log("CAPITOLOGIN");
        const result = await capitoAuthentication();
        console.log(result);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      setAppReady(true);
    }
  }, [fontsLoaded, fontError]);

  const [i18n, setI18n] = useState(new I18n(translations));

  useEffect(() => {
    // Set the locale
    const locale = getLocales()[0]?.languageCode ?? 'en';
    i18n.locale = locale;
    i18n.enableFallback = true;

    setI18n(i18n);
  }, []);

  const showAnimatedSplash = !appReady || !splashAnimationFinished;

  if (showAnimatedSplash) {
    return (
      <AnimatedSplashScreen
        onAnimationFinish={(isCancelled) => {
          if (!isCancelled) {
            setSplashAnimationFinished(true);
          }
        }}
      />
    );
  }

  // Cache the Clerk JWT
const tokenCache = {
  async getToken(key: string) {
    try {
      return SecureStore.getItemAsync(key);
    } catch (err) {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RootSiblingParent>
        <Animated.View style={{ flex: 1 }} entering={FadeIn}>
          <OCRContextProvider>
            <ApolloClientProvider>
              <I18nContext.Provider value={i18n}>
                <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY!} tokenCache={tokenCache}>
                  <Slot/>
                </ClerkProvider>
                <Stack>
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                </Stack>
              </I18nContext.Provider>
            </ApolloClientProvider>
          </OCRContextProvider>
        </Animated.View>
      </RootSiblingParent>
    </GestureHandlerRootView>
  );
}
