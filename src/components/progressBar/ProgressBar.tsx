import React, { useState, useEffect } from 'react';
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
  const [animatedValue, setAnimatedValue] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: percentage / 100, // Normalizar el valor al rango 0-1
      duration,
      useNativeDriver: true,
    }).start();
  }, [percentage, duration]);

  const getBackgroundColor = (): string => {
    const index = Math.min(Math.floor(percentage / 33), colors.length - 1);
    return colors[index];
  };

  return (
    <View style={styles.progressBarContainer}>
      <View style={styles.textContainer}>
        <Text style={styles.text}> Text Difficulty {`${percentage}%`}</Text>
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

const styles = StyleSheet.create({
  progressBarContainer: {
    //width: '100%',
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    overflow: 'hidden',
    margin: 10,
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
    zIndex: 1,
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
