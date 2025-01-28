import {
  Link,
  Stack,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import React, { useContext, useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  Pressable,
  ScrollView,
} from "react-native";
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
import * as Speech from "expo-speech"; // Import Speech to stop it when navigating back
import { LanguageContext } from "@context/LanguageContextProvider"; // Adjust path if necessary
export default function FullScreen() {
  const router = useRouter();
  const item = useLocalSearchParams();
  const { i18n } = useContext(I18nContext); // Localization context
  const { language } = useContext(LanguageContext); // Current language context
  const styles = fullScreenStyles();
  const themeColors = colorTheme();

  let Simplify: Starred | null = null;
  if (typeof item?.simplifyObject === "string" && item?.simplifyObject.length > 0) {
    Simplify = JSON.parse(item.simplifyObject);
  }

  const onpageSteps = []; // Initialize steps
  // Use Simplify as Starred
  if (Simplify) {
    if (Simplify.originalText?.text?.length > 0) {
      onpageSteps.push({
        title: i18n('original_text'),
        description: Simplify.originalText.text,
        color: Colors.lightBlue,
      });
    }
    if (Simplify.simpleLanguage?.text?.length > 0) {
      onpageSteps.push({
        title: i18n('simple_language'),
        description: Simplify.simpleLanguage.text,
        color: Colors.blueGreen,
      });
    }
    if (Simplify.easyLanguage?.text?.length > 0) {
      onpageSteps.push({
        title: i18n('easy_language'),
        description: Simplify.easyLanguage.text,
        color: Colors.lightYellow,
      });
    }
    if (Simplify.easyRead?.text?.length > 0) {
      onpageSteps.push({
        title: i18n("easy_read"),
        description: Simplify.easyRead.text,
        color: Colors.coolBlue,
      });
    }
  }

  const [isPlaying, setIsPlaying] = useState(false);
  const [screenIndex, setScreenIndex] = useState(0);
  const data = onpageSteps[screenIndex];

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
    Speech.stop(); // Stop speech when navigating back
    setIsPlaying(false);
    if (isFirstScreen) {
      endOnpaging();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };

  const endOnpaging = () => {
    Speech.stop(); // Stop speech when ending the on-page flow
    setScreenIndex(0);
    setIsPlaying(false);
    router.back();
  };

  const swipes = Gesture.Simultaneous(
    Gesture.Fling().direction(Directions.LEFT).onEnd(onContinue),
    Gesture.Fling().direction(Directions.RIGHT).onEnd(onBack)
  );

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.stepIndicatorContainer} accessible accessibilityLabel={i18n("step_indicator_accessibility_label")}>
        {onpageSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepIndicator,
              { backgroundColor: index === screenIndex ? data.color : Colors.midGrey },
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
              accessibilityLabel={i18n("highlight_speech_accessibility_label")}
            />
          </ScrollView>
          <LinearGradient
            colors={[themeColors.background, Colors.tLightBlue2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.footer}
            accessible
            accessibilityLabel={i18n("footer_gradient_accessibility_label")}
          >
            <View style={styles.buttonsRow}>
              <Pressable onPress={endOnpaging} accessible accessibilityLabel={i18n("end_onpaging_accessibility_label")}>
                <MaterialCommunityIcons name="message-arrow-left-outline" size={48} color={Colors.lightBlue} />
              </Pressable>
              <Pressable onPress={togglePlay} accessible accessibilityLabel={isPlaying ? i18n("stop_playback") : i18n("start_playback")}>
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
