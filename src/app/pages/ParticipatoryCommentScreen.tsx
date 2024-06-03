import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Stack, useLocalSearchParams, useNavigation } from "expo-router";
import { participatoryCommentStyles } from "@styles/ParticipatoryCommentStyles";
import { MaterialIcons } from "@expo/vector-icons";
import FeatherIcon from "@expo/vector-icons/Feather";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import { franc } from "franc";
import * as Speech from "expo-speech";

const ParticipatoryCommentScreen = () => {
  const navigation = useNavigation();
  const { proposal: proposalJson } = useLocalSearchParams();
  const proposal = JSON.parse(proposalJson);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const removeHtmlTags = (text: any) =>
    text ? text.replace(/<\/?[^>]+(>|$)/g, "") : "";

  const translateText = async (text: any, languageFrom: any) => {
    try {
      text = removeHtmlTags(text);
      console.log("Translating text:", text, "Language:", languageFrom);

      const blockSize = 500;
      const textBlocks = [];

      // Split the text into blocks of less than 500 characters
      for (let i = 0; i < text.length; i += blockSize) {
        textBlocks.push(text.substring(i, i + blockSize));
      }

      const translatedBlocks = await Promise.all(
        textBlocks.map(async (block) => {
          const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${languageFrom}|en`;
          const response = await fetch(apiUrl);
          const data = await response.json();
          const translatedBlock = data.responseData.translatedText;
          console.log(
            `Translated block: "${block}" from ${languageFrom} to "${translatedBlock}"`
          );
          return translatedBlock;
        })
      );

      const translatedText = translatedBlocks.join(" ");
      console.log(`Reconstructed translated text: "${translatedText}"`);
      return translatedText;
    } catch (error) {
      console.error("Translation error:", error);
      return text; // Fallback to original text if translation fails
    }
  };

  const handleTranslate = async (id: any, text: any) => {
    setIsTranslating(true);
    const langCode = franc(text);
    console.log("Detected language code:", langCode);

    const languageMapping = {
      cat: "ca",
      spa: "es",
      eng: "en",
      // Add other languages as necessary
    };

    const detectedLang = languageMapping[langCode] || "en";

    try {
      const translatedText = await translateText(text, detectedLang);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: translatedText,
      }));

      setComments((prevComments: any) =>
        prevComments.map((comment: any) =>
          comment.id === id ? { ...comment, body: translatedText } : comment
        )
      );
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSimplify = (id: any, level: any) => {
    setIsSimplifying(true);
    const simplifiedTextMap = {
      a1: "Simplified A1 text",
      a2: "Simplified A2 text",
      b1: "Simplified B1 text",
    };

    const simplifiedText = simplifiedTextMap[level] || "Simplified text";

    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: simplifiedText,
    }));

    setComments((prevComments: any) =>
      prevComments.map((comment: any) =>
        comment.id === id ? { ...comment, body: simplifiedText } : comment
      )
    );

    setIsSimplifying(false);
  };

  const handleSpeechDone = () => {
    setIsPlaying(false);
  };

  const handleSpeechError = (error: any) => {
    console.error("Speech error:", error);
    setIsPlaying(false);
  };

  const handlePlayStop = (textToSpeak: any) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying && currentTextToSpeak) {
      const options = {
        onDone: handleSpeechDone,
        onError: handleSpeechError,
        language: "en-US",
      };
      console.log("Speaking:", currentTextToSpeak);
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);

  const sortedComments = proposal.comments.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const renderComment = ({ item }) => {
    const translatedText = translatedItems[item.id];
    const simplifiedText = simplifiedItems[item.id];
    const displayText =
      translatedText || simplifiedText || removeHtmlTags(item.body);

    return (
      <View style={styles.commentContainer}>
        <Text style={styles.commentBody}>{displayText}</Text>
        <Text style={styles.commentDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handleTranslate(item.id, item.body)}
          >
            <MaterialIcons name="translate" size={24} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(item.id, "b1")}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(item.id, "a2")}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(item.id, "a1")}
            />
          </View>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handlePlayStop(displayText)}
          >
            <MaterialIcons
              name={isPlaying ? "stop-circle" : "play-circle"}
              size={24}
              color="black"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const title =
    simplifiedItems[proposal.id]?.title ||
    translatedItems[proposal.id]?.title ||
    removeHtmlTags(proposal.title.translations[0].text);
  const description =
    simplifiedItems[proposal.id]?.description ||
    translatedItems[proposal.id]?.description ||
    removeHtmlTags(proposal.body.translations[0].text);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Comments</Text>
        </View>
      </View>
      <View style={styles.titleBubble}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() =>
              handleTranslate(proposal.id, `${title} ${description}`)
            }
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(proposal.id, "b1")}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(proposal.id, "a2")}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(proposal.id, "a1")}
            />
          </View>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handlePlayStop(`${title}. ${description}`)}
          >
            <MaterialIcons
              name={isPlaying ? "stop-circle" : "play-circle"}
              size={38}
              color="black"
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={sortedComments}
        keyExtractor={(item) => item.id}
        renderItem={renderComment}
        contentContainerStyle={styles.listContainer}
      />

      <View style={styles.footerContainer}>
        <TouchableOpacity
          style={styles.publishButton}
          onPress={() => console.log("Publish pressed")}
        >
          <Text style={styles.publishButtonText}>Publish</Text>
        </TouchableOpacity>
      </View>

      {(isTranslating || isSimplifying) && (
        <View style={styles.activityIndicatorContainer}>
          <ActivityIndicator size="small" color="#48cee1" />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = participatoryCommentStyles();

export default ParticipatoryCommentScreen;
