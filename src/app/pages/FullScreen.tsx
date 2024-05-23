import { Link, Stack, router, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useContext, useEffect, useState } from 'react';
import { Text, View, StyleSheet, SafeAreaView, Pressable, ScrollView, TextStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import HighlightSpeech from '@/components/speech/HighlightSpeech';
import { I18nContext } from '@app/_layout';
import {
  GestureDetector,
  Gesture,
  Directions,
} from 'react-native-gesture-handler';

import Animated, {
  FadeIn,
  FadeOut,
  BounceInRight,
  SlideOutLeft,
  BounceOutLeft,
  SlideInRight,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {useThemeContext} from '@context/ThemeContextProvider';
import { fullScreenStyles } from '@styles/FullScreenStyles';
import Colors from '@styles/Colors';
import { colorTheme } from '../styles/ColorTheme';

interface OnPageStep {
  title: string;
  description: string;
  color: string;
}
export default function FullScreen() {
  // const theme = useThemeContext();
  // const navigation = useNavigation();
  const router = useRouter();
  const item = useLocalSearchParams();
  const i18n = useContext(I18nContext);
  // Declare an empty array of OnpagingStep objects
  const onpageSteps: OnPageStep[] = [];

  const styles = fullScreenStyles();

  const { originalText, easyRead, easyLanguage, simpleLanguage } = item;

  if (typeof item.originalText === 'string' && item.originalText?.length > 0) {
    // Your logic here
    console.log("original " + item.originalText);
    onpageSteps.push({
      title: 'Original Text',
      description: item.originalText,
      color: Colors.lightBlue
    });
  }
  if (typeof item.simpleLanguage === 'string' && item.simpleLanguage?.length > 0) {
    // Your logic here
    // console.log("<<<simpleLanguage>>> " +item.simpleLanguage );
    onpageSteps.push({
      title: 'Easy',
      description: item.simpleLanguage,
      color: Colors.blueGreen
    });
  }
  if (typeof item.easyLanguage === 'string' && item.easyLanguage?.length > 0) {
    // Your logic here
    //console.log("easyLanguage " +item.easyLanguage );
    onpageSteps.push({
      title: 'Easier',
      description: item.easyLanguage,
      color: Colors.lightYellow,
    });
  }
  if (typeof item.easyRead === 'string' && item.easyRead?.length > 0) {
    //// Your logic here
    // console.log("easyRead " + item.easyRead );
    onpageSteps.push({
      title: 'Very Easy',
      description: item.easyRead,
      color: Colors.brightRed,
    });
  }


  console.log(JSON.stringify(onpageSteps));
  const [isPlaying, setIsPlaying] = useState(false);
  const [screenIndex, setScreenIndex] = useState(0);
  const data = onpageSteps[screenIndex];

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const onContinue = () => {
    const isLastScreen = screenIndex === onpageSteps.length - 1;
    setIsPlaying(false);
    if (isLastScreen) {
      endOnpaging();
    } else {
      setScreenIndex(screenIndex + 1);
    }
  };

  const onBack = () => {
    const isFirstScreen = screenIndex === 0;
    if (isFirstScreen) {
      endOnpaging();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };

  const endOnpaging = () => {
    setScreenIndex(0);
    setIsPlaying(false);
    router.back();
  };

  const swipes = Gesture.Simultaneous(
    Gesture.Fling().direction(Directions.LEFT).onEnd(onContinue),
    Gesture.Fling().direction(Directions.RIGHT).onEnd(onBack)
  );


  return (

    <SafeAreaView style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* <StatusBar style={theme === 'light'?  "dark" : "light"} /> */}

      <View style={styles.stepIndicatorContainer}>
        {onpageSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              {
                backgroundColor: index === screenIndex ? data.color : Colors.midGrey,
              },
            ]}
          />
        ))}
      </View>

      <GestureDetector gesture={swipes}>

        <View style={styles.pageContent} key={screenIndex}>

          <Animated.Text
            entering={SlideInRight.delay(50)}
            exiting={SlideOutLeft}
            style={[styles.title, { color: data.color }]}
          >
            {data.title}
          </Animated.Text>
          <ScrollView style={styles.scrollView} contentContainerStyle={{ flexGrow: 1 }}>

            <HighlightSpeech
              text={data.description}
              isPlaying={isPlaying}
              onStart={() => setIsPlaying(true)}
              onStop={() => setIsPlaying(false)}
              textStyle={styles.description}
              highlightStyle={{ backgroundColor: Colors.lightBlue, fontFamily: 'InterSemi' }}
              scroll={false}
            />
          </ScrollView>
          <LinearGradient
            colors={[colorTheme().background, 'rgba(72, 206, 225, 0.4)']}  // Gradient colors with opacity
            start={{ x: 0, y: 0 }}  // Gradient starts at the top
            end={{ x: 0, y: 1 }}    // Gradient ends at the bottom
            style={styles.footer}>
            <View style={styles.buttonsRow}>
              <Pressable onPress={() => {
                endOnpaging();
              }}>
                <MaterialCommunityIcons name="message-arrow-left-outline" size={48} color={Colors.lightBlue} />
              </Pressable>
              <Pressable onPress={togglePlay}>
                {isPlaying ? (
                  <FontAwesome5 name="stop-circle" size={48} color={Colors.lightBlue} />
                ) : (
                  <FontAwesome5 name="play-circle" size={48} color={Colors.lightBlue} />
                )}
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </GestureDetector>
    </SafeAreaView>
  );
}
//<MaterialCommunityIcons name="text-to-speech" size={24} color="black" />
//<MaterialCommunityIcons name="message-arrow-left-outline" size={24} color="black" />
//<FontAwesome5 name="play-circle" size={24} color="black" />
