import React, { useEffect, useRef, useState, useContext } from "react";
import { Text, View, TextStyle, StyleSheet, ScrollView } from "react-native";
import * as Speech from "expo-speech";
import { colorTheme } from "@styles/ColorTheme";
import { LanguageContext } from '@context/LanguageContextProvider'; // Adjust the path as needed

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
  const { language } = useContext(LanguageContext); // Access the current language from context
  const [availableVoices, setAvailableVoices] = useState<Speech.Voice[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentPosition, setCurrentPosition] = useState(0);
  const scrollToEndRef = useRef(false); // Ref to track if we've scrolled to end

  // Fetch available voices on component mount
  useEffect(() => {
    const fetchVoices = async (retryCount = 3) => {
      try {
        console.log("Fetching available voices...");
        Speech.getAvailableVoicesAsync().then((voices) => {
          //console.log("Available voices (immediate check):", voices);
        });
        
        const voices = await Speech.getAvailableVoicesAsync();
  
        if (voices.length === 0 && retryCount > 0) {
          console.warn("No voices available, retrying...");
          setTimeout(() => fetchVoices(retryCount - 1), 1000); // Retry after 1 second
          return;
        }
  
        if (voices.length === 0) {
          console.warn("No voices available after retries. Falling back to default.");
        }
  
        setAvailableVoices(voices);
       // console.log("Available voices fetched:", voices);
      } catch (error) {
        console.error("Error fetching available voices:", error);
      }
    };
  
    fetchVoices();
  }, []); // Only fetch voices once when the component mounts
  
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

    if (event.charIndex > text.length / 2 && !scrollToEndRef.current) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
      scrollToEndRef.current = true;
    }
  };

  const getSystemLanguageVoice = (): string => {
    console.log("Current language:", language);

    // Ensure availableVoices is populated before attempting to match
    if (availableVoices.length === 0) {
      console.warn("No available voices found yet. Falling back to en-US.");
      return "en-US"; // Fallback if voices are not loaded
    }

    // Find the first matching voice
    const matchingVoice = availableVoices.find((voice) =>
      voice.language.startsWith(language)
    );

    if (matchingVoice) {
      console.log("Matching voice found:", matchingVoice);
      return matchingVoice.language;
    } else {
      console.warn(`No matching voice for language ${language}. Falling back to en-US.`);
      return "en-US"; // Fallback if no matching voice is found
    }
  };

  useEffect(() => {
    if (isPlaying) {
      if (availableVoices.length === 0) {
        console.warn("Voices not ready yet. Skipping speech playback.");
        onStop();
        return;
      }

      const options = {
        onDone: handleSpeechDone,
        onError: handleSpeechError,
        onBoundary: handleBoundary,
        language: getSystemLanguageVoice(), // Dynamically set the language
      };

      console.log("Speech options:", JSON.stringify(options, null, 2));
      Speech.speak(text, options);

      setCurrentPosition(0);
      scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
      scrollToEndRef.current = false;

      onStart();
    } else {
      Speech.stop();
    }
  }, [isPlaying, text, availableVoices]); // Add availableVoices as a dependency

  const renderText = () => {
    if (!highlightSection) return <Text style={textStyle}>{text}</Text>;

    const before = text.substring(0, highlightSection.from);
    const highlight = text.substring(
      highlightSection.from,
      highlightSection.to
    );
    const after = text.substring(highlightSection.to);

    return (
      <Text style={[textStyle, { color: themeColors.text }]}>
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
    flex: 1,
  },
});

export default HighlightSpeech;
