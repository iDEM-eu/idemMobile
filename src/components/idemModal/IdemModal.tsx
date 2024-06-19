import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TextInput, Image, TouchableOpacity, Pressable, ActivityIndicator, Platform } from 'react-native';
import Modal from 'react-native-modal';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
import { franc } from 'franc';
import * as Speech from 'expo-speech';
import { useVoiceRecognition } from '@hooks/useVoiceRecognition';
import { useCapitoService } from '@hooks/useCapitoService';
import { useCamera } from '@context/OCRContextProvider';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import bannerImage from '@assets/images/bannerlogo.png';
import { useRouter } from 'expo-router'; // Import useRouter

const IdemModal = ({
  modalVisible,
  setModalVisible,
  handleSubmit,
  handleCancel,
}) => {
  const { voicestate, startRecognizing, stopRecognizing } = useVoiceRecognition();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  const { capitoSimplify, capitoAssistanceScores } = useCapitoService();
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const router = useRouter(); // Use useRouter hook

  const [newComment, setNewComment] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ttlScore, setttlScore] = useState(0);

  const clearState = () => {
    setNewComment('');
    setttlScore(0);
  };

  const handleTranslateModal = async () => {
    setIsTranslating(true);
    const langCodeTitle = franc(newComment);
    const languageMapping = { 'cat': 'ca', 'spa': 'es', 'eng': 'en', 'fra': 'fr', 'und': 'en' };
    const detectedLangTitle = languageMapping[langCodeTitle] || 'en';

    try {
      if (detectedLangTitle !== 'en') {
        const translatedTitle = await translateText(newComment, detectedLangTitle);
        setNewComment(translatedTitle);
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  const translateText = async (text, languageFrom) => {
    const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, '');
    text = removeHtmlTags(text);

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
        return data.responseData.translatedText;
      })
    );

    return translatedBlocks.join(' ');
  };

  const simplifyText = async (text, proficiency) => {
    setIsLoading(true);
    const detectedLanguage = detectLanguage(text);
    try {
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
    const langCode = franc(text);
    const languageMapping = { 'cat': 'ca', 'spa': 'es', 'eng': 'en', 'fra': 'fr', 'und': 'en' };
    return languageMapping[langCode] || 'und';
  };

  const handleSpeechDone = () => setIsPlaying(false);

  const handlePlayStop = (textToSpeak) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      const options = { onDone: handleSpeechDone, language: 'en-US' };
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);

  useEffect(() => {
    let isActive = true;
    const fetchScores = async () => {
      try {
        if (newComment.length > 0) {
          const score = await capitoAssistanceScores(newComment, 'en');
          if (isActive) {
            setttlScore(100 - Math.ceil((score.a1.combined + score.a2.combined + score.b1.combined) / 3));
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchScores();
    return () => { isActive = false; };
  }, [newComment]);

  useEffect(() => {
    if (voicestate.results.length > 0 && newComment !== voicestate.results[0]) {
      setNewComment(voicestate.results[0]);
    } else if (voicestate.partialResults.length > 0) {
      setNewComment(voicestate.partialResults[0]);
    }
  }, [voicestate.results, voicestate.partialResults]);

  useEffect(() => {
    if (showCamera) {
      setModalVisible(false);
    } else if (recognisedText.length > 0) {
      setModalVisible(true);
      setNewComment(recognisedText);
      resetImageSource();
    }
    if (!isRecognising) {
      setIsLoading(false);
    }
  }, [showCamera, recognisedText, isRecognising]);

  useEffect(() => {
    if (modalVisible) {
      clearState();
      stopRecognizing();
      Speech.stop();
      setIsPlaying(false);
    }
  }, [modalVisible]);

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push('/CameraScreen'); // Navigate to camera
  };

  return (
    <Modal isVisible={modalVisible} style={styles.modal}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.bannerModal}>
            <Image style={styles.banner} source={{ uri: bannerImageUri }} />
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
            style={styles.modalInput}
            multiline
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.iconButton} onPress={handleTranslateModal}>
              <MaterialIcons name="translate" size={30} color="black" />
            </TouchableOpacity>
            <View style={styles.buttonGroup}>
              <CustomButtonComponent
                iconUri={b1ImageUri}
                onPress={() => simplifyText(newComment, 'b1')}
              />
              <CustomButtonComponent
                iconUri={a2ImageUri}
                onPress={() => simplifyText(newComment, 'a2')}
              />
              <CustomButtonComponent
                iconUri={a1ImageUri}
                onPress={() => simplifyText(newComment, 'a1')}
              />
            </View>
            <TouchableOpacity style={styles.iconButton} onPress={() => setNewComment('')}>
              <MaterialIcons name="close" size={30} color="black" />
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1 }} />

          <View style={styles.buttonsInputRow}>
            <View style={styles.buttonInputContainer}>
              <Pressable onPress={() => { clearState(); setIsLoading(true); openGallery(); }} style={styles.iconAlignCenter}>
                <Ionicons name="images" size={40} color="#48cee1" />
              </Pressable>
            </View>
            <View style={[styles.buttonInputContainer, styles.middleButtonContainer]}>
              <Pressable
                style={styles.toolbar}
                onPress={() => {
                  if (voicestate.isRecording) {
                    stopRecognizing();
                  } else {
                    clearState();
                    startRecognizing();
                  }
                }}
              >
                <Ionicons
                  name={voicestate.isRecording ? 'stop-circle-outline' : 'mic-circle-outline'}
                  size={60}
                  color="#48cee1"
                />
              </Pressable>
            </View>
            <View style={styles.buttonInputContainer}>
              <Pressable onPress={() => { clearState(); toggleCamera(); }} style={styles.iconAlignCenter}>
                <Ionicons name="camera" size={40} color="#48cee1" />
              </Pressable>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.footerButton} onPress={() => { handleCancel(); clearState(); }}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerButton} onPress={() => { handleSubmit(newComment); clearState(); }}>
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>

          {isLoading && (
            <View style={styles.activityIndicatorStyle}>
              <ActivityIndicator size="large" color="#48cee1" />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0, // Removes default margin
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
  },
  modalContent: {
    flex: 1,
    width: '100%',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'flex-start', // Align content at the top
    position: 'relative', // Required to make the absolute positioning of footer work
    backgroundColor: 'white', // Ensure the content background is white
  },
  bannerModal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  banner: {
    width: 140,
    height: 45,
  },
  modalInput: {
    width: '100%',
    fontSize: 20,
    minHeight: 100, // Starting height of the TextInput
    maxHeight: 200,
    color: 'grey',
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    borderRadius: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: 'transparent',
  },
  iconButton: {
    alignItems: 'center',
    padding: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    position: 'relative',
  },
  buttonsInputRow: {
    flexDirection: 'row',
    backgroundColor: '#fff', // Set the background color to white
    alignItems: 'center', // Ensure the items are vertically centered
    justifyContent: 'space-between',
    paddingHorizontal: 10, // Adjust as necessary for spacing from screen edges
    paddingVertical: 10,
    borderRadius: 10,
    marginVertical: 10,
    width: '100%', // Full width of the modal
  },
  buttonInputContainer: {
    flex: 1, // Flex applied to ensure equal spacing
    alignItems: 'center', // Center horizontally in container
    justifyContent: 'center', // Center vertically in container
  },
  toolbar: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 30,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconAlignCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooter: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'white', // Ensures the footer is distinct
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  footerButton: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: 'blue',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activityIndicatorStyle: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
});

export default IdemModal;
