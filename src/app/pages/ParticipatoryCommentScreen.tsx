import React, { useEffect, useState, useRef, useCallback, useContext } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, TextInput, Image, SafeAreaView, StatusBar, Dimensions, KeyboardAvoidingView, Pressable, Platform, Keyboard, Alert } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import Modal from 'react-native-modal';
import { participatoryCommentStyles } from '@styles/ParticipatoryCommentStyles';
import FeatherIcon from '@expo/vector-icons/Feather';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import SimplifyTextButton from '@/components/screen/SimplifyTextButton';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import bannerImage from '@assets/images/bannerlogo.png';
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import uuid from 'react-native-uuid';
import { franc } from 'franc';
import { useSpeech } from "@context/SpeechProvider"; // Import SpeechProvider hook
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
//import { useCapitoService } from "@hooks/useCapitoService";
import { useLanguageService } from "@hooks/useLanguageService";
import { useCamera } from '@context/OCRContextProvider';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
import { usePlatformContext } from '@context/PlatformContextProvider';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '../styles/SubscriptionStyles';
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import { I18nContext } from "@app/_layout";
import { useSharedComments } from "@hooks/useSharedComments";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSimplifierSettings } from "@context/SimplifierContextProvider";
const ParticipatoryCommentScreen = () => {
  const styles = participatoryCommentStyles();
  const themeStyles = subsciptionStyles();
  const themeColors = colorTheme();
  const navigation = useNavigation();
   const { i18n } = useContext(I18nContext) || {} as I18nType; // Multilingual integration
  const { id, itemId } = useLocalSearchParams();
  const { components, loading, error, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const { simplify, calculateTtlScore, detectLanguage } = useLanguageService();
  const [modalVisible, setModalVisible] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [localComponents, setLocalComponents] = useState([]);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isMounted, setIsMounted] = useState(false);
  const [proposal, setProposal] = useState(null); // State for the proposal
  const [translatedTitle, setTranslatedTitle] = useState('');
  const [translatedDescription, setTranslatedDescription] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState('');
  const scrollViewRef = useRef(null);
  const scrollToEndRef = useRef(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastActionItems, setLastActionItems] = useState({});
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const [sharedComments, setSharedComments] = useState([]);
  const proposalRef = useRef<any>(null);
  const [lastMergedKey, setLastMergedKey] = useState<string | null>(null);
  const lastRemoteHash = useRef<string>("");
  const languages = [
    { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
    { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
    { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
    { id: 'it', value: 'it', label: 'Italiano', flag: Image.resolveAssetSource(require("@assets/flags/it.png")).uri },
  ];
  const detectCommentFlagLang = (value: string) => {
    const clean = (value || "").replace(/\s+/g, " ").trim();
    const lower = clean.toLowerCase();
    const normalized = lower.replace(/[^\wÀ-ÿ\s]/g, " ");
    const englishHintPattern =
      /(^|\s)(test|again|you|got|this|the|and|is|are|to|of|for|with|on|in|please|thanks|ok)(\s|$)/;
    const strongCatalanMarkers = [
      " em sembla ",
      " la seva ",
      " però ",
      " tinc dubtes ",
      " la solució ",
      " finançat ",
      " fons públics ",
      " hi ha ",
      " es poden ",
      " història ",
      " llengua ",
      " qualsevol ",
      " si es comença ",
      " més burocràcia ",
      " més despesa ",
      " sovint ",
      " convivència ",
      " potser ",
      " espais culturals ",
      " hi tinguin ",
      " igualtat de condicions ",
      " en lloc de ",
    ];
    const catalanMarkerHits = strongCatalanMarkers.filter((marker) =>
      ` ${lower} `.includes(marker)
    ).length;
    // Let obvious short English comments show EN instead of unknown.
    if (clean.length < 40 && englishHintPattern.test(lower)) {
      console.log("[CommentFlag] english hint", {
        preview: clean.slice(0, 120),
        englishHint: true,
      });
      return "en";
    }
    if (catalanMarkerHits >= 2) {
      console.log("[CommentFlag] catalan markers", {
        preview: clean.slice(0, 120),
        catalanMarkerHits,
      });
      return "ca";
    }
    const words = normalized.split(" ").filter(Boolean);
    const hintSets = {
      it: new Set(["mi", "stai", "sul", "ciao", "grazie", "per", "sono", "con", "non", "sei"]),
      es: new Set(["que", "tal", "hola", "gracias", "para", "con", "estoy", "eres", "muy"]),
      ca: new Set([
        "que",
        "hola",
        "gracies",
        "per",
        "amb",
        "soc",
        "ets",
        "molt",
        "sembla",
        "important",
        "reconeixer",
        "reconèixer",
        "cultura",
        "ciutat",
        "dubtes",
        "solucio",
        "solució",
        "equipaments",
        "centres",
        "programes",
        "historia",
        "història",
        "llengua",
        "patrimoni",
        "sense",
        "haver",
        "estructura",
        "col·lectiu",
        "resultat",
        "despesa",
        "distancia",
        "distància",
        "comunitats",
        "convivencia",
        "convivència",
        "potser",
        "coherent",
        "reforcar",
        "reforçar",
        "espais",
        "compartits",
        "garantir",
        "inclosa",
        "tinguin",
        "igualtat",
        "condicions",
        "lloc",
      ]),
    } as const;
    const score = (set: Set<string>) => words.reduce((n, w) => n + (set.has(w) ? 1 : 0), 0);
    const itScore = score(hintSets.it);
    const esScore = score(hintSets.es);
    const caScore = score(hintSets.ca);
    const maxScore = Math.max(itScore, esScore, caScore);
    const hinted =
      maxScore >= 2
        ? itScore === maxScore && itScore > esScore && itScore > caScore
          ? "it"
          : esScore === maxScore && esScore > itScore && esScore > caScore
            ? "es"
            : caScore === maxScore && caScore > itScore && caScore > esScore
              ? "ca"
              : null
        : null;
    const hasStrongHint = maxScore >= 3;
    // Short snippets: prefer hint or unknown.
    if (!clean || clean.length < 12 || words.length < 3) {
      console.log("[CommentFlag] short/empty", {
        preview: clean.slice(0, 120),
        wordCount: words.length,
        catalanMarkerHits,
        itScore,
        esScore,
        caScore,
        hinted,
      });
      return hinted;
    }
    if (hasStrongHint && hinted) {
      console.log("[CommentFlag] using strong hint", {
        preview: clean.slice(0, 120),
        wordCount: words.length,
        catalanMarkerHits,
        itScore,
        esScore,
        caScore,
        hinted,
      });
      return hinted;
    }
    const code = franc(clean);
    const mapping = { cat: "ca", spa: "es", eng: "en", ita: "it" } as const;
    const mapped = mapping[code as keyof typeof mapping] || null;
    console.log("[CommentFlag] franc result", {
      preview: clean.slice(0, 120),
      wordCount: words.length,
      catalanMarkerHits,
      itScore,
      esScore,
      caScore,
      hinted,
      francCode: code,
      mapped,
      chosen: mapped || hinted || null,
    });
    return mapped || hinted || null;
  };
  const resolveLanguageForFlag = (value: string) => {
    const clean = (value || "").replace(/\s+/g, " ").trim().toLowerCase();
    const directCatalanPattern =
      /\b(em sembla|però|tinc|solució|llengua|qualsevol|aixecar|convivència|potser|tinguin|igualtat|ciutat|equipaments|història|patrimoni|col·lectiu)\b/;
    const detected = directCatalanPattern.test(clean) ? "ca" : detectCommentFlagLang(value);
    console.log("[CommentFlag] final language", {
      preview: (value || "").replace(/\s+/g, " ").trim().slice(0, 120),
      directCatalanMatch: directCatalanPattern.test(clean),
      detected,
    });
    return languages.find((lang) => lang.id === detected);
  };
  const resolveTopicLanguageForFlag = (value: string) => {
    const detected = (detectLanguage(value) || "").toLowerCase();
    return languages.find((lang) => lang.id === detected) || null;
  };

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const   bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  const { speak, stop, isSpeaking } = useSpeech(); // Use SpeechProvider
  const { selectedPlatform } = usePlatformContext();
  const { fetchSharedComments, isConfigured } = useSharedComments();
  const { bottom } = useSafeAreaInsets();
  const { settings: simplifierSettings } = useSimplifierSettings();
  const showSingleSimplify = simplifierSettings.provider === "idem";

  useEffect(() => {
    if (id && isMounted) {
      console.log('Fetching participatory process components for ID:', id);
      getParticipatoryProcessComponents(id);
    }
  }, [id, isMounted]);
  useFocusEffect(
    useCallback(() => {
      if (id) {
        getParticipatoryProcessComponents(id);
      }
    }, [id])
  );
  useEffect(() => {
    if (components.length > 0) {
     // console.log('Setting local components with fetched components:', components);
      setLocalComponents(components);

      // Set the proposal based on the passed id
      const foundProposal = components
        .flatMap(component => component?.proposals?.edges || [])
        .find(edge => edge?.node?.id === itemId)?.node;
      setProposal(foundProposal);
      proposalRef.current = foundProposal;
    }
  }, [components, itemId]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    proposalRef.current = proposal;
  }, [proposal]);

  const refreshShared = useCallback(async () => {
    const current = proposalRef.current;
    if (!current || !isConfigured) return;
    const remote = await fetchSharedComments(current.id, selectedPlatform?.url);
    const remoteHash = `${current.id}|${selectedPlatform?.url}|${remote
      .map((c) => `${c.id}:${c.body}`)
      .join("|")}`;
    if (remoteHash === lastRemoteHash.current) {
      return;
    }
    lastRemoteHash.current = remoteHash;
    console.log(
      `🧰 SharedComments: proposal=${current.id} platform=${selectedPlatform?.url} local=${current?.comments?.length || 0} shared=${remote.length}`
    );
    setSharedComments(remote);
  }, [fetchSharedComments, isConfigured, selectedPlatform?.url]);

  useEffect(() => {
    refreshShared();
  }, [selectedPlatform?.url, proposal?.id]);

  useFocusEffect(
    useCallback(() => {
      refreshShared();
    }, [refreshShared])
  );



  const removeHtmlTags = (text) => {
    if (!text) return "";
    return text
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<li>/gi, "• ")
      .replace(/<\/li>/gi, "\n")
      .replace(/<\/?[^>]+(>|$)/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  const translateText = async (text: any, languageFrom: any) => {
    try {
      if (!text || text.trim() === '') {
        throw new Error("Text is undefined or empty");
      }

      text = removeHtmlTags(text);
      console.log('Translating text:', text, 'Language:', languageFrom);

      const blockSize = 500;
      const textBlocks = [];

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

      const translatedText = translatedBlocks.join(' ');
      console.log(`Reconstructed translated text: "${translatedText}"`);
      return translatedText;

    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  };

  const handleTranslateComment = async (id, text) => {
    setIsTranslating(true);
    const detectedLang = detectLanguage(text) || "en";
    console.log("Detected language for comment:", detectedLang);
  
    try {
      if (detectedLang !== 'en') {  
        const translatedText = await translateText(text, detectedLang);
        console.log('Translated Comment:', translatedText);
  
        setTranslatedItems((prev) => ({
          ...prev,
          [id]: { translatedBody: translatedText }
        }));
  
        // 🔄 Track last action as translation
        setLastActionItems((prev) => ({
          ...prev,
          [id]: "translate"
        }));
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };
  

  const handleTranslateTitleBody = async (id, title, body) => {
    setIsTranslating(true);
    const detectedLang = detectLanguage(body) || "en";
    console.log("Detected language for body:", detectedLang);

    try {
      console.log('Title:', title, 'Language:', detectedLang);
      console.log('Body:', body, 'Language:', detectedLang);

      let translatedTitle = '';
      if (title) {
        translatedTitle = await translateText(title, detectedLang);
      }

      let translatedBody = '';
      if (body) {
        translatedBody = await translateText(body, detectedLang);
      }

      console.log('Translated Title:', translatedTitle);
      console.log('Translated Body:', translatedBody);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedBody
        }
      }));

      setTranslatedTitle(translatedTitle);
      setTranslatedDescription(translatedBody);
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const simplifyText = async (text, proficiency) => {
    setIsLoading(true);
    const detectedLanguage = detectLanguage(text);
   /* if (detectedLanguage === 'ca') {
      Alert.alert('Language Not Supported', 'Please translate to English or Spanish first, then simplify.');
      setIsLoading(false);
      return;
    }*/

   /* const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };

    const language = languageMapping[detectedLanguage] || 'en';*/

    try {
      const result = await simplify(text, null, proficiency);
      return result;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return text;
    } finally {
      setIsLoading(false);
    }
  };
 /* const handleSimplify = async (id, level, text) => {
    setIsSimplifying(true);
    console.log(`🔄 Simplifying: "${text}" | Level: "${level}"`);
  
    try {
      const simplifiedTextResponse = await simplifyText(removeHtmlTags(text), level);
  
      if (simplifiedTextResponse && simplifiedTextResponse.content) {
        console.log(`✅ Simplified Response:`, simplifiedTextResponse);
  
        // 🛠 Force state update with a new object reference
        setSimplifiedItems(prev => {
          const updated = { ...prev, [id]: { simplifiedBody: simplifiedTextResponse.content } };
          console.log("✅ Updated Simplified Items:", updated);
          return updated;
        });
  
      } else {
        console.warn("❌ Simplification failed or returned undefined");
      }
    } catch (error) {
      console.error("⚠️ Error during simplification:", error);
    }
  
    setIsSimplifying(false);
  };*/
  const handleSimplify = async (id, level, description) => {
    setIsSimplifying(true);
    const simplifiedTextResponse = await simplifyText(removeHtmlTags(description), level);

    if (simplifiedTextResponse) {
      console.log(`✅ Simplified Response:`, simplifiedTextResponse);
  
      setSimplifiedItems((prev) => ({
        ...prev,
        [id]: { simplifiedDescription: simplifiedTextResponse
         }
      }));
  
      // 🔄 Track last action as simplification
      setLastActionItems((prev) => ({
        ...prev,
        [id]: "simplify"
      }));
    }
    setIsSimplifying(false);
  };
  
  
  
  
/*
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
  };*/

 /* useEffect(() => {
    
    if (isPlaying) {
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
  }, [isPlaying, currentTextToSpeak]);*/
const handlePlayStop = (textToSpeak, description) => {
    // Detect language based on the description
    const detectedLang = detectLanguage(description);
    console.log(textToSpeak);
    console.log(description);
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
  const handlePressComments = (node) => {
    console.log('Navigating to comments for node:', node.id);
    console.log('Current node data:', JSON.stringify(node, null, 2));
    navigation.navigate('pages/ParticipatoryCommentScreen', { id, proposalId: node.id });
  };





  const handlePublish = () => {
    router.push({
      pathname: "/pages/IdemToolsScreen",
      params: {id,
        itemId: itemId
      },  
    });
  };


  const renderComment = ({ item }) => {
    const translatedText = translatedItems[item.id]?.translatedBody;
    const simplifiedText = simplifiedItems[item.id]?.simplifiedDescription;
    const lastAction = lastActionItems[item.id];
  
    let displayText;
  
    if (lastAction === "simplify" && simplifiedText) {
      displayText = simplifiedText;
    } else if (lastAction === "translate" && translatedText) {
      displayText = translatedText;
    } else {
      displayText = removeHtmlTags(item.body);
    }
  
    console.log(`📝 Rendering Comment: ${item.id}`);
    console.log(`🔹 Original: ${item.body}`);
    console.log(`🔸 Translated: ${translatedText}`);
    console.log(`✅ Simplified: ${simplifiedText}`);
    console.log(`🔄 Last Action: ${lastAction}`);
    console.log(`🟢 Final Display: ${displayText}`);
  
    const commentLanguage = resolveLanguageForFlag(displayText);
  
    return (
      <View style={styles.commentContainer}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentBody}>{displayText}</Text>
          {commentLanguage ? (
            <Image source={{ uri: commentLanguage.flag }} style={styles.commentFlagIcon} />
          ) : (
            <View style={styles.unknownFlagBadge}>
              <Text style={styles.unknownFlagText}>?</Text>
            </View>
          )}
        </View>
        <Text style={styles.commentDate}>Created Date: {new Date(item.createdAt).toLocaleDateString()}</Text>
       <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => handleTranslateComment(item.id, item.body)} accessibilityRole="button" accessibilityLabel={i18n("translate_text")}>
            <MaterialIcons name="translate" size={30} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            {showSingleSimplify ? (
              <SimplifyTextButton
                label={i18n("aitextsimplify")}
                onPress={() => handleSimplify(item.id, 'a2', displayText)}
                accessibilityLabel={i18n("aitextsimplify")}
              />
            ) : (
              <>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() => handleSimplify(item.id, 'b1', displayText)}
                  accessibilityLabel={i18n("b1button")}
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() => handleSimplify(item.id, 'a2', displayText)}
                  accessibilityLabel={i18n("a2button")}
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() => handleSimplify(item.id, 'a1', displayText)}
                  accessibilityLabel={i18n("a1button")}
                />
              </>
            )}
          </View>
          <TouchableOpacity
            style={styles.iconButton} accessibilityLabel={i18n("start_playback")}
            onPress={() => handlePlayStop(displayText, displayText)} 
          >
            <MaterialIcons name={isSpeaking ? "stop-circle" : "play-circle"} size={38} color="black" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  
  


  // Ensure proposal is defined before rendering its properties
  if (!proposal) {
    return (
      <SafeAreaView style={[styles.container,{backgroundColor:themeColors.background}]}>
              <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={[styles.header,{backgroundColor:themeColors.background}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton} accessibilityRole="button" accessibilityLabel={i18n("back")}
        >
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>{i18n("comments")}</Text>
        </View>
      </View>
               <View style={themeStyles.activityIndicatorContainer}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      </SafeAreaView>
    );
  }

  const title = translatedTitle || simplifiedItems[proposal.id]?.title || translatedItems[proposal.id]?.title || removeHtmlTags(proposal.title.translations[0].text);
  const description = translatedDescription || simplifiedItems[proposal.id]?.description || translatedItems[proposal.id]?.description || removeHtmlTags(proposal.body.translations[0].text);

  const topicLanguage = resolveTopicLanguageForFlag(description);
  const localComments = proposal?.comments || [];
  const uniqueSharedComments = sharedComments.filter(
    (sc) => !localComments.some((c) => c.id === sc.id)
  );
  const combinedComments = [...localComments, ...uniqueSharedComments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const renderTopicHeader = () => (
    <View style={styles.titleBubble}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>
        {topicLanguage ? (
          <Image source={{ uri: topicLanguage.flag }} style={themeStyles.flagIcon} />
        ) : (
          <View style={styles.unknownFlagBadge}>
            <Text style={styles.unknownFlagText}>?</Text>
          </View>
        )}
      </View>
      <Text style={styles.description}>{description}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => handleTranslateTitleBody(proposal.id, title, description)}  accessibilityRole="button" accessibilityLabel={i18n("translate_text")}>
          <MaterialIcons name="translate" size={38} color="black" />
        </TouchableOpacity>
        <View style={styles.buttonGroup}>
          {showSingleSimplify ? (
            <SimplifyTextButton
              label={i18n("aitextsimplify")}
              onPress={() => handleSimplify(proposal.id, 'a2', description)}
              accessibilityLabel={i18n("aitextsimplify")}
            />
          ) : (
            <>
              <CustomButtonComponent
                iconUri={b1ImageUri}
                onPress={() => handleSimplify(proposal.id, 'b1', description)}
                accessibilityLabel={i18n("b1button")}
              />
              <CustomButtonComponent
                iconUri={a2ImageUri}
                onPress={() => handleSimplify(proposal.id, 'a2', description)}
                accessibilityLabel={i18n("a2button")}
              />
              <CustomButtonComponent
                iconUri={a1ImageUri}
                onPress={() => handleSimplify(proposal.id, 'a1', description)}
                accessibilityLabel={i18n("a1button")}
              />
            </>
          )}
        </View>
        <TouchableOpacity
          style={styles.iconButton} accessibilityLabel={i18n("start_playback")}
          onPress={() => handlePlayStop(`${title}. ${description}`,description)}
        >
          <MaterialIcons
            name={isSpeaking ? "stop-circle" : "play-circle"}
            size={38}
            color="black"
          />
        </TouchableOpacity>
      </View>
    </View>
  );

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
          <Text style={styles.headerTitle}>{i18n("comments")}</Text>
        </View>
      </View>
      <FlatList
        style={styles.commentsList}
        data={combinedComments}
        keyExtractor={(item) => `${item.id}-${simplifiedItems[item.id]?.simplifiedBody || ''}`}
        renderItem={renderComment}
        ListHeaderComponent={renderTopicHeader}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
        contentContainerStyle={[styles.listContainer, { paddingBottom: Math.max(bottom, 16) + 60 }]}
      />
{(isTranslating || isSimplifying || loading) && (
        <View style={themeStyles.activityIndicatorContainer}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
      <View style={[styles.footerContainer, { paddingBottom: Math.max(bottom, 12) }]}>
        <TouchableOpacity style={styles.publishButton} accessibilityRole="button" accessibilityLabel={i18n("publish")}onPress={() => handlePublish(proposal)}>
          <Text style={styles.publishButtonText}>Participate</Text>
        </TouchableOpacity>
      </View>


    </SafeAreaView>
  );
};

const styles = participatoryCommentStyles();
const themeStyles = subsciptionStyles();
export default ParticipatoryCommentScreen;
