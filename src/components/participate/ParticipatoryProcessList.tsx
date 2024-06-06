import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { useNavigation, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import FeatherIcon from "@expo/vector-icons/Feather"; // Make sure to import FeatherIcon correctly
import { Ionicons } from "@expo/vector-icons";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import useDecidimData from "@hooks/useDecidimData";
import { participatoryStyles } from "@styles/ParticipatoryStyles";
import { franc } from "franc";
import Colors from "@styles/Colors";

const ParticipatoryProcessList = () => {
  const styles = participatoryStyles();
  const { processes, loading, error, getParticipatoryProcesses } =
    useDecidimData();
  const locale = "es"; // Set the locale to 'es' for now
  const router = useRouter();
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    getParticipatoryProcesses(locale);
  }, []);

  const calculateDaysToGo = (endDate: any) => {
    const end = new Date(endDate);
    const now = new Date();
    const differenceInTime = end.getTime() - now.getTime();
    return Math.ceil(differenceInTime / (1000 * 3600 * 24));
  };

  const sortedProcesses = processes
    .map((process) => ({
      ...process,
      daysToGo: calculateDaysToGo(process.endDate),
    }))
    .sort((a, b) => a.daysToGo - b.daysToGo);

  const navigation = useNavigation<any>();
  const handlePressNav = (item: any) => {
    console.log(" !!!!!!!!!" + item.id);
    navigation.navigate("pages/ParticipatoryItemScreen", {
      id: item.id,
    });
  };
  const removeHtmlTags = (text: any) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };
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
      const translatedTitle = await translateText(text, detectedLang);
      const translatedBody = await translateText(text, detectedLang); // Adjust if body text is different

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedBody,
        },
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSimplify = (id: any, level: any) => {
    const simplifiedTextMap = {
      a1: "Simplified A1 text",
      a2: "Simplified A2 text",
      b1: "Simplified B1 text",
    };
    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: {
        simplifiedTitle: `Simplified ${level} Title`,
        simplifiedBody: simplifiedTextMap[level] || "Simplified text",
      },
    }));
  };

  const renderItem = ({ item }: any) => {
    const translatedItem = translatedItems[item.id] || {};
    const simplifiedItem = simplifiedItems[item.id] || {};
    const title =
      simplifiedItem.simplifiedTitle ||
      translatedItem.translatedTitle ||
      item.translatedTitle;
    const description =
      simplifiedItem.simplifiedBody ||
      translatedItem.translatedBody ||
      item.translatedShortDescription.replace(/<\/?[^>]+(>|$)/g, "");

    return (
      <TouchableOpacity onPress={() => handlePressNav(item)}>
        <View style={styles.itemContainer}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>{title}</Text>
          </View>
          <Text style={styles.daysToGo}>
            {item.daysToGo} days to Participate
          </Text>
          <Text style={styles.itemDescription}>{description}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() =>
                handleTranslate(item.id, item.translatedShortDescription)
              }
            >
              <MaterialIcons name="translate" size={38} color={styles.iconColor.color} />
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
              onPress={() => console.log("Play button pressed")}
            >
              <MaterialIcons name="play-circle" size={38} color={styles.iconColor.color} />
            </TouchableOpacity>
          </View>
          {isTranslating && (
            <View style={styles.activityIndicatorContainer}>
              <ActivityIndicator size="small" color={Colors.lightBlue} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color={Colors.lightBlue} />;
  }

  if (error) {
    return <Text>Error loading data</Text>;
  }

  return (
    <FlatList
      data={sortedProcesses}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContainer}
    />
  );
};


export default ParticipatoryProcessList;
