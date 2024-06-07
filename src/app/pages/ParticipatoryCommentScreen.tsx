import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, TextInput, Image, SafeAreaView, StatusBar, Dimensions, KeyboardAvoidingView, Pressable, Platform, Keyboard, Alert } from 'react-native';
import { Stack, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import Modal from 'react-native-modal';
import { participatoryCommentStyles } from '@styles/ParticipatoryCommentStyles';
import FeatherIcon from '@expo/vector-icons/Feather';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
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
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from '@context/OCRContextProvider';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
import { usePlatformContext } from '@context/PlatformContextProvider';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '../styles/SubscriptionStyles';

const ParticipatoryCommentScreen = () => {
  const styles = participatoryCommentStyles();
  const themeStyles = subsciptionStyles();
  const { selectedPlatform } = usePlatformContext();
  const navigation = useNavigation();
  const { id, itemId } = useLocalSearchParams();
  const { components, loading, error, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const { capitoSimplify ,capitoAssistanceScores } = useCapitoService();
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

  const { voicestate, startRecognizing, stopRecognizing } = useVoiceRecognition();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const languages = [
    { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
    { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
    { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
  ];

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  let bannerImageUri = '';
  if (selectedPlatform?.webview) {
    bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  } else {
    bannerImageUri = Image.resolveAssetSource(decidimbannerImage).uri;
  }

  useEffect(() => {
    if (id && isMounted) {
      console.log('Fetching participatory process components for ID:', id);
      getParticipatoryProcessComponents(id);
    }
  }, [id, isMounted]);

  useEffect(() => {
    if (components.length > 0) {
      console.log('Setting local components with fetched components:', components);
      setLocalComponents(components);

      // Set the proposal based on the passed id
      const foundProposal = components
        .flatMap(component => component.proposals.edges)
        .find(edge => edge.node.id === itemId)?.node;
      setProposal(foundProposal);
    }
  }, [components, itemId]);

  useEffect(() => {
    setIsMounted(true);
  }, []);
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
      if (newComment !== voicestate.results[0])
        setNewComment(voicestate.results[0]); // Set the first result as the text
    } else {
      if (voicestate.partialResults.length > 0) {
        setNewComment(voicestate.partialResults[0]); // Set the first result as the text
      }
    }
  }, [voicestate.results, voicestate.partialResults]); // Depend on results and setText function

  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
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
    const langCodeBody = franc(text);
    console.log("Detected language code for comment:", langCodeBody);

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };

    const detectedLang = languageMapping[langCodeBody] || 'en';

    try {
      console.log('Comment text:', text, 'Language:', detectedLang);
      if(detectedLang != 'en'){  
      const translatedText = await translateText(text, detectedLang);

      console.log('Translated Comment:', translatedText);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedBody: translatedText
        }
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
    const langCodeBody = franc(body);
    console.log("Detected language code for body:", langCodeBody);

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'und': 'en',
    };

    const detectedLang = languageMapping[langCodeBody] || 'en';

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
    if (detectedLanguage === 'ca') {
      Alert.alert('Language Not Supported', 'Please translate to English or Spanish first, then simplify.');
      setIsLoading(false);
      return;
    }

    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };

    const language = languageMapping[detectedLanguage] || 'en';

    try {
      const result = await capitoSimplify(text, language, proficiency);
      return result.content;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return text;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimplify = async (id, level, text) => {
    setIsSimplifying(true);
    const simplifiedText = await simplifyText(removeHtmlTags(text), level);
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
    navigation.navigate('pages/ParticipatoryCommentScreen', { id, proposalId: node.id });
  };

  const handlePublish = (node) => {
    console.log('Publishing comment for node:', node.id);
    setSelectedNode(node);
    setModalVisible(true);
  };

  const handleCancel = () => {
    stopRecognizing();
    setModalVisible(false);
    setNewComment('');
  };

  const handleSubmit = () => {
    stopRecognizing();
    handleSubmitComment();
  };

  const handleSubmitComment = async () => {
    console.log('Publishing comment for node:!!!!!!!!!');
    if (newComment.trim()) {
      console.log('Submitting new comment:', newComment);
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
      // Update the proposal object directly
      setProposal(prevProposal => ({
        ...prevProposal,
        comments: [...prevProposal.comments, newCommentObject],
      }));
      setLocalComponents(prevComponents =>
        prevComponents.map(component =>
          component.proposals.edges.some(edge => edge.node.id === selectedNode.id)
            ? {
                ...component,
                proposals: {
                  ...component.proposals,
                  edges: component.proposals.edges.map(edge =>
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
      console.log('4');
      setNewComment('');
      setModalVisible(false);
    } else {
      console.log('New comment is empty, not submitting.');
    }
  };

  const detectLanguage = (text) => {
    const langCode = franc(text);
    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };
    return languageMapping[langCode] || 'und';
  };

  const renderComment = ({ item }) => {
    const translatedText = translatedItems[item.id]?.translatedBody;
    const simplifiedText = simplifiedItems[item.id]?.simplifiedBody;
    const displayText = translatedText || simplifiedText || removeHtmlTags(item.body);

    const langCodeDescription = detectLanguage(displayText);
    const language = languages.find(lang => lang.id === langCodeDescription);

    return (
      <View style={styles.commentContainer}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentBody}>{displayText}</Text>
          {language && <Image source={{ uri: language.flag }} style={styles.commentFlagIcon} />}
        </View>
        <Text style={styles.commentDate}>Created Date: {new Date(item.createdAt).toLocaleDateString()}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => handleTranslateComment(item.id, item.body)}>
            <MaterialIcons name="translate" size={30} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(item.id, 'b1', displayText)}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(item.id, 'a2', displayText)}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(item.id, 'a1', displayText)}
            />
          </View>
          <TouchableOpacity style={styles.iconButton} onPress={() => handlePlayStop(displayText)}>
            <MaterialIcons name={isPlaying ? "stop-circle" : "play-circle"} size={30} color="black" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Ensure proposal is defined before rendering its properties
  if (!proposal) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  const title = translatedTitle || simplifiedItems[proposal.id]?.title || translatedItems[proposal.id]?.title || removeHtmlTags(proposal.title.translations[0].text);
  const description = translatedDescription || simplifiedItems[proposal.id]?.description || translatedItems[proposal.id]?.description || removeHtmlTags(proposal.body.translations[0].text);

  const langCodeDescription = detectLanguage(description);
  const language = languages.find(lang => lang.id === langCodeDescription);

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
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {language && <Image source={{ uri: language.flag }} style={themeStyles.flagIcon} />}
        </View>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => handleTranslateTitleBody(proposal.id, title, description)}>
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(proposal.id, 'b1', description)}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(proposal.id, 'a2', description)}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(proposal.id, 'a1', description)}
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
        data={proposal.comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))}
        keyExtractor={(item) => item.id}
        renderItem={renderComment}
        contentContainerStyle={styles.listContainer}
      />

      <View style={styles.footerContainer}>
        <TouchableOpacity style={styles.publishButton} onPress={() => handlePublish(proposal)}>
          <Text style={styles.publishButtonText}>Participate</Text>
        </TouchableOpacity>
      </View>

      {(isTranslating || isSimplifying || loading) && (
        <View style={themeStyles.activityIndicatorContainer}>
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
              <TouchableOpacity style={themeStyles.iconButton} onPress={handleTranslateTitleBody}>
                <MaterialIcons name="translate" size={24} color="black" />
              </TouchableOpacity>
              <View style={themeStyles.buttonGroup}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() => simplifyText( newComment, 'b1')}
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() => simplifyText( newComment, 'a2')}
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() => simplifyText( newComment, 'a1')}
                />
              </View>
              <TouchableOpacity style={themeStyles.iconButton} onPress={() => setNewComment('')}>
                <MaterialIcons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }} />
            <View style={themeStyles.buttonsInputRow}>
              <View style={themeStyles.buttonInputContainer}>
                <Pressable onPress={() => { setIsLoading(true);openGallery(); }} style={themeStyles.iconAlignCenter}>
                <Ionicons name="images" size={40} color="#48cee1" />
                </Pressable>
              </View>
              <View style={[themeStyles.buttonInputContainer, themeStyles.middleButtonContainer]}>
                <Pressable
                  style={themeStyles.toolbar}
                  onPress={() => {
                    if (voicestate.isRecording) {
                      stopRecognizing();
                    } else {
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
            {isLoading && (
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

const styles = participatoryCommentStyles();
const themeStyles = subsciptionStyles();
export default ParticipatoryCommentScreen;
