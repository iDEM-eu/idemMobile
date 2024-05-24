import React, { useState, useEffect } from 'react';
import { Animated, View, Text } from 'react-native';
import { progressBarStyles } from '@styles/ProgressBarStyles';

interface ProgressBarProps {
  percentage: number;
  colors: string[];
  duration?: number;
}

const AnimatedProgressBar: React.FC<ProgressBarProps> = ({ percentage, colors,duration = 1000,}) => {
  const [animatedValue, setAnimatedValue] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: percentage / 100, // Normalizar el valor al rango 0-1
      duration,
      useNativeDriver: true,
    }).start();
  }, [percentage, duration]);

  const getBackgroundColor = (): string => {
    const index = Math.min(Math.floor(percentage / 25), colors.length - 1);
    return colors[index];
  };

  const styles = progressBarStyles();

  return (
    <View style={styles.progressBarContainer}>
      <View style={styles.textContainer}>
        <Text style={styles.text}>{`${percentage}%`}</Text>
      </View>
      <View style={styles.progressBarBackground}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              backgroundColor: getBackgroundColor(),
              transform: [{ translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [-365, 0],
              }) }],
            },
          ]}
        />
      </View>
    </View>
  );
};


export default AnimatedProgressBar;
