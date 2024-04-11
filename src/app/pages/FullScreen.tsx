import { Link, Stack, router, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect,useState } from 'react';
import { Text, View, StyleSheet, SafeAreaView, Pressable, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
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

/*
const onboardingSteps = [
  {
    icon: 'snowflake',
    title: 'Welcome #DEVember',
    description: 'Daily React Native tutorials during December',
  },
  {
    icon: 'people-arrows',
    title: 'Learn and grow together',
    description: 'Learn by building 24 projects with React Native and Expo',
  },
  {
    icon: 'book-reader',
    title: 'Education for Children',
    description:
      'Contribute to the fundraiser "Education for Children" to help Save the Children in their effort of providing education to every child',
  },
  {
    icon: 'book-reader',
    title: 'Education for Children',
    description:
      'Contribute to the fundraiser "Education for Children" to help Save the Children in their effort of providing education to every child',
  }
];
*/
interface OnboardingStep {
  title: string;
  description: string;
}
export default function FullScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const item = useLocalSearchParams();
// Declare an empty array of OnboardingStep objects
const onboardingSteps: OnboardingStep[] = []; 
// Define a type for the boundaries
type WordBoundaries = {
  start: number;
  end: number;
  word:string;
} | null;

  const {originalText,easyRead,easyLanguage,simpleLanguage} = item;
  const [spokenWordBoundaries, setSpokenWordBoundaries] = useState<WordBoundaries>(null);

  if (typeof item.originalText === 'string' && item.originalText?.length > 0) {
    // Your logic here
   // console.log("original " + item.originalText );
    onboardingSteps.push({
      title: 'Original Text',
      description: item.originalText,
    });
  }
  if (typeof item.easyRead === 'string' && item.easyRead?.length > 0) {
    // Your logic here
   // console.log("easyRead " + item.easyRead );
    onboardingSteps.push({
      title: 'Easy Read',
      description: item.easyRead,
    });
  }
  if (typeof item.easyLanguage === 'string' && item.easyLanguage?.length > 0) {
    // Your logic here
   // console.log("easyLanguage " +item.easyLanguage );
    onboardingSteps.push({
      title: 'Easy Language',
      description: item.easyLanguage,
    });
  }
  if (typeof item.simpleLanguage === 'string' && item.simpleLanguage?.length > 0) {
    // Your logic here
    //console.log("simpleLanguage " +item.simpleLanguage );
    onboardingSteps.push({
      title: 'Simple Language',
      description: item.simpleLanguage,
    });
  }
  const [isPlaying,setIsPlaying] = useState(false);
  const [screenIndex, setScreenIndex] = useState(0);
  const data = onboardingSteps[screenIndex];
  const onContinue = () => {
    const isLastScreen = screenIndex === onboardingSteps.length - 1;
    if (isLastScreen) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex + 1);
    }
  };

  const onBack = () => {
    const isFirstScreen = screenIndex === 0;
    if (isFirstScreen) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };

  const endOnboarding = () => {
    setScreenIndex(0);
    stopPlayText();
    router.back();
  };

  const swipes = Gesture.Simultaneous(
    Gesture.Fling().direction(Directions.LEFT).onEnd(onContinue),
    Gesture.Fling().direction(Directions.RIGHT).onEnd(onBack)
  );
  const handleSpeechDone = () => {
    setIsPlaying(false);
    console.log('Speech has finished');
  };
  
  const handleSpeechError = (error: any) => {
    console.error("Error during speech", error);
    setIsPlaying(false); // Consider updating state on error as well
  }; 
  
  const onBoundary = (boundaries: any) => {
    const {charIndex, charLength} = boundaries;
    const word = data.description.substring(charIndex, charIndex+charLength)
    console.log(boundaries, word)
    setSpokenWordBoundaries({
      start: charIndex,
      end: charLength,
      word
    });
  }; 
  const playText = () => {
    const speechOptions = {
      onDone: handleSpeechDone,
      onError: handleSpeechError,
      onBoundary:onBoundary,
      language: 'en-US' 
    };
 
    if(isPlaying === false){
      Speech.speak(data.description.length > 0 ? data.description : 'Please, write or say something to play the message',
      speechOptions,
      
    );
    setIsPlaying(true);
    }else{
      Speech.stop().then(() => {
        // This function is called once Speech.stop() has completed
        setIsPlaying(false);
      }).catch(error => {
        console.error("Error stopping speech", error);
        // Handle any errors that occur during the stop process
      });
    }

  }
  const stopPlayText = () => {
    if(isPlaying === true){
    Speech.stop().then(() => {
      // This function is called once Speech.stop() has completed
      setIsPlaying(false);
    }).catch(error => {
      console.error("Error stopping speech", error);
      // Handle any errors that occur during the stop process
    });
  }
  }
  // Conditionally render text parts
  const before = spokenWordBoundaries ? data.description.substring(0, spokenWordBoundaries.start) :  data.description;
  const during = spokenWordBoundaries ?  data.description.substring(spokenWordBoundaries.start, spokenWordBoundaries.end) : '';
  const after = spokenWordBoundaries ?  data.description.substring(spokenWordBoundaries.end) : '';

  return (
    <SafeAreaView style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />

      <View style={styles.stepIndicatorContainer}>
        {onboardingSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              { backgroundColor: index === screenIndex ? '#48cee1' : 'grey' },
            ]}
          />
        ))}
      </View>

      <GestureDetector gesture={swipes}>
        
        <View style={styles.pageContent} key={screenIndex}>
          
        <Animated.Text
              entering={SlideInRight.delay(50)}
              exiting={SlideOutLeft}
              style={styles.title}
            >
              {data.title}
            </Animated.Text>

          <ScrollView style={styles.scrollView}>

            <Animated.Text
              entering={SlideInRight.delay(50)}
              exiting={SlideOutLeft}
              style={styles.description}
            > 
            
             { data.description }
        
            </Animated.Text>
            </ScrollView>
            <View style={styles.footer}>
            <View style={styles.buttonsRow}>
            <Pressable  onPress={() => {
               endOnboarding();
              }}>
                <MaterialCommunityIcons name="message-arrow-left-outline" size={48} color="#48cee1" />
              </Pressable>
              <Text style={styles.buttonText}>{spokenWordBoundaries?.word}</Text>
              <Pressable  onPress={() => {
               playText();
              }}>
                      {isPlaying ? (
        <FontAwesome5 name="stop-circle" size={48} color="#48cee1" />
      ) : (
        <FontAwesome5 name="play-circle" size={48} color="#48cee1" />
      )}

              </Pressable>
            </View>
          </View>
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
    backgroundColor: '#f3f2fa',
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
    textAlign: 'center', // This centers the text inside the Text component
  },
  description: {
    color: 'black',
    fontSize: 25,
    fontFamily: 'Inter',
    lineHeight: 28,
  },
  footer: {
    position: 'absolute', // Position the footer absolutely to make it float
    bottom: 0, // Align it to the bottom of its parent
    left: 0,
    right: 0,
    backgroundColor: 'rgba(72,206,225, 0.3)', // Adjust opacity with rgba
    flexDirection: 'row', // Align children in a row
    justifyContent: 'space-between', // Space out the children
    paddingHorizontal: 20, // Add some padding on the sides
    paddingVertical: 10, // Add some padding on the top and bottom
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
    height: 3,
    backgroundColor: 'gray',
    borderRadius: 10,
  },
  scrollView: {
    backgroundColor: 'transparent',
  },
  highlightedText: {
    color: 'yellow',
    fontSize: 16,
    backgroundColor: 'black', // Optional, if you want to highlight with background color
  }
});