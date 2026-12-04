import { Stack, useRouter } from "expo-router";
import React, { useContext, useState, useEffect, useMemo } from "react";
import {
  Text,
  View,
  SafeAreaView,
  Pressable,
  ScrollView,
  AccessibilityInfo,
  ActivityIndicator,
  Share,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function FullScreen() {
  const router = useRouter();
  const { i18n } = useContext(I18nContext);
  const { language } = useContext(LanguageContext);
  const styles = fullScreenStyles();
  const themeColors = colorTheme();
  const { bottom } = useSafeAreaInsets();

  const [isVoiceOverActive, setIsVoiceOverActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [screenIndex, setScreenIndex] = useState(0);
  const [Simplify, setSimplify] = useState<Starred | null>(null);
  const [loadingSimplify, setLoadingSimplify] = useState(true);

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
      setLoadingSimplify(false);
    };

    fetchSimplifyObject();
  }, []);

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

  const onpageSteps = useMemo(() => {
    const steps: Array<{ title: string; description: string; color: string }> = [];
    if (Simplify) {
      if (Simplify.originalText?.text?.trim()) {
        steps.push({
          title: i18n("original_text"),
          description: Simplify.originalText.text,
          color: Colors.lightBlue,
        });
      }
      if (Simplify.simpleLanguage?.text?.trim()) {
        steps.push({
          title: i18n("simple_language"),
          description: Simplify.simpleLanguage.text,
          color: Colors.blueGreen,
        });
      }
      if (Simplify.easyLanguage?.text?.trim()) {
        steps.push({
          title: i18n("easy_language"),
          description: Simplify.easyLanguage.text,
          color: Colors.lightYellow,
        });
      }
      if (Simplify.easyRead?.text?.trim()) {
        steps.push({
          title: i18n("easy_read"),
          description: Simplify.easyRead.text,
          color: Colors.coolBlue,
        });
      }
    }
    if (steps.length === 0) {
      steps.push({
        title: "No Content",
        description: "No data available.",
        color: Colors.midGrey,
      });
    }
    return steps;
  }, [Simplify, i18n]);

  const data = onpageSteps[screenIndex] || onpageSteps[0];

  if (loadingSimplify) {
    return (
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background, justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={Colors.lightBlue} />
      </SafeAreaView>
    );
  }

  if (!Simplify || onpageSteps.length === 0) {
    return (
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background, justifyContent: "center" }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={[styles.title, { color: Colors.midGrey }]}>{i18n("no_texts") || "No content available"}</Text>
        <Pressable onPress={router.back} style={{ marginTop: 20, alignSelf: "center" }}>
          <MaterialCommunityIcons name="arrow-left-circle" size={48} color={Colors.lightBlue} />
        </Pressable>
      </SafeAreaView>
    );
  }

  const togglePlay = () => setIsPlaying(!isPlaying);

  const onShare = async () => {
    try {
      await Share.share({ message: data.description });
    } catch (error) {
      console.error("❌ Error sharing full-screen text:", error);
    }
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
          <View style={styles.contentBody}>
            <Animated.Text
              entering={SlideInRight.delay(50)}
              exiting={SlideOutLeft}
              style={[styles.title, { color: data.color }]}
              accessible
              accessibilityLabel={i18n("text_title_accessibility_label", { title: data.title })}
            >
              {data.title}
            </Animated.Text>

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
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
          </View>

          <LinearGradient
            colors={[themeColors.background, Colors.tLightBlue2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[styles.footer, { paddingBottom: 24 + bottom }]}
          >
            <View style={styles.buttonsRow}>
              <Pressable onPress={endOnpaging} accessibilityRole="button">
                <MaterialCommunityIcons name="message-arrow-left-outline" size={42} color={Colors.lightBlue} />
              </Pressable>

              <Pressable onPress={onShare} accessibilityRole="button" accessibilityLabel={i18n("sharebutton")}>
                <MaterialCommunityIcons name="share-variant-outline" size={42} color={Colors.lightBlue} />
              </Pressable>

              <Pressable onPress={togglePlay} accessibilityRole="button">
                {isPlaying ? (
                  <FontAwesome5 name="stop-circle" size={42} color={Colors.lightBlue} />
                ) : (
                  <FontAwesome5 name="play-circle" size={42} color={Colors.lightBlue} />
                )}
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </GestureDetector>
    </SafeAreaView>
  );
}
