// RootLayout.tsx
import { Stack, router, useRouter } from "expo-router";
import { Alert, View, Text } from "react-native";
import { useEffect, useState, createContext, useContext } from "react";
import { getLocales } from 'expo-localization';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootSiblingParent } from "react-native-root-siblings";
import { I18n } from "i18n-js";
import translations from "@utils/translations";
import { LogBox } from "react-native";
import { useCapitoService } from "@hooks/useCapitoService";
import { ApolloClientProvider } from "@components/apollo/ApolloClientProvider";
import { OCRContextProvider } from "@context/OCRContextProvider";
import { ThemeProvider } from "@context/ThemeContextProvider";
import { PlatformProvider } from "@context/PlatformContextProvider";
import FavsContextProvider from "@context/FavsContextProvider";
import { VoiceProvider } from "@context/VoiceContextProvider";
import { useFonts, Inter_900Black, Inter_600SemiBold, Inter_700Bold, Inter_400Regular } from "@expo-google-fonts/inter";
import { AmaticSC_400Regular, AmaticSC_700Bold } from "@expo-google-fonts/amatic-sc";
import * as SplashScreen from "expo-splash-screen";
import Animated, { FadeIn } from "react-native-reanimated";
import AnimatedSplashScreen from "@/components/screen/AnimatedSplashScreen";
import React from "react";
import StarFiltersContextProvider from "@context/StarFiltersContextProvider";
import { LanguageProvider, LanguageContext } from "@context/LanguageContextProvider"; // Correct import
import { SpeechProvider } from "@context/SpeechProvider";
import { SimplifierContextProvider, useSimplifierSettings } from "@context/SimplifierContextProvider";

export interface I18nType {
  i18n: (key: string) => string;
  locale: string;
}

export const I18nContext = createContext<I18nType | null>(null);
export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [fontsLoaded, fontError] = useFonts({
    Inter: Inter_400Regular,
    InterSemi: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    InterBlack: Inter_900Black,
    Amatic: AmaticSC_400Regular,
    AmaticBold: AmaticSC_700Bold,
  });

  const { capitoAuthentication } = useCapitoService();
  const systemLanguage = getLocales()[0]?.languageCode ?? "en"; // Get the system language

  useEffect(() => {
    LogBox.ignoreLogs(["new NativeEventEmitter", "Do not call Hooks inside useEffect(...)"]);
    LogBox.ignoreAllLogs();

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

  if (showSplash) {
    return <AnimatedSplashScreen onAnimationFinish={() => setShowSplash(false)} />;
  }
  return (
    <SimplifierContextProvider>
      <LanguageProvider initialLanguage={systemLanguage}>
        <SpeechProvider>
          <ThemeProvider>
            <PlatformProvider>
              <FavsContextProvider>
                <StarFiltersContextProvider>
                  <GestureHandlerRootView style={{ flex: 1 }}>
                    <RootSiblingParent>
                      <Animated.View style={{ flex: 1 }} entering={FadeIn}>
                        <VoiceProvider>
                          <OCRContextProvider>
                            <ApolloClientProvider>
                              <LanguageContextConsumer />
                            </ApolloClientProvider>
                          </OCRContextProvider>
                        </VoiceProvider>
                      </Animated.View>
                    </RootSiblingParent>
                  </GestureHandlerRootView>
                </StarFiltersContextProvider>
              </FavsContextProvider>
            </PlatformProvider>
          </ThemeProvider>
        </SpeechProvider>
      </LanguageProvider>
    </SimplifierContextProvider>
  );
}
function LanguageContextConsumer() {
  const { i18nInstance } = useContext(LanguageContext) || {};

  if (!i18nInstance) {
    return null;
  }

  return (
    <I18nContext.Provider value={{ i18n: i18nInstance.t.bind(i18nInstance), locale: i18nInstance.locale }}>
      <SimplifierIntroNotice />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </I18nContext.Provider>
  );
}

const SimplifierIntroNotice = () => {
  const { i18n } = useContext(I18nContext);
  const { settings, isLoaded, markIntroSeen } = useSimplifierSettings();
  const nav = useRouter();

  useEffect(() => {
    console.log(
      "[SimplifierIntro] loaded:",
      isLoaded,
      "introDismissed:",
      settings.introDismissed,
      "provider:",
      settings.provider
    );
    if (!i18n || !isLoaded || settings.introDismissed) {
      return;
    }

    const timer = setTimeout(() => {
      console.log("[SimplifierIntro] showing default simplifier dialog");
      Alert.alert(
        i18n("simplifier_default_dialog_title"),
        i18n("simplifier_default_dialog_message"),
        [
          {
            text: i18n("simplifier_open_settings"),
            onPress: () => {
              markIntroSeen();
              nav.push("/pages/SimplifierScreen");
            },
          },
          { text: i18n("simplifier_dialog_confirm"), onPress: markIntroSeen },
        ],
        { cancelable: true }
      );
    }, 5000);

    return () => clearTimeout(timer);
  }, [i18n, isLoaded, markIntroSeen, settings.introDismissed]);

  return null;
};
