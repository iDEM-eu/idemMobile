import { Stack } from 'expo-router';
import { useEffect, useState, createContext } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { getLocales } from 'expo-localization';
import { RootSiblingParent } from 'react-native-root-siblings';
import { I18n } from 'i18n-js';
import translations from '@utils/i18n';
import { LogBox } from 'react-native';
import { useCapitoService } from "@hooks/useCapitoService";
import { ApolloClientProvider } from "@components/apollo/ApolloClientProvider";
import {OCRContextProvider} from '@context/OCRContextProvider';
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
import { OCRContextprovider } from './context/OCRContextProvider';


interface I18nType {
    translate: (key: string) => string;
    // Define other methods you use from i18n
  }

// SplashScreen.preventAutoHideAsync();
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
    const {capitoAuthentication } = useCapitoService();
    useEffect(() => {
        (async () => {
           try{
               console.log("CAPITOLOGIN")
               const result = await capitoAuthentication();
               console.log(result);
       
           }
           catch(e){
               console.error(e);
           }
       
       })();
       
       },[]);
    useEffect(() => {
        if (fontsLoaded || fontError) {
            // SplashScreen.hideAsync();

            setAppReady(true);

              

        }
    }, [fontsLoaded, fontError]);
    const [i18n, setI18n] = useState(new I18n(translations));

    useEffect(() => {
        // Your initialization code, e.g., setting locale
        LogBox.ignoreLogs(['new NativeEventEmitter']); // Ignore log notification by message
        // Set the locale once at the beginning of your app.
        if (getLocales()[0]) {
            i18n.locale = getLocales()[0].languageCode ?? 'en';
        }


        // When a value is missing from a language it'll fall back to another language with the key present.
        i18n.enableFallback = true;
        setI18n(i18n);
    }, []);
    const showAnimatedSplash = !appReady || !splashAnimationFinished;



    // To see the fallback mechanism uncomment the line below to force the app to use the Japanese language.
    // i18n.locale = 'ja';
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

    return (
        
        <GestureHandlerRootView style={{ flex: 1 }}>
              <RootSiblingParent>{/* <- use RootSiblingParent to wrap your root component */}

            <Animated.View style={{ flex: 1 }} entering={FadeIn}>
            <OCRContextProvider>
            <ApolloClientProvider>
            <I18nContext.Provider value={i18n}>
                <Stack>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }}  />
                </Stack>
                </I18nContext.Provider>
                </ApolloClientProvider>
                </OCRContextProvider>
            </Animated.View>
            </RootSiblingParent>
        </GestureHandlerRootView>

    );
}