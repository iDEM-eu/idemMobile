import React, { useState, useEffect, useRef } from "react";
import { Animated, View, Text } from "react-native";
import { progressBarStyles } from "@styles/ProgressBarStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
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
  //const [animatedValue, setAnimatedValue] = useState(new Animated.Value(0));
  const animatedValue = useRef(new Animated.Value(0)).current;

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

  const styles = progressBarStyles();
  const themeColors = colorTheme();
  return (
    <View style={[styles.progressBarContainer,{backgroundColor:themeColors.card}]}>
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
        <Text style={[styles.text,{color:themeColors.progressBar}]}>Text Difficulty {`${percentage}%`}</Text>
      </View>
    </View>
  );
};

export default AnimatedProgressBar;
