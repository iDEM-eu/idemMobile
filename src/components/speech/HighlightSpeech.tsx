import React, { useEffect, useRef, useState } from "react";
import { Text, View, TextStyle, StyleSheet, ScrollView } from "react-native";
import * as Speech from "expo-speech";
import { colorTheme } from "@styles/ColorTheme";
interface SpeechComponentProps {
  text: string;
  isPlaying: boolean;
  onStart: () => void;
  onStop: () => void;
  textStyle?: TextStyle;
  highlightStyle: TextStyle;
  scroll: boolean;
}
type HighLightSec = {
  from: number;
  to: number;
} | null;
const HighlightSpeech: React.FC<SpeechComponentProps> = ({
  text,
  isPlaying,
  onStart,
  onStop,
  textStyle,
  highlightStyle,
  scroll,
}) => {
  const [highlightSection, setHighlightSection] = useState<HighLightSec>({
    from: 0,
    to: 0,
  });
  const themeColors = colorTheme();
  // Correctly typing the ref as a ScrollView
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentPosition, setCurrentPosition] = useState(0);
  const scrollToEndRef = useRef(false); // Ref to track if we've scrolled to end

  useEffect(() => {
    if (isPlaying && scrollViewRef.current) {
      // Properly typed, should not throw a TypeScript error
      //scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [isPlaying, text]);

  const handleSpeechDone = () => {
    onStop();
    console.log("Speech has finished");
  };

  const handleSpeechError = (error: any) => {
    console.error("Error during speech", error);
    onStop();
  };

  const handleBoundary = (event: any) => {
    if (event && event.charIndex >= 0 && event.charLength > 0) {
      setHighlightSection({
        from: event.charIndex,
        to: event.charIndex + event.charLength,
      });
    }
    setCurrentPosition(event.charIndex);
    // Check if we've reached halfway through the text
    if (event.charIndex > text.length / 2 && !scrollToEndRef.current) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
      scrollToEndRef.current = true; // Set the flag to prevent further scrolling
      console.log(
        "Scrolltoend " +
          scrollToEndRef.current +
          " " +
          event.charIndex +
          " " +
          text.length
      );
    }
  };

  useEffect(() => {
    if (isPlaying) {
      const options = {
        onDone: handleSpeechDone,
        onError: handleSpeechError,
        onBoundary: handleBoundary,
        language: "en-US",
      };
      Speech.speak(text, options);
      setCurrentPosition(0);
      scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
      scrollToEndRef.current = false; // Reset scrollToEnd flag when speech starts

      onStart();
    } else {
      Speech.stop();
    }
  }, [isPlaying, text]);

  const renderText = () => {
    if (!highlightSection) return <Text style={textStyle}>{text}</Text>;

    const before = text.substring(0, highlightSection.from);
    const highlight = text.substring(
      highlightSection.from,
      highlightSection.to
    );
    const after = text.substring(highlightSection.to);

    return (
      <Text style={[textStyle,{color:themeColors.text}]}>
        {before}
        <Text style={highlightStyle}>{highlight}</Text>
        {after}
      </Text>
    );
  };

  return (
    <>
      {scroll === false ? (
        <View style={styles.container}>{renderText()}</View>
      ) : (
        <ScrollView style={styles.container} ref={scrollViewRef}>
          {renderText()}
        </ScrollView>
      )}
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    // Adjust the container styling to allow for content size changes
    flex: 1,
  },
  // Add other styles as needed
});
export default HighlightSpeech;
