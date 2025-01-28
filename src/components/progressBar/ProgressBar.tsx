import React, { useState, useEffect, useRef, useContext } from "react";
import { Animated, View, Text } from "react-native";
import { progressBarStyles } from "@styles/ProgressBarStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import { I18nContext } from "@app/_layout"; // Import translation context

interface ProgressBarProps {
  percentage: number;
  colors: string[];
  duration?: number;
}

const AnimatedProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  colors,
  duration = 1000,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const { i18n } = useContext(I18nContext); // Use i18n for translations
  const styles = progressBarStyles();
  const themeColors = colorTheme();

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: percentage / 100, // Normalize the value to range 0-1
      duration,
      useNativeDriver: false,
    }).start();
  }, [percentage, duration, animatedValue]);

  const getBackgroundColor = (): string => {
    const index = Math.min(Math.floor(percentage / 33), colors.length - 1);
    return colors[index];
  };

  return (
    <View 
      style={[styles.progressBarContainer, { backgroundColor: themeColors.card }]}
      accessible
      accessibilityLabel={i18n("progress_bar_accessibility_label")} // Accessibility label
      accessibilityValue={{ text: `${percentage}%` }} // Show current progress percentage
    >
      <View style={styles.progressBarBackground}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              backgroundColor: getBackgroundColor(),
              width: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.text, { color: themeColors.progressBar }]}>
          {i18n("text_difficulty_label", { percentage })} {/* Translated label */}
        </Text>
      </View>
    </View>
  );
};

export default AnimatedProgressBar;
