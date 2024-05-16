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
import { Starred } from '@/customTypes/starred';


interface OnPageStep {
  title: string;
  description: string;
  color: string;
}
export default function FullScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const item = useLocalSearchParams();
  const i18n = useContext(I18nContext);
  
  // Declare an empty array of OnpagingStep objects
  const onpageSteps: OnPageStep[] = [];
  let Simplify: Starred | null = null;

  if (typeof item?.simplifyObject === 'string' && item?.simplifyObject.length > 0) {

      console.log(item.simplifyObject);
      Simplify = JSON.parse(item.simplifyObject);
  }else{
    console.log("Object error !!!!");
  }

 // console.log(JSON.parse(item?.simplifyObject));
 // const { originalText, easyRead, easyLanguage, simpleLanguage } = item;

// Use Simplify as Starred
if (Simplify) {
  // New condition check
  if (Simplify.originalText && typeof Simplify.originalText.text === 'string' && Simplify.originalText.text.length > 0) {
    onpageSteps.push({
      title: 'Original Text',
      description: Simplify.originalText.text,
      color: '#48cee1'
    });
  } else {
    console.log('originalText is invalid or text is empty.');
  }
  if (Simplify.simpleLanguage && typeof Simplify.simpleLanguage.text === 'string' && Simplify.simpleLanguage.text.length > 0) {
    onpageSteps.push({
      title: 'Easy',
      description: Simplify.simpleLanguage.text ,
      color: '#06c193'
    });
  } else {
    console.log('simpleLanguage is invalid or text is empty.');
  }
  if (Simplify.easyLanguage && typeof Simplify.easyLanguage.text === 'string' && Simplify.easyLanguage.text.length > 0) {
    onpageSteps.push({
      title: 'Easier',
      description: Simplify.easyLanguage.text,
      color: '#f8d481'
    });
  } else {
    console.log('easyLanguage is invalid or text is empty.');
  }
  if (Simplify.easyRead && typeof Simplify.easyRead.text === 'string' && Simplify.easyRead.text.length > 0) {
    onpageSteps.push({
      title: 'Very Easy',
      description: Simplify.easyRead.text,
      color: '#f9025c'
    });
  } else {
    console.log('originalText is invalid or text is empty.');
  }
} else {
  console.log('Simplify is null or invalid.');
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
      <StatusBar style="dark" />

      <View style={styles.stepIndicatorContainer}>
        {onpageSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              {
                backgroundColor: index === screenIndex ? data.color : 'grey',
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
              highlightStyle={{ backgroundColor: '#48cee1', fontFamily: 'InterSemi' }}
              scroll={false}
            />
          </ScrollView>
          <LinearGradient
            colors={['rgba(216,224,229, 0.7)', 'rgba(72, 206, 225, 0.4)']}  // Gradient colors with opacity
            start={{ x: 0, y: 0 }}  // Gradient starts at the top
            end={{ x: 0, y: 1 }}    // Gradient ends at the bottom
            style={styles.footer}>
            <View style={styles.buttonsRow}>
              <Pressable onPress={() => {
                endOnpaging();
              }}>
                <MaterialCommunityIcons name="message-arrow-left-outline" size={48} color="#48cee1" />
              </Pressable>
              <Pressable onPress={togglePlay}>
                {isPlaying ? (
                  <FontAwesome5 name="stop-circle" size={48} color="#48cee1" />
                ) : (
                  <FontAwesome5 name="play-circle" size={48} color="#48cee1" />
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
const styles = StyleSheet.create({
  page: {
    // alignItems: 'center',
    paddingTop: Constants.statusBarHeight + 30,
    justifyContent: 'center',
    flex: 1,
    backgroundColor: '#d8e0e5',
  },
  pageContent: {
    padding: 20,
    flex: 1,
  },
  image: {
    alignSelf: 'center',
    margin: 20,
    marginTop: 70,
  },
  title: {
    color: '#48cee1',
    fontSize: 30,
    fontFamily: 'InterBlack',
    letterSpacing: 1.1,
    marginVertical: 10,
    paddingBottom: 10,
    textAlign: 'center',
    textDecorationLine: 'underline'  // Adds an underline to the text
  },
  description: {
    color: 'black',
    letterSpacing: 1.1,
    fontSize: 20,
    fontFamily: 'Inter',
    lineHeight: 28,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  buttonsRow: {
    flexDirection: 'row', // Align children in a row
    justifyContent: 'space-between', // Space out the children evenly
    alignItems: 'center', // Align items vertically in the center
    flex: 1, // Take up the full flex container
  },
  button: {
    backgroundColor: '#302E38',
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center', // Center the icon inside the button
    padding: 10,
    // Limit the size of the button to not push other elements too far
    flex: 1, // Allow it to grow
  },
  buttonText: {
    color: 'orange',
    fontFamily: 'InterSemi',
    fontSize: 20,
    padding: 10,
    paddingHorizontal: 25,
    flex: 2, // Allow the text to take more space and center properly
    textAlign: 'center', // Ensure text is centered within its flex space
  },
  // steps
  stepIndicatorContainer: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 15,
  },
  stepIndicator: {
    flex: 1,
    height: 5,
    backgroundColor: 'gray',
    borderRadius: 10,
  },
  scrollView: {
    backgroundColor: 'transparent',
  },
  baseText: {
    fontSize: 16, // Example base font size
    color: 'black', // Default text color
  }
});