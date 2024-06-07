import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, TextInput, Image, SafeAreaView, StatusBar, Dimensions, KeyboardAvoidingView, Pressable, Platform, Keyboard, Animated, Alert } from 'react-native';
import { Stack, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import useDecidimData from '@hooks/useDecidimData';
import Modal from 'react-native-modal';
import { participatoryItemStyles } from '@styles/ParticipatoryItemStyles';
import FeatherIcon from '@expo/vector-icons/Feather';
import { MaterialIcons } from '@expo/vector-icons';
import { FontAwesome6 } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import decidimbannerImage from '@assets/images/decidimbanner.png';
import bannerImage from '@assets/images/bannerlogo.png';
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import uuid from 'react-native-uuid';
import { franc } from 'franc';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from '@context/OCRContextProvider';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
import { subsciptionStyles } from '@styles/SubscriptionStyles';
import { useThemeContext } from '../context/ThemeContextProvider';
import { usePlatformContext } from '@context/PlatformContextProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '@styles/Colors';

const languages = [
  { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
  { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
  { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
];

const ParticipatoryItemScreen = () => {
  const styles = participatoryItemStyles();
  const themeStyles = subsciptionStyles();
  const { selectedPlatform } = usePlatformContext();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams();
  const { components, loading, error, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const { capitoSimplify ,capitoAssistanceScores} = useCapitoService();
  const [modalVisible, setModalVisible] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [selectedNode, setSelectedNode] = useState(null);
  const [copyComponents, setCopyComponents] = useState([]);
  const [localComponents, setLocalComponents] = useState([]);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isMounted, setIsMounted] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const scrollViewRef = useRef(null);
  const scrollToEndRef = useRef(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const { voicestate, startRecognizing, stopRecognizing } = useVoiceRecognition();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();

  const [inputValue, setInputValue] = useState('');
  const [focusedInputName, setFocusedInputName] = useState('');
  const [focusedInputIndex, setFocusedInputIndex] = useState(-1);
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const screenHeight = Dimensions.get('window').height;
  const modalHeight = screenHeight * 0.7;

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  let bannerImageUri = '';
  if (selectedPlatform?.webview) {
    bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  } else {
    bannerImageUri = Image.resolveAssetSource(decidimbannerImage).uri;
  }

  useFocusEffect(
    useCallback(() => {
      if (id && isMounted) {
        console.log('Fetching participatory process components for ID:', id);
        getParticipatoryProcessComponents(id);
      }
    }, [id, isMounted])
  );
  useFocusEffect(
    useCallback(() => {
      console.log("Focus Ref " + refresh );
      if(refresh == false){
      if (components.length > 0) {
        console.log(
          "Setting local components with fetched components:",
          components
        );
        setLocalComponents(components);
      }}
    }, [components,refresh])
  );
  
 /* useEffect(() => {
    if (components.length > 0) {
      console.log(
        "Setting local components with fetched components:",
        components
      );
      setLocalComponents(components);
    }
  }, [components]);*/

 
  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };

  const translateText = async (text: any, languageFrom: any) => {
    try {
      text = removeHtmlTags(text);
     // console.log('Translating text:', text, 'Language:', languageFrom);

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

  const handleTranslate = async (id, title, body) => {
    setIsTranslating(true);
    const langCodeTitle = franc(title);
    const langCodeBody = franc(body);
    console.log("Detected language code for title:", langCodeTitle);
    console.log("Detected language code for body:", langCodeBody);

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };

    let detectedLangTitle = languageMapping[langCodeTitle] || "en";
    let detectedLangBody = languageMapping[langCodeBody] || "en";
    if(detectedLangTitle != detectedLangBody)
      {
        detectedLangTitle = detectedLangBody;
      }
    try {
      const translatedTitle = await translateText(title, detectedLangTitle);
      const translatedBody = await translateText(body, detectedLangBody);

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
  const handleTranslateModal = async () => {
    setIsTranslating(true);
    const langCodeTitle = franc(newComment);

    console.log("Detected language code for title:", langCodeTitle);


    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };

    const detectedLangTitle = languageMapping[langCodeTitle] || "en";


    try {
      if(detectedLangTitle != 'en'){
      const translatedTitle = await translateText(newComment, detectedLangTitle);


      setNewComment(translatedTitle);
      }
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };
  const handleSimplify = async (id, level, description) => {
    setIsSimplifying(true);
    const detectedLanguage = detectLanguage(description);
    console.log('Simplifying:', description, 'Detected language:', detectedLanguage, 'Proficiency level:', level);

    if (detectedLanguage === 'ca') {
      Alert.alert('Language Not Supported', 'Please translate to English or Spanish first, then simplify.');
      setIsSimplifying(false);
      return;
    }

    const simplifiedText = await simplifyText(description, level);
    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: {
        simplifiedBody: simplifiedText,
      }
    }));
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
  }, [isPlaying, currentTextToSpeak]);

  const handlePressComments = (node) => {
    console.log('Navigating to comments for node:', node.id);
    console.log('Current node data:', JSON.stringify(node, null, 2));
    navigation.navigate('pages/ParticipatoryCommentScreen', { id, itemId: node.id });
  };

  const handlePublish = (node: any) => {
    console.log("Publishing comment for node:", node.id);
    setSelectedNode(node);
    setLocalComponents([]);
    setModalVisible(true);
    //setCopyComponents(localComponents);

  };

  const handleSubmitComment = async () => {
    //console.log('Publishing comment for node:!!!!!!!!!');
    if (newComment.trim()) {
      console.log("Submitting new comment:", newComment);
      const newCommentObject = {
        body: newComment,
        id: uuid.v4().toString(),
        createdAt: new Date().toISOString(),
      };
      console.log('1');
      const updatedComments = [...selectedNode.comments, newCommentObject];
      const updatedNode = {
        ...selectedNode,
        comments: updatedComments,
      };
      console.log('2');

      setLocalComponents(prevComponents =>
        prevComponents.map(component =>
          component.proposals.edges.some(edge => edge.node.id === selectedNode.id)
            ? {
                ...component,
                proposals: {
                  ...component.proposals,
                  edges: component.proposals.edges.map((edge: any) =>
                    edge.node.id === selectedNode.id
                      ? { ...edge, node: updatedNode }
                      : edge
                  ),
                },
              }
            : component
        )
      );
      console.log('3');

      await updateComponentsInStorage(updatedNode, id);
      getParticipatoryProcessComponents(id);
      console.log('4');
      setNewComment('');
      setModalVisible(false);
      setTimeout(() => {
        setIsTranslating(true);
      }, 200); // 2000 milliseconds = 2 seconds
      setTimeout(() => {
     
        setTimeout(() => {
          setIsTranslating(false);
        }, 500); // 2000 milliseconds = 2 seconds
        setRefresh(false);
      }, 500); // 2000 milliseconds = 2 seconds
    } else {
      console.log('New comment is empty, not submitting.');
    }
  };

  const simplifyText = async (text, proficiency) => {
    setIsLoading(true);
    const detectedLanguage = detectLanguage(text);

    try {
      console.log(text + ' ' + ' detectedLanguage ' + detectedLanguage + ' proficiency ' + proficiency);
      const result = await capitoSimplify(text, detectedLanguage === 'und' ? 'en' : detectedLanguage, proficiency);
      return result.content;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return text;
    } finally {
      setIsLoading(false);
    }
  };

  const detectLanguage = (text) => {
   // console.log(text);
    const langCode = franc(text);
   // console.log("Detected language code:", langCode);

   const languageMapping = {
    'cat': 'ca',
    'spa': 'es',
    'eng': 'en',
    'fra': 'fr',
    'und': 'en'
  };
    //console.log('!!!!!!!! ' + languageMapping[langCode] + ' langcode ' + langCode);
    return languageMapping[langCode] || 'und';
  };

  const renderItem = ({ item }) => {
    if(modalVisible){
      return null;
    }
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
    const language = languages.find(lang => lang.id === detectedLanguage);
    //console.log(`Language: ${detectedLanguage}, Flag URI: ${language ? language.flag : 'Not found'}`);

    return (
      <View style={styles.itemContainer}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{title}</Text>
          {language && <Image source={{ uri: language.flag }} style={themeStyles.flagIcon} />}
        </View>
        <Text style={styles.itemDescription}>{description}</Text>


        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handleTranslate(node.id, title, description)}
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(node.id, 'b1', description)}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(node.id, 'a2', description)}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(node.id, 'a1', description)}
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

        <View style={styles.divider} />

        <View style={styles.footerContainer}>
          <TouchableOpacity onPress={() => handlePressComments(node)}>
            <Text style={styles.commentButton}>Comments: {commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.publishButton} onPress={() => handlePublish(node)}>
            <Text style={styles.publishButtonText}>Participate</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    let isActive = true;
    const fetchScores = async () => {
      try {
        if (newComment.length > 0) {
          const score = await capitoAssistanceScores(newComment, "en");
          if (isActive) {
            seta1Score(score.a1.combined);
            seta2Score(score.a2.combined);
            setb1Score(score.b1.combined);
            setttlScore(100 - Math.ceil((score.a1.combined + score.a2.combined + score.b1.combined) / 3));
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchScores();
    return () => { isActive = false; }; // Cleanup function to avoid setting state on unmounted component
  }, [newComment]);

  useEffect(() => {
    if (voicestate.results.length > 0) {
      if (newComment != voicestate.results[0])
        setNewComment(voicestate.results[0]); // Set the first result as the text
    } else {
      if (voicestate.partialResults.length > 0) {
        setNewComment(voicestate.partialResults[0]); // Set the first result as the text
      }
    }
  }, [voicestate.results, voicestate.partialResults]); // Depend on results and setText function


  useFocusEffect(
    useCallback(() => {
      console.log(' is Recognising ' + isRecognising  );
      if (showCamera) {
        setModalVisible(false);
      } else if (recognisedText.length > 0) {
        setModalVisible(true);
        setNewComment(recognisedText);
        resetImageSource(); // Clear the recognised text after setting it
      }
      if(isRecognising == false){
        setIsLoading(false);
      }

      return () => {
        // Cleanup if needed
      };
    }, [showCamera, recognisedText,isRecognising])
  );

  const clearState = () => {
    console.log("CLEAR STATE !!!!");
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
  };

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    setModalVisible(false);
    navigation.navigate('pages/CameraScreen');
  };

  const handleCancel = () => {
    setRefresh(true);
    stopRecognizing();
    setModalVisible(false);
    setNewComment('');
    setTimeout(() => {
      setIsTranslating(true);
    }, 200); // 2000 milliseconds = 2 seconds
    setTimeout(() => {
   
      setTimeout(() => {
        setIsTranslating(false);
      }, 500); // 2000 milliseconds = 2 seconds
      setRefresh(false);
    }, 500); // 2000 milliseconds = 2 seconds

   // setLocalComponents(copyComponents);
  };

  const handleSubmit = () => {
    stopRecognizing();
    setRefresh(true);
    handleSubmitComment();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Let's Participate</Text>
        </View>
      </View>

        <FlatList
          data={localComponents[0]?.proposals?.edges || []}
          keyExtractor={(item) => item.node.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
            {(loading || isSimplifying || isTranslating ) && (
        <View style={themeStyles.activityIndicatorOverlay}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
      <Modal isVisible={modalVisible}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={themeStyles.modalContainer}>
          <View style={themeStyles.modalContent}>
            <View style={themeStyles.bannerModal}>
              <Image style={{ width: 140, height: 45 }} source={{ uri: selectedPlatform?.webview ? Image.resolveAssetSource(decidimbannerImage).uri : Image.resolveAssetSource(bannerImage).uri }} />
            </View>
            {newComment.length > 0 && (
              <AnimatedProgressBar
                percentage={ttlScore}
                colors={['#72e88b', '#F6C658', '#E76262']}
                duration={500}
              />
            )}
            <TextInput
              placeholder="Enter text"
              value={newComment}
              onChangeText={setNewComment}
              style={themeStyles.modalInput}
              multiline={true}
            />
            <View style={themeStyles.buttonRow}>
              <TouchableOpacity style={themeStyles.iconButton} onPress={handleTranslateModal}>
                <MaterialIcons name="translate" size={30} color="black" />
              </TouchableOpacity>
              <View style={themeStyles.buttonGroup}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() => simplifyText( newComment, 'b1')}
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() => simplifyText(newComment, 'a2')}
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() => simplifyText( newComment, 'a1')}
                />
              </View>
              <TouchableOpacity style={themeStyles.iconButton} onPress={() => setNewComment('')}>
                <MaterialIcons name="close" size={30} color="black" />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }} />

            <View style={themeStyles.buttonsInputRow}>
              <View style={themeStyles.buttonInputContainer}>
                <Pressable onPress={() => { clearState();setIsLoading(true); openGallery(); }} style={themeStyles.iconAlignCenter}>
                  <Ionicons name="images" size={40} color="#48cee1" />
                </Pressable>
              </View>
              <View style={[themeStyles.buttonInputContainer, themeStyles.middleButtonContainer]}>
                <Pressable
                  style={themeStyles.toolbar}
                  onPress={() => {
                    if (voicestate.isRecording) {
                      console.log('Stop Recognizing');
                      stopRecognizing();
                    } else {
                      clearState();
                      startRecognizing();
                    }
                  }}
                >
                  <Ionicons
                    name={voicestate.isRecording ? "stop-circle-outline" : "mic-circle-outline"}
                    size={60}
                    color="#48cee1"
                  />
                </Pressable>
              </View>
              <View style={themeStyles.buttonInputContainer}>
                <Pressable onPress={() => { clearState(); toggleCamera(); }} style={themeStyles.iconAlignCenter}>
                  <Ionicons name="camera" size={40} color="#48cee1" />
                </Pressable>
              </View>
            </View>

            <View style={themeStyles.modalFooter}>
              <TouchableOpacity style={themeStyles.footerButton} onPress={handleCancel}>
                <Text style={themeStyles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={themeStyles.footerButton} onPress={handleSubmit}>
                <Text style={themeStyles.submitButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>

            {isLoading  && (
              <View style={themeStyles.activityIndicatorStyle}>
                <ActivityIndicator size="large" color="#48cee1" />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};
export default ParticipatoryItemScreen;
