import React, { useEffect, useState, useCallback, useContext } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView, StatusBar, Image } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import useDecidimData from '@hooks/useDecidimData';
import FeatherIcon from '@expo/vector-icons/Feather';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import Colors from '@styles/Colors';
import Constants from 'expo-constants';
import { MaterialIcons } from '@expo/vector-icons';
import uuid from 'react-native-uuid';
import { useSpeech } from "@context/SpeechProvider"; // Import SpeechProvider hook
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import bannerImage from '@assets/images/bannerlogo.png';

import { colorTheme } from "@styles/ColorTheme";
import { participatoryItemStyles } from '@styles/ParticipatoryItemStyles';
import { useLanguageService } from '@hooks/useLanguageService';
import { LanguageContext } from "@context/LanguageContextProvider";
import { I18nContext } from "@app/_layout";
const languages = [
  { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
  { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
  { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
];

const ParticipatoryItemScreen = () => {
  const navigation = useNavigation();
  const { id } = useLocalSearchParams();
  const { components, loading, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const { i18n } = useContext(I18nContext) || {} as I18nType; // Multilingual integration
  const { speak, stop, isSpeaking } = useSpeech(); // Use SpeechProvider
  const themeColors = colorTheme();
  const [selectedNode, setSelectedNode] = useState(null);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [lastActionItems, setLastActionItems] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const [newComment, setNewComment] = useState("");
  const [localComponents, setLocalComponents] = useState([]);

  const { isTranslating, isSimplifying, detectLanguage, handleTranslate, handleSimplify, simplify } = useLanguageService();

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const styles = participatoryItemStyles();
  const { language } = useContext(LanguageContext);
  useEffect(() => {
    if (id) {
      getParticipatoryProcessComponents(id);
    }
  }, [id]);

  useEffect(() => {
    if (components.length > 0) {
      setLocalComponents(components);
    }
  }, [components]);

  useFocusEffect(
    useCallback(() => {
      if (id) {
        getParticipatoryProcessComponents(id);
      }
    }, [id])
  );

  const handlePressComments = (node) => {
 
    navigation.navigate('pages/ParticipatoryCommentScreen', { id, itemId: node.id });
  };

  const handlePublish = (node) => {
    console.log('particpiate');
    stop();
    setSelectedNode(node);
    router.push({
      pathname: "/pages/IdemToolsScreen",
      params: {id,
        itemId: node.id
      },  
    });
  };
/*
  const handlePlayStop = (textToSpeak) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      const options = { onDone: () => setIsPlaying(false), language: "en-US" };
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);*/

const handlePlayStop = (textToSpeak, description) => {
    // Detect language based on the description
    const detectedLang = detectLanguage(description);
    
    // Log detected language
    console.log("🎤 Detected Language:", detectedLang);
  
    // Map detectedLang to a valid language code
    const languageCode = languages.find(lang => lang.id === detectedLang)?.value || "en"; // Default to English
  
    // Log what will be set in the provider
    console.log("🔄 Setting language in SpeechProvider:", languageCode);
  
    // Set the language in the SpeechProvider
    //setCurrentLanguage(languageCode);
  
    if (isSpeaking) {
      stop();
    } else {
      speak(textToSpeak, languageCode);
    }
  };
  const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, "");

  const renderItem = ({ item }) => {
    const node = item.node;
    const translatedItem = translatedItems[node.id] || {};
    const simplifiedItem = simplifiedItems[node.id] || {};
    const title =
      simplifiedItem.simplifiedTitle ||
      translatedItem.translatedTitle ||
      removeHtmlTags(node?.title?.translations?.[0]?.text) ||
      "No title available";
    const description =
      simplifiedItem.simplifiedBody ||
      translatedItem.translatedBody ||
      removeHtmlTags(node?.body?.translations?.[0]?.text) ||
      "No description available";
    const commentCount = node?.comments?.length || 0;

    const detectedLanguage = detectLanguage(description);
    const languagefind = languages.find(lang => lang.id === detectedLanguage);

    return (
      <View style={[styles.itemContainer,{backgroundColor:themeColors.card}]}>
        <View style={styles.itemHeader}>
          <Text style={[styles.itemTitle,{color:themeColors.text}]}>{title}</Text>
          {languagefind && <Image source={{ uri: languagefind.flag }} style={styles.flagIcon} />}
        </View>
        <Text style={[styles.itemDescription,{color:themeColors.partText}]}>{description}</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handleTranslate(node.id, title, description, setTranslatedItems,language)}accessibilityRole="button" accessibilityLabel={i18n("translate_text")}
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(node.id, 'b1', description, setSimplifiedItems)}
              accessibilityLabel={i18n("b1button")}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(node.id, 'a2', description, setSimplifiedItems)}
              accessibilityLabel={i18n("a2button")}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(node.id, 'a1', description, setSimplifiedItems)}
              accessibilityLabel={i18n("a1button")}
            />
          </View>
         {/* Pass detected language */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handlePlayStop(`${title}. ${description}`, description)}accessibilityLabel={i18n("start_playback")}
          >
            <MaterialIcons name={isSpeaking ? "stop-circle" : "play-circle"} size={38} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        <View style={styles.footerContainer}>
          <TouchableOpacity onPress={() => handlePressComments(node)}>
            <Text style={styles.commentButton}   accessibilityRole="button" accessibilityLabel={`${i18n("comments")}: ${commentCount}`} // Corrected interpolation
            >{i18n("comments")}: {commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.publishButton} onPress={() => handlePublish(node)}accessibilityRole="button" accessibilityLabel={i18n("publish")}>
            <Text style={styles.publishButtonText}>{i18n("participate")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container,{backgroundColor:themeColors.background}]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header,{backgroundColor:themeColors.card}]}>
        <TouchableOpacity onPress={() =>   {stop(); navigation.goBack();}} style={styles.backButton} accessibilityRole="button" accessibilityLabel={i18n("back")}>
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={[styles.headerTitle,{color:themeColors.text}]}>Let's Participate</Text>
        </View>
      </View>
      <FlatList
        data={localComponents[0]?.proposals?.edges || []}
        keyExtractor={(item) => item.node.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
      {(loading || isSimplifying || isTranslating) && (
        <View style={styles.activityIndicatorOverlay}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
    </SafeAreaView>
  );
};


export default ParticipatoryItemScreen;
