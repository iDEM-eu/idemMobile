import { View, Text, StyleSheet, Dimensions } from "react-native";
import LottieView from "lottie-react-native";
import { useRef, useState, useEffect } from "react";
import Animated, { FadeIn, FadeOut, ZoomOut } from "react-native-reanimated";
import { I18n } from "i18n-js";
import translations from "@utils/translations"; // Import local translations
import React from "react";
import { getLocales } from "expo-localization";

const { width, height } = Dimensions.get("window");

// ✅ Get the system language from the device
const systemLocale = getLocales()[0]?.languageCode || "en";

// ✅ Create a local i18n instance for translations
const i18nInstance = new I18n(translations);
i18nInstance.locale = systemLocale; // ✅ Set locale dynamically based on system


const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);

const AnimatedSplashScreen = ({ onAnimationFinish }: { onAnimationFinish?: () => void }) => {
  const animation = useRef<LottieView>(null);
  const [showText, setShowText] = useState(false);

  // ✅ Use `useEffect` to trigger text at 50% animation completion
  useEffect(() => {
    const textTimer = setTimeout(() => {
      setShowText(true);
    }, 1500); // ⏳ Adjust timing to match half of the animation duration

    return () => clearTimeout(textTimer);
  }, []);

  return (
    <View style={styles.container}>
      {/* ✅ Welcome Text Positioned Above the Animation */}
      {showText && (
        <Animated.View
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(500)}
          style={styles.welcomeTextContainer}
        >
          <Text style={styles.welcomeText}>{i18nInstance.t("welcome_title")}</Text>
        </Animated.View>
      )}

      {/* Lottie Animation */}
      <AnimatedLottieView
        exiting={ZoomOut}
        ref={animation}
        speed={1.2}
        loop={false}
        autoPlay
        style={styles.lottie}
        source={require("@assets/lottie/idemnewlogo.json")}
        onAnimationFinish={() => {
          setTimeout(() => {
            onAnimationFinish && onAnimationFinish();
          }, 2000);
        }}
      />

      {/* ✅ Description Text Positioned Below the Animation */}
      {showText && (
        <Animated.View
          style={styles.textContainer}
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(500)}
        >
          <Text style={styles.splashText}>{i18nInstance.t("welcome_message")}</Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    width: "100%",
    height: "100%",
  },
  welcomeTextContainer: {
    position: "absolute",
    top: height * 0.15, // ✅ Positioned above animation
    width: "100%",
    alignItems: "center",
  },
  welcomeText: {
    fontSize: 48,
    fontWeight: "bold",
    textAlign: "center",
    color: "#333",
    fontFamily: "InterBold",
  },
  lottie: {
    width: width * 0.6,
    height: height * 0.35,
    position: "absolute",
    top: height * 0.35,
  },
  textContainer: {
    position: "absolute",
    bottom: height * 0.12, // ✅ Positioned below animation
    width: "90%",
    alignItems: "center",
  },
  splashText: {
    fontSize: 18,
    textAlign: "center",
    color: "#333",
    fontFamily: "InterSemi",
  },
});

export default AnimatedSplashScreen;
