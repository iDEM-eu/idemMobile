import {
  Link,
  Stack,
  router,
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  SafeAreaView,
  Pressable,
  ScrollView,
  TextStyle,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import HighlightSpeech from "@/components/speech/HighlightSpeech";
import { I18nContext } from "@app/_layout";
import {
  GestureDetector,
  Gesture,
  Directions,
} from "react-native-gesture-handler";

import Animated, {
  FadeIn,
  FadeOut,
  BounceInRight,
  SlideOutLeft,
  BounceOutLeft,
  SlideInRight,
} from "react-native-reanimated";
import { fullScreenStyles } from "@styles/FullScreenStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "../styles/ColorTheme";
import { Starred } from "@/customTypes";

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
  const themeColors = colorTheme();
  let Simplify: Starred | null = null;
  //console.log(item?.simplifyObject);
  if (
    typeof item?.simplifyObject === "string" &&
    item?.simplifyObject.length > 0
  ) {
    console.log(item.simplifyObject);
    Simplify = JSON.parse(item.simplifyObject);
  } else {
    console.log("Object error !!!!");
  }

  // console.log(JSON.parse(item?.simplifyObject));
  // const { originalText, easyRead, easyLanguage, simpleLanguage } = item;

  // Use Simplify as Starred
  if (Simplify) {
    // New condition check
    if (
      Simplify.originalText &&
      typeof Simplify.originalText.text === "string" &&
      Simplify.originalText.text.length > 0
    ) {
      onpageSteps.push({
        title: "Original Text",
        description: Simplify.originalText.text,
        color: Colors.lightBlue,
      });
    } else {
      console.log("originalText is invalid or text is empty.");
    }
    if (
      Simplify.simpleLanguage &&
      typeof Simplify.simpleLanguage.text === "string" &&
      Simplify.simpleLanguage.text.length > 0
    ) {
      onpageSteps.push({
        title: "Easy",
        description: Simplify.simpleLanguage.text,
        color: Colors.blueGreen,
      });
    } else {
      console.log("simpleLanguage is invalid or text is empty.");
    }
    if (
      Simplify.easyLanguage &&
      typeof Simplify.easyLanguage.text === "string" &&
      Simplify.easyLanguage.text.length > 0
    ) {
      onpageSteps.push({
        title: "Easier",
        description: Simplify.easyLanguage.text,
        color: Colors.lightYellow,
      });
    } else {
      console.log("easyLanguage is invalid or text is empty.");
    }
    if (
      Simplify.easyRead &&
      typeof Simplify.easyRead.text === "string" &&
      Simplify.easyRead.text.length > 0
    ) {
      onpageSteps.push({
        title: "Very Easy",
        description: Simplify.easyRead.text,
        color: Colors.brightRed,
      });
    } else {
      console.log("originalText is invalid or text is empty.");
    }
  } else {
    console.log("Simplify is null or invalid.");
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
    <SafeAreaView  style={[styles.page, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* <StatusBar style={theme === 'light'?  "dark" : "light"} /> */}

      <View style={styles.stepIndicatorContainer}>
        {onpageSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              {
                backgroundColor:
                  index === screenIndex ? data.color : Colors.midGrey,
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
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <HighlightSpeech
              text={data.description}
              isPlaying={isPlaying}
              onStart={() => setIsPlaying(true)}
              onStop={() => setIsPlaying(false)}
              textStyle={styles.description}
              highlightStyle={{
                backgroundColor: "#48cee1",
                fontFamily: "InterSemi",
              }}
              scroll={false}
            />
          </ScrollView>
          <LinearGradient
            colors={[themeColors.background, Colors.tLightBlue2]} // Gradient colors with opacity
            start={{ x: 0, y: 0 }} // Gradient starts at the top
            end={{ x: 0, y: 1 }} // Gradient ends at the bottom
            style={styles.footer}
          >
            <View style={styles.buttonsRow}>
              <Pressable
                onPress={() => {
                  endOnpaging();
                }}
              >
                <MaterialCommunityIcons
                  name="message-arrow-left-outline"
                  size={48}
                  color={Colors.lightBlue}
                />
              </Pressable>
              <Pressable onPress={togglePlay}>
                {isPlaying ? (
                  <FontAwesome5
                    name="stop-circle"
                    size={48}
                    color={Colors.lightBlue}
                  />
                ) : (
                  <FontAwesome5
                    name="play-circle"
                    size={48}
                    color={Colors.lightBlue}
                  />
                )}
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </GestureDetector>
    </SafeAreaView>
  );
}
