import {
  Link,
  Stack,
  useRouter,
} from "expo-router";
import React, { useContext, useState, useEffect } from "react";
import {
  Text,
  View,
  SafeAreaView,
  Pressable,
  ScrollView,
  AccessibilityInfo,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import HighlightSpeech from "@/components/speech/HighlightSpeech";
import { I18nContext } from "@app/_layout";
import {
  GestureDetector,
  Gesture,
  Directions,
} from "react-native-gesture-handler";
import Animated, { SlideInRight, SlideOutLeft } from "react-native-reanimated";
import { fullScreenStyles } from "@styles/FullScreenStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "../styles/ColorTheme";
import { Starred } from "@/customTypes";
import * as Speech from "expo-speech";
import { LanguageContext } from "@context/LanguageContextProvider";

export default function FullScreen() {
  const router = useRouter();
  const { i18n } = useContext(I18nContext);
  const { language } = useContext(LanguageContext);
  const styles = fullScreenStyles();
  const themeColors = colorTheme();

  const [isVoiceOverActive, setIsVoiceOverActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [screenIndex, setScreenIndex] = useState(0);
  const [Simplify, setSimplify] = useState<Starred | null>(null);

  // Retrieve simplifyObject from AsyncStorage
  useEffect(() => {
    const fetchSimplifyObject = async () => {
      try {
        const storedData = await AsyncStorage.getItem("simplifyObject");
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          console.log("✅ Loaded simplifyObject from AsyncStorage:", parsedData);
          setSimplify(parsedData);
        } else {
          console.warn("⚠️ No simplifyObject found in AsyncStorage.");
        }
      } catch (error) {
        console.error("❌ Error loading simplifyObject from AsyncStorage:", error);
      }
    };

    fetchSimplifyObject();
  }, []);

  const onpageSteps = [];

  if (Simplify) {
    if (Simplify.originalText?.text?.trim()) {
      onpageSteps.push({
        title: i18n("original_text"),
        description: Simplify.originalText.text,
        color: Colors.lightBlue,
      });
    }
    if (Simplify.simpleLanguage?.text?.trim()) {
      onpageSteps.push({
        title: i18n("simple_language"),
        description: Simplify.simpleLanguage.text,
        color: Colors.blueGreen,
      });
    }
    if (Simplify.easyLanguage?.text?.trim()) {
      onpageSteps.push({
        title: i18n("easy_language"),
        description: Simplify.easyLanguage.text,
        color: Colors.lightYellow,
      });
    }
    if (Simplify.easyRead?.text?.trim()) {
      onpageSteps.push({
        title: i18n("easy_read"),
        description: Simplify.easyRead.text,
        color: Colors.coolBlue,
      });
    }
  } else {
    console.warn("⚠️ Simplify object is null or invalid.");
  }

  if (onpageSteps.length === 0) {
    onpageSteps.push({
      title: "No Content",
      description: "No data available.",
      color: Colors.midGrey,
    });
    console.warn("⚠️ No valid text found in Simplify object, using fallback content.");
  }

  const data = onpageSteps[screenIndex] || {
    title: "No Content",
    description: "No data available.",
    color: Colors.midGrey,
  };

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      setIsVoiceOverActive(enabled);
    });

    const subscription = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      (enabled) => setIsVoiceOverActive(enabled)
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const togglePlay = () => setIsPlaying(!isPlaying);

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
    Speech.stop();
    setIsPlaying(false);
    if (isFirstScreen) {
      endOnpaging();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };

  const endOnpaging = () => {
    Speech.stop();
    setScreenIndex(0);
    setIsPlaying(false);
    router.back();
  };

  const swipes = Gesture.Simultaneous(
    Gesture.Fling().direction(Directions.LEFT).onEnd(onContinue),
    Gesture.Fling().direction(Directions.RIGHT).onEnd(onBack)
  );

  return (
    <SafeAreaView
      style={[styles.page, { backgroundColor: themeColors.background }]}
      accessible={false}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.stepIndicatorContainer}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={i18n("previous_step")}
          style={styles.prevNextButton}
        >
          <MaterialCommunityIcons name="arrow-left-circle" size={40} color={Colors.lightBlue} />
        </Pressable>

        {onpageSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              { backgroundColor: index === screenIndex ? data.color : Colors.midGrey },
            ]}
          />
        ))}

        <Pressable
          onPress={onContinue}
          accessibilityRole="button"
          accessibilityLabel={i18n("next_step")}
          style={styles.prevNextButton}
        >
          <MaterialCommunityIcons name="arrow-right-circle" size={40} color={Colors.lightBlue} />
        </Pressable>
      </View>

      <GestureDetector gesture={swipes}>
        <View style={styles.pageContent} key={screenIndex}>
          <Animated.Text
            entering={SlideInRight.delay(50)}
            exiting={SlideOutLeft}
            style={[styles.title, { color: data.color }]}
            accessible
            accessibilityLabel={i18n("text_title_accessibility_label", { title: data.title })}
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
              highlightStyle={{ backgroundColor: "#48cee1", fontFamily: "InterSemi" }}
              scroll={false}
            />
          </ScrollView>

          <LinearGradient
            colors={[themeColors.background, Colors.tLightBlue2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.footer}
          >
            <View style={styles.buttonsRow}>
              <Pressable onPress={endOnpaging} accessibilityRole="button">
                <MaterialCommunityIcons name="message-arrow-left-outline" size={48} color={Colors.lightBlue} />
              </Pressable>

              <Pressable onPress={togglePlay} accessibilityRole="button">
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
