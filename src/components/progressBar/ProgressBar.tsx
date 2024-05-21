import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Text } from 'react-native';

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
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarBackground}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              backgroundColor: getBackgroundColor(),
              width: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.text}>Text Difficulty {`${percentage}%`}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  progressBarContainer: {
    width: '90%',
    height: 20,
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    overflow: 'hidden',
    marginVertical: 10,
    position: 'relative', // Ensure the container is positioned relative
  },
  progressBarBackground: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  textContainer: {
    position: 'absolute',
    zIndex: 1, // Ensure the text container has a higher zIndex
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#424242',
  },
});

export default AnimatedProgressBar;
