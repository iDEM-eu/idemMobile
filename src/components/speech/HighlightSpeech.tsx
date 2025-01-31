/*import React, { useEffect, useRef, useState, useContext } from "react";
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
  const [voicesReady, setVoicesReady] = useState(false);
  // Fetch available voices on component mount
  useEffect(() => {
    const fetchVoices = async (retryCount = 3) => {
      try {
        console.log("Fetching available voices...");
        Speech.getAvailableVoicesAsync().then((voices) => {
        console.log("Available voices (immediate check):", voices);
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
  
    // Ensure availableVoices is defined and has elements before proceeding
    if (!availableVoices || availableVoices.length === 0) {
      console.warn("Voices not loaded yet. Returning 'en-US'.");
      return "en-US"; // Return default if voices are not ready
    }
  
    console.log("Available voices:", availableVoices.map(v => v.language));
  
    // Find the first matching voice
    const matchingVoice = availableVoices.find((voice) =>
      voice.language.startsWith(language)
    );
  
    if (matchingVoice) {
      console.log("Matching voice found:", matchingVoice.language);
      return matchingVoice.language;
    }
  
    console.warn(`No matching voice found for language '${language}'. Falling back.`);
  
    // Handle Catalan (`ca`) explicitly by mapping it to `es-ES`
    if (language === "ca") return "es-ES";
  
    // General fallback to `en-US`
    return "en-US";
  };
  
  

  useEffect(() => {
    console.log("Updated available voices:", availableVoices);
  }, [availableVoices]);
// Ensure voices are available before proceeding
useEffect(() => {
  if (availableVoices.length > 0) {
    setVoicesReady(true);
  }
}, [availableVoices]); // Run when availableVoices changes

useEffect(() => {
  if (isPlaying) {
    // Wait for voices to be fully available before proceeding
    if (!availableVoices || availableVoices.length === 0) {
      console.warn("Voices not ready yet. Skipping speech playback.");
      onStop();
      return;
    }

    const selectedVoice = getSystemLanguageVoice(); // Call it after checking voices are loaded

    const options = {
      onDone: handleSpeechDone,
      onError: handleSpeechError,
      onBoundary: handleBoundary,
      language: selectedVoice, // Use the selected voice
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
}, [isPlaying, text, availableVoices]); // Keep availableVoices as a dependency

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

export default HighlightSpeech;*/
import React, { useEffect, useRef, useState, useContext } from "react";
import { Text, View, TextStyle, StyleSheet, ScrollView } from "react-native";
import { useSpeech } from "@context/SpeechProvider"; // ✅ Import Speech Provider
import { LanguageContext } from "@context/LanguageContextProvider";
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
  const { language } = useContext(LanguageContext);
  const { speak, stop, isSpeaking } = useSpeech(); // ✅ Use Speech Provider
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentPosition, setCurrentPosition] = useState(0);
  const scrollToEndRef = useRef(false);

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

  const handleSpeechDone = () => {
    console.log("✅ Speech has finished");
    onStop(); // ✅ Ensure icon updates after speech ends
  };

  useEffect(() => {
    if (isPlaying) {
      console.log("🎤 Starting speech playback...");
      onStart();

      speak(text, language, handleSpeechDone, handleBoundary); // ✅ No `.then()`
    } else {
      console.log("⏹ Stopping speech...");
      stop();
    }
  }, [isPlaying, text, language]);

  const renderText = () => {
    if (!highlightSection) return <Text style={textStyle}>{text}</Text>;

    const before = text.substring(0, highlightSection.from);
    const highlight = text.substring(highlightSection.from, highlightSection.to);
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
      {scroll ? (
        <ScrollView style={styles.container} ref={scrollViewRef}>{renderText()}</ScrollView>
      ) : (
        <View style={styles.container}>{renderText()}</View>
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





