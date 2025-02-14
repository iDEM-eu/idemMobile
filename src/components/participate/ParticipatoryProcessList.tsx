/*import React, { useContext, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Image, Alert } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import itFlag from '@assets/flags/it.png';
import deFlag from '@assets/flags/de.png';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '@styles/SubscriptionStyles';
import { franc } from 'franc';
import * as Speech from 'expo-speech';
//import { useCapitoService } from '@hooks/useCapitoService';
import { useLanguageService } from "@hooks/useLanguageService";
import { colorTheme } from "@styles/ColorTheme";
import { LanguageContext } from "@context/LanguageContextProvider"; // Adjust path if necessary
import { I18nContext } from "@app/_layout"; // Import the I18n context for localization
const languages = [
  { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
  { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
  { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
  { id: 'it', value: 'it', label: 'Italian', flag: Image.resolveAssetSource(itFlag).uri },
  { id: 'de', value: 'de', label: 'German', flag: Image.resolveAssetSource(deFlag).uri },
];

const detectLanguage = (text) => {
  const langCode = franc(text);
  const languageMapping = {
    'cat': 'ca',
    'spa': 'es',
    'eng': 'en',
    'deu': 'de',
    'ita': 'it'
  };
  return languageMapping[langCode] || 'und';
};

const ParticipatoryProcessList = () => {
  const { processes, loading, error, getParticipatoryProcesses } = useDecidimData();
  //const { capitoSimplify } = useCapitoService();
  const { simplify, calculateTtlScore } = useLanguageService();
  const locale = 'ca'; // Set the locale to 'ca' for now
  const router = useRouter();
  const { language } = useContext(LanguageContext); // Current language context
  const { i18n } = useContext(I18nContext); // Multilingual context
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const themeColors = colorTheme();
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
  const handlePressNav = (item) => {
    navigation.navigate('pages/ParticipatoryItemScreen', {
      id: item.id
    });
    //router.push({ pathname: '/pages/ParticipatoryItemScreen', params: { id: item.id } });
  };

  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };

  const translateText = async (text, languageFrom) => {
    try {
      text = removeHtmlTags(text);
      const blockSize = 500;
      const textBlocks = [];

      for (let i = 0; i < text.length; i += blockSize) {
        textBlocks.push(text.substring(i, i + blockSize));
      }
      const translatedBlocks = await Promise.all(
        textBlocks.map(async (block) => {
          const defaultLanguageTo = 'en'; // Default target language if not set in context
          const languageToUse = language || defaultLanguageTo; // Target language from your context, fallback to English if not available
      
          const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${languageFrom}|${languageToUse}`; // Translate from languageFrom to languageTo
          const response = await fetch(apiUrl);
          const data = await response.json();
          return data.responseData.translatedText;
        })
      );

      return translatedBlocks.join(' ');

    } catch (error) {
      return text; // Fallback to original text if translation fails
    }
  };

  const handleTranslate = async (id, title, description) => {
    setIsTranslating(true);
    const langCodeTitle = franc(title);
    const langCodeDescription = franc(description);

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en'
    };

    const detectedLangTitle = languageMapping[langCodeTitle] || 'en';
    const detectedLangDescription = languageMapping[langCodeDescription] || 'en';

    try {
      const translatedTitle = await translateText(title, detectedLangTitle);
      const translatedDescription = await translateText(description, detectedLangDescription);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedDescription
        }
      }));
    } catch (error) {
    } finally {
      setIsTranslating(false);
    }
  };

  const simplifyText = async (text, proficiency) => {
    setIsSimplifying(true);
    const detectedLanguage = detectLanguage(text);
   // if (detectedLanguage === 'ca') {
   //   Alert.alert('Language Not Supported', 'Please translate to English or Spanish first, then simplify.');
   //   setIsSimplifying(false);
   //   return;
   // }

    try {
     // const result = await capitoSimplify(text, language, proficiency);
      const result = await simplify(text, detectedLanguage, proficiency);
      return result;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return text;
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleSimplify = async (id, level, description) => {
    const simplifiedText = await simplifyText(removeHtmlTags(description), level);
    const detectedLangDescription = detectLanguage(description);
    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: {
        simplifiedDescription: simplifiedText,
        language: detectedLangDescription,
      }
    }));
  };

  const handleSpeechDone = () => {
    setIsPlaying(false);
  };

  const handleSpeechError = (error) => {
    setIsPlaying(false);
  };

  const handlePlayStop = (textToSpeak) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      const options = {
        onDone: handleSpeechDone,
        onError: handleSpeechError,
        language: 'en-US'
      };
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);

  const renderItem = ({ item }) => {
    const translatedItem = translatedItems[item.id] || {};
    const simplifiedItem = simplifiedItems[item.id] || {};
    const title = simplifiedItem.simplifiedTitle || translatedItem.translatedTitle || item.translatedTitle;
    const description = simplifiedItem.simplifiedDescription || translatedItem.translatedDescription || item.translatedShortDescription.replace(/<\/?[^>]+(>|$)/g, "");

    const detectedLangDescription = simplifiedItem.language || detectLanguage(description);
   // console.log(detectedLangDescription);
    const language = languages.find(lang => lang.id === detectedLangDescription);



    return (
      <TouchableOpacity onPress={() => handlePressNav(item)}>
          <View style={[styles.itemContainer,{backgroundColor:themeColors.card}]}>
          <View style={styles.itemHeader}>
            <Text  style={[styles.itemTitle,{color:themeColors.text}]}>{title}</Text>
            {language && <Image source={{ uri: language.flag }} style={styles.flagIcon} />}
          </View>
          <Text style={styles.daysToGo}>
            {item.daysToGo} {i18n('days_to_participate')}
          </Text>
          <Text style={[styles.itemDescription,{color:themeColors.text}]}>{description}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.iconButton} onPress={() => handleTranslate(item.id, item.translatedTitle, item.translatedShortDescription)}>
              <MaterialIcons name="translate" size={38} color="black" />
            </TouchableOpacity>
            <View style={styles.buttonGroup}>
              <CustomButtonComponent
                iconUri={b1ImageUri}
                onPress={() => handleSimplify(item.id, 'b1', description)}
              />
              <CustomButtonComponent
                iconUri={a2ImageUri}
                onPress={() => handleSimplify(item.id, 'a2', description)}
              />
              <CustomButtonComponent
                iconUri={a1ImageUri}
                onPress={() => handleSimplify(item.id, 'a1', description)}
              />
            </View>
            <TouchableOpacity style={styles.iconButton} onPress={() => handlePlayStop(`${title}. ${description}`)}>
              <MaterialIcons name={isPlaying ? "stop-circle" : "play-circle"} size={38} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (error) {
    return <Text>Error loading data</Text>;
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={sortedProcesses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
      {(loading || isSimplifying || isTranslating) && (
        <View style={styles.activityIndicatorOverlay}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
    </View>
  );
};

const styles = subsciptionStyles();

export default ParticipatoryProcessList;*/
import React, { useContext, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Image, AccessibilityInfo } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import itFlag from '@assets/flags/it.png';
import deFlag from '@assets/flags/de.png';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '@styles/SubscriptionStyles';
import { franc } from 'franc';
import { useLanguageService } from "@hooks/useLanguageService";
import { colorTheme } from "@styles/ColorTheme";
import { LanguageContext } from "@context/LanguageContextProvider";
import { I18nContext } from "@app/_layout";
import { useSpeech } from "@context/SpeechProvider"; // Import SpeechProvider hook
const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
const languages = [
  { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
  { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
  { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
  { id: 'it', value: 'it', label: 'Italian', flag: Image.resolveAssetSource(itFlag).uri },
  { id: 'de', value: 'de', label: 'German', flag: Image.resolveAssetSource(deFlag).uri },
];

const detectLanguage = (text) => {
  const langCode = franc(text);
  const languageMapping = {
    'cat': 'ca',
    'spa': 'es',
    'eng': 'en',
    'deu': 'de',
    'ita': 'it'
  };
  return languageMapping[langCode] || 'und';
};

const ParticipatoryProcessList = () => {
  const { processes, loading, error, getParticipatoryProcesses } = useDecidimData();
  const { simplify,translateText } = useLanguageService();
  const { speak, stop, isSpeaking } = useSpeech(); // Use SpeechProvider
  const locale = 'ca';
  const router = useRouter();
  const { language } = useContext(LanguageContext);
  const { i18n } = useContext(I18nContext);
  const themeColors = colorTheme();

  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [lastActionItems, setLastActionItems] = useState({});
  useEffect(() => {
    getParticipatoryProcesses(locale);
  }, []);

  const calculateDaysToGo = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    return Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
  };

  const sortedProcesses = processes
    .map((process) => ({
      ...process,
      daysToGo: calculateDaysToGo(process.endDate),
    }))
    .sort((a, b) => a.daysToGo - b.daysToGo);

  const navigation = useNavigation();
  const handlePressNav = (item) => {
    stop(); // Stop speech playback immediately
    navigation.navigate("pages/ParticipatoryItemScreen", {
      id: item.id,
    });
  };
  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
        console.log("🔄 Page changed, stopping speech...");
        stop(); // Stop speech when leaving screen
    });

    return unsubscribe;
}, [navigation]);

  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };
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
    setCurrentLanguage(languageCode);
  
    if (isSpeaking) {
      stop();
    } else {
      speak(textToSpeak, languageCode);
    }
  };
  
  

  const handleTranslate = async (id, title, description) => {
    setIsTranslating(true);
    const langCodeTitle = franc(title);
    const langCodeDescription = franc(description);

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'ca'
    };
    console.log(langCodeTitle + ' ' + language);
    const detectedLangTitle = languageMapping[langCodeTitle] || language;
    const detectedLangDescription = languageMapping[langCodeDescription] || language;

    try {
      const translatedTitle = await translateText(title, detectedLangTitle,language);
      const translatedDescription = await translateText(description, detectedLangDescription,language);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedDescription
        }
      }));
              // 🔄 Track last action as translation
              setLastActionItems((prev) => ({
                ...prev,
                [id]: "translate"
              }));
    } catch (error) {
    } finally {
      setIsTranslating(false);
    }
  };

  const simplifyText = async (text, proficiency) => {
    setIsSimplifying(true);
    const detectedLanguage = detectLanguage(text);
   // if (detectedLanguage === 'ca') {
   //   Alert.alert('Language Not Supported', 'Please translate to English or Spanish first, then simplify.');
   //   setIsSimplifying(false);
   //   return;
   // }

    try {
     // const result = await capitoSimplify(text, language, proficiency);
      const result = await simplify(text, detectedLanguage, proficiency);
      return result;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return text;
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleSimplify = async (id, level, description) => {
    const simplifiedText = await simplifyText(removeHtmlTags(description), level);
    const detectedLangDescription = detectLanguage(description);
    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: {
        simplifiedDescription: simplifiedText,
        language: detectedLangDescription,
      }
    }));
          // 🔄 Track last action as simplification
          setLastActionItems((prev) => ({
            ...prev,
            [id]: "simplify"
          }));
  };
  //getParticipatoryProcessComponents(id)
  const renderItem = ({ item }) => {
    const translatedItem = translatedItems[item.id] || {};
    const simplifiedItem = simplifiedItems[item.id] || {};
    const lastAction = lastActionItems[item.id];
    let title = simplifiedItem.simplifiedTitle || translatedItem.translatedTitle || item.translatedTitle;
    let description = simplifiedItem.simplifiedDescription || translatedItem.translatedDescription || item.translatedShortDescription.replace(/<\/?[^>]+(>|$)/g, "");
  
    let detectedLangDescription = simplifiedItem.language || detectLanguage(description);
    let language = languages.find(lang => lang.id === detectedLangDescription);
  
    if (lastAction === "simplify" && simplifiedItem) {
      description = simplifiedItem.simplifiedDescription;
    } else if (lastAction === "translate" && translatedItem) {
      description = translatedItem.translatedDescription;
      title = translatedItem.translatedTitle;
      detectedLangDescription = detectLanguage(description);
      language = languages.find(lang => lang.id === detectedLangDescription);
    }
  
    return (
      <>
        {/* ✅ Main TouchableOpacity for Navigation */}
        <TouchableOpacity 
          onPress={() => handlePressNav(item)}  
          accessibilityRole="button"
          accessibilityLabel={`${title}.`}
          accessibilityHint={i18n("participation_hint")}
          accessible={true} 
        >
          <View style={[styles.itemContainer, { backgroundColor: themeColors.card }]}>
            <View style={styles.itemHeader}>
              <Text style={[styles.itemTitle, { color: themeColors.text }]}>{title}</Text>
              {language && <Image source={{ uri: language.flag }} style={styles.flagIcon} />}
            </View>
            <Text style={styles.daysToGo}>
              {item.daysToGo} {i18n('days_to_participate')}
            </Text>
            <Text style={[styles.itemDescription, { color: themeColors.text }]} accessible={false}>{description}</Text>
          </View>
        </TouchableOpacity>
  
        {/* ✅ Button Row Looks Attached But is Separate for VoiceOver */}
        <View style={[styles.buttonRow, { backgroundColor: themeColors.card }]}>
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={() => handleTranslate(item.id, item.translatedTitle, item.translatedShortDescription)}
            accessibilityRole="button" 
            accessible={true}
            accessibilityLabel={i18n("translate_text")}
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(item.id, 'b1', description)}
              accessibilityLabel={i18n("b1button")}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(item.id, 'a2', description)}
              accessibilityLabel={i18n("a2button")}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(item.id, 'a1', description)}
              accessibilityLabel={i18n("a1button")}
            />
          </View>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handlePlayStop(`${title}. ${description}`, description)}
            accessibilityRole="button"
            accessibilityLabel={i18n("start_playback")}
          >
            <MaterialIcons name={isSpeaking ? "stop-circle" : "play-circle"} size={38} color="black" />
          </TouchableOpacity>
        </View>
      </>
    );
  };
  
  
  
  

  return (
    <View style={{ flex: 1 }} // ❌ Remove `accessible={true}`
      accessibilityLabel={i18n("paticipationlist")}
      accessibilityLiveRegion="polite"
    >
      <FlatList
        data={sortedProcesses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        accessible={false} // ✅ Ensures each item is treated separately
      />
      
      {(loading || isSimplifying || isTranslating) && (
        <View style={styles.activityIndicatorOverlay} accessible={false}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
    </View>
  );  
};

const styles = subsciptionStyles();

export default ParticipatoryProcessList;


