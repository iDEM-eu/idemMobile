import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { View, Image, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView, RefreshControl, Button, Platform, Modal, TextInput, Dimensions, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, Pressable, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router, useFocusEffect } from 'expo-router';
import bannerImage from '@assets/bannerlogo.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import { MaterialIcons } from '@expo/vector-icons';  // Ensure MaterialIcons is imported
import FeatherIcon from '@expo/vector-icons/Feather'; // Make sure to import FeatherIcon correctly
import { Ionicons } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import { franc } from 'franc';
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from '@context/OCRContextProvider';
//import {translate} from '@utils/translate.js'
import axios from 'axios';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
const SubscriptionScreen = () => {
  const webRef = useRef(null);
  const slideAnim = useRef(new Animated.Value(-150)).current;  // Initial position off-screen
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 4,  // Adjust the speed of the animation
      bounciness: 8  // Control the bounciness of the spring animation
    }).start();
  }, [slideAnim]);

  const bottomSheetRef = useRef(null);
  const [selectionTimer, setSelectionTimer] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isSelectionStarted, setIsSelectionStarted] = useState(false);
  const [isButtonSelect, setIsButtonSelect] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const { voicestate, startRecognizing, stopRecognizing } = useVoiceRecognition();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  const { capitostate, capitoSimplify, capitoAssistanceAnalysis, capitoAssistanceLexicon, capitoAssistanceScores, capitoAssistanceTokens } = useCapitoService();
  const [isBottomSheetExpanded, setIsBottomSheetExpanded] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [languageFrom, setLanguageFrom] = useState('');
  const [url, setUrl] = useState('https://www.limerick.ie/');
  const [isActive, setIsActive] = useState(false); // State to track active status of bottom sheet
  const { top } = useSafeAreaInsets();
  const snapPoints = useMemo(() => [ "75%", "90%"], []);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;


  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [focusedInputName, setFocusedInputName] = useState('');

  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const screenHeight = Dimensions.get('window').height;
  const modalHeight = screenHeight * 0.7;
  const injectedJavaScript = `
  var timeoutId = null;

  document.addEventListener('focusin', (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'input-focused', inputName: event.target.name, inputValue: event.target.value }));
    }
  });

   
   document.addEventListener('touchstart', function() {
     console.log('Touch start detected');

     const text = window.getSelection().toString();
    // if (text) {
       window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'selection-started', text }));

    // }

   });
   document.addEventListener('touchmove', function() {
    const text = window.getSelection().toString();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'touchmove', text }));
 
  });

  
   document.addEventListener('touchend', function(event) {
       const text = window.getSelection().toString();
     if (text) {
      event.preventDefault(); // Prevent default to avoid native UI
      clearTimeout(timeoutId); // Clear the timeout as actual touch end is detected
 
       console.log('Touch end detected with text');
       window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'selection-ended', text }));
       window.getSelection().removeAllRanges();
     }
   }, { passive: false });
 `;
 useEffect(() => {
  console.log('Recording ' +
  voicestate.isRecording );
},[voicestate.isRecording]); 
  const getButtonStyle = (isDisabled) => ({
    shadowColor: 'grey',
    opacity: isDisabled ? 0.5 : 1
  });

   const touchEnd = () => { 
    setIsButtonSelect(true);
    console.log('TOUCH END');
    const touchEndScript = `
    // Create a new touch point
    var touchPoint = new Touch({
      identifier: Date.now(),
      target: document.body,
      clientX: 0, // Set to the coordinates where you need the touch to end or leave them at 0
      clientY: 0,
      radiusX: 2.5,
      radiusY: 2.5,
      rotationAngle: 0,
      force: 1
    });

    // Create the touch event
    var touchEvent = new TouchEvent('touchend', {
      cancelable: true,
      bubbles: true,
      touches: [], // No touches should be actively touching the screen
      targetTouches: [], // No touches on the specific target element
      changedTouches: [touchPoint] // List of touches involved in the event
    });

    // Dispatch the event to the body or another specific element
    document.body.dispatchEvent(touchEvent);
  `;

  // Inject the script to simulate the touchend
  console.log('-=======================>');
  webRef.current?.injectJavaScript(touchEndScript);
  };
  const clearSelection = () => {
    const clearTextSelectionScript = `
      if (window.getSelection) {
        if (window.getSelection().empty) {  // Chrome
          window.getSelection().empty();
        } else if (window.getSelection().removeAllRanges) {  // Firefox
          window.getSelection().removeAllRanges();
        }
      } else if (document.selection) {  // IE?
        document.selection.empty();
      }
    `;
    webRef.current?.injectJavaScript(clearTextSelectionScript);
  };
  const handleCloseStart = useCallback(() => {
    //console.log('Bottom Sheet is starting to close');
    // You can perform additional actions here if needed
    clearSelection();  // Clear selection when the bottom sheet is closed

  }, []);
  const detectLanguage = (text) => {
    console.log(text);
    const langCode = franc(text);
    console.log("Detected language code:", langCode);

    // Convert franc's ISO 639-3 code to ISO 639-1 code if needed
    // Mapping Catalan from ISO 639-3 to ISO 639-1
    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en'

      // Add other languages as necessary
    };

    setLanguageFrom(languageMapping[langCode] || 'und');  // 'und' stands for undefined
  };
  const clearState = () => {
    console.log("CLEAR STATE !!!!");
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
  }
  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    setModalVisible(false); // Hide modal when camera is active
    router.push('/pages/CameraScreen'); // Navigate to InformationScreen
  };
  const handleTranslate = async () => {
    setIsLoading(true); // Show loading indicator
    try {
      /*const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(selectedText)}&langpair=${encodeURIComponent(languageFrom)}|en`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      console.log(data.responseData.translatedText);
      let decodedText;
      try {
        decodedText = decodeURIComponent(data.responseData.translatedText);
      } catch (e) {
        console.error('Failed to decode URI component:', e);
        // Handling the error, fallback or cleanup here
        decodedText = data.responseData.translatedText;  // Fallback to the encoded text
      }

      setSelectedText(decodedText);
      }*/
      const apiUrl = `https://api.mymemory.translated.net/get?q=${selectedText}&langpair=${encodeURIComponent(languageFrom)}|en`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      setSelectedText(data.responseData.translatedText);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };

  const simplifyText = async (proficiency) => {
    setIsLoading(true); // Show loading indicator
    console.log('Load ' + isLoading);
    detectLanguage(selectedText);
    console.log("Language " + languageFrom);

    try {
      const result = await capitoSimplify(selectedText, languageFrom, proficiency);
      setSelectedText(result.content);
    } catch (error) {
      console.error('Error simplifying text:', error);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };
  useEffect(() => {
    // const sampleText = "Hello world, this is a test text.";
    if (selectedText.length > 0)
      detectLanguage(selectedText);
  }, [selectedText]);


  const checkTextSelectionScript = `
  if (window.getSelection().toString().trim().length > 0) {
    const selectedText = window.getSelection().toString();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'confirm-selection', text: selectedText }));
  } else {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'confirm-selection', text: '' }));
  }
`;
const handleWebViewMessage = useCallback((event) => {
  const data = JSON.parse(event.nativeEvent.data);
  console.log(data.type + '---' + data.text?.trim());

  if (data.type === 'input-focused') {
    if (selectionTimer) {
      clearTimeout(selectionTimer);
      setSelectionTimer(null);
      setFocusedInputName(data.inputName);
      setInputValue(data.inputValue); // Set the current value of the input field
      setModalVisible(true);
    }
  } else {
    console.log(data.type + '---' + data.text?.trim());
    if (selectionTimer) {
      clearTimeout(selectionTimer);
      setSelectionTimer(null);
    }
    if (data.type === 'selection-started') {
      setIsActive(false);
      const timer = setTimeout(() => {
        webRef.current?.injectJavaScript(checkTextSelectionScript);
      }, 1500);
      setSelectionTimer(timer);
    } else if (data.type === 'touchmove' || data.type === 'selection-ended') {
      setIsSelectionStarted(false);
      if (data.type === 'selection-ended' && data.text.trim().length > 0) {
        if ((isButtonSelect) || (Platform.OS === "ios")) {
          setIsButtonSelect(false);
          setSelectedText(data.text);
          setIsActive(true);
          setIsBottomSheetExpanded(true);
          bottomSheetRef.current?.expand();
        }
      }
    } else if (data.type === 'confirm-selection') {
      if (data.text.trim().length > 0) {
        setIsSelectionStarted(true);
        console.log('Selection confirmed');
      } else {
        console.log('No selection or selection cleared');
      }
    }
  }
}, [isButtonSelect, selectionTimer]);
  // Effect to handle setting text when results change
  useEffect(() => {
    console.log("state " + voicestate.isRecording);

    if (voicestate.results.length > 0) {
      console.log(inputValue + " " + voicestate.results[0]);
      if (inputValue != voicestate.results[0])
        setInputValue(voicestate.results[0]); // Set the first result as the text
    } else {
      if (voicestate.partialResults.length > 0) {
        setInputValue(voicestate.partialResults[0]); // Set the first result as the text

      }
    }
  }, [voicestate.results, voicestate.partialResults]); // Depend on results and setText function
  useFocusEffect(
    useCallback(() => {
      if (showCamera) {
        setModalVisible(false);
      } else if (recognisedText.length > 0) {
        setModalVisible(true);
        setInputValue(recognisedText);
        resetImageSource(); // Clear the recognised text after setting it
      }

      return () => {
        // Cleanup if needed
      };
    }, [showCamera, recognisedText])
  );
  
  const handleSubmit = () => {
    // Escape special characters in inputValue
    const escapedInputValue = inputValue.replace(/\\/g, '\\\\')
                                        .replace(/'/g, '\\\'')
                                        .replace(/"/g, '\\"')
                                        .replace(/\n/g, '\\n')
                                        .replace(/\r/g, '\\r');
  
    const script = `
      (function() {
        const inputElement = document.getElementsByName('${focusedInputName}')[0];
        inputElement.value = '${escapedInputValue}';
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
  
        // Create a hidden input element to force focus change
        const hiddenInput = document.createElement('input');
        hiddenInput.style.position = 'absolute';
        hiddenInput.style.opacity = 0;
        hiddenInput.style.height = 0;
        hiddenInput.style.width = 0;
        document.body.appendChild(hiddenInput);
        hiddenInput.focus();
        setTimeout(() => {
          document.body.removeChild(hiddenInput);
        }, 10);
        return true;
      })();
    `;
    webRef.current.injectJavaScript(script);
    setModalVisible(false);
    setInputValue('');
  };
  

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    webRef.current?.reload(); // Reload the current page in the WebView
    setRefreshing(false); // You might want to do this on some confirmation from the WebView that the page has reloaded
  }, []);
  const onNavigationStateChange = (navState) => {
    setIsSelectionStarted(false);
    if (selectionTimer) {
      clearTimeout(selectionTimer);
      setSelectionTimer(null);
  }
  // console.log(JSON.stringify(navState));
    console.log("Navigating to:", navState.url + " loading State " + navState.loading);
   setCanGoBack(navState.canGoBack);
    setUrl(navState.url); // Update URL state if needed
    setIsLoading(navState.loading);
  };
  const isValidUrl = (url) => {
    const unwantedPatterns = [
      'doubleclick.net',
      'googleadservices.com',
      'adservice.google.com',
    ];
    return !unwantedPatterns.some(pattern => url.includes(pattern));
  };


  
  const onShouldStartLoadWithRequest = (request) => {
    if (request.url === 'about:blank' || !isValidUrl(request.url)) {
      return false;
    }

    if (request.url !== url) {
      setUrl(request.url);
      return false;
    }
    return true;
  };


  const handleError = (syntheticEvent) => {
    console.log('<<<<<<<<<<<<<<<<<handleError >>>>>>>>>>>>>>>>>>>>>');
    const { nativeEvent } = syntheticEvent;
    Alert.alert(
      'Navigation Error',
      `Failed to load ${nativeEvent.url}: ${nativeEvent.description}`
    );
    setIsLoading(false);
  };

  const handleBottomSheetChange = useCallback((index) => {
    // Set state based on whether the bottom sheet is fully expanded or not
    setIsBottomSheetExpanded(index === 0);
  }, []);
  
  const goBack = () => {
    if (webRef.current) {
      webRef.current.goBack();
    }
  };

  const onTranslate = useCallback(async () => {

  
    const options = {
      method: 'GET',
      url: 'https://nlp-translation.p.rapidapi.com/v1/translate',
      params: {
        text: 'Hello, world!!',
        to: 'es',
        from: 'en'
      },
      headers: {
        'X-RapidAPI-Key': '4fd2dd1833mshf670f9d8036560fp170dd3jsn703f64a3fdec',
        'X-RapidAPI-Host': 'nlp-translation.p.rapidapi.com'
      }
    };
    
    try {
      const response = await axios.request(options);
      console.log(response.data);
    } catch (error) {
      console.error(error);
    }
  }, [selectedText, languageFrom]); // Make sure to include all dependencies used in the callback
  useEffect(() => {
    let isActive = true;
    console.log('Use Effect Text')
    const fetchScores = async () => {
      try {

        if (inputValue.length > 0) {
          console.log('1');

            console.log('2');
            const score = await capitoAssistanceScores(inputValue, "en");
            console.log('3');
           if (isActive) {
            console.log('4');
              seta1Score(score.a1.combined);
              seta2Score(score.a2.combined);
              setb1Score(score.b1.combined);
              setttlScore(100 - Math.ceil((score.a1.combined + score.a2.combined + score.b1.combined) / 3));
             console.log('ttlscore ' + ttlScore)
              }

          
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchScores();
    return () => { isActive = false; }; // Cleanup function to avoid setting state on unmounted component
  }, [inputValue]); // Dependency on 'text' ensures this effect runs every time 'text' changes

  return (
    <SafeAreaView style={{ flex: 1, paddingTop: top }}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
      <View style={styles.header}>
  {canGoBack && (
    <TouchableOpacity onPress={goBack} style={styles.backButton}>
      <FeatherIcon name="chevron-left" size={36} color="#000" />
    </TouchableOpacity>
  )}
  <View style={styles.bannerContainer}>
  <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
  </View>
  <View style={styles.spacer} />
</View>

        <WebView
          ref={webRef}
          source={{ uri: url }}
          style={{ flex: 1 }}
          javaScriptEnabled={true}
          injectedJavaScript={injectedJavaScript}
            onNavigationStateChange={onNavigationStateChange}
            onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
          onMessage={handleWebViewMessage}
          onError={handleError}
          startInLoadingState
          renderLoading={() => <ActivityIndicator size="large" color="#48cee1" />}
        />
                  {isLoading && (
    <View style={styles.loadingOverlay}>
      <ActivityIndicator size="large" color="#48cee1" />
    </View>
  )}
{isSelectionStarted && (
  <View style={styles.buttonSimpleContainer}>
    <TouchableOpacity onPress={() => { console.log('Button click'); touchEnd(); }} style={styles.imageButton}>
      <Image source={{ uri: bannerImageUri }} style={styles.image} />
    </TouchableOpacity>
  </View>
)}
 
        <BottomSheet
          ref={bottomSheetRef}
          index={-1}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          onChange={handleBottomSheetChange}
          onClose={handleCloseStart}
          backgroundStyle={[styles.bottomSheetBackground]} // Dynamic opacity
          handleIndicatorStyle={styles.handleIndicator}
        >
<View style={styles.contentContainer}>
  <View style={styles.bannerModal}>
    <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
  </View>

  <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.iconButton} onPress={handleTranslate}>
                <MaterialIcons name="translate" size={24} color="black" />
              </TouchableOpacity>
              <View style={styles.buttonGroup}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('b1')}
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('a2')}
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('a1')}
                />

                {languageFrom === 'ca' && (
                  <View style={styles.cover}>
                    {/* Optional: Add text or icon to indicate disabled */}
                  </View>
                )}
              </View>


              <TouchableOpacity style={styles.iconButton} onPress={() => bottomSheetRef.current?.close()}>
                <MaterialIcons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
  <BottomSheetScrollView contentContainerStyle={styles.scrollView}>
    <Text style={styles.textInput}>
      {selectedText}
    </Text>


            </BottomSheetScrollView>
          </View>
        </BottomSheet>
        <Modal
  animationType="slide"
  transparent={true}
  visible={modalVisible}
  onRequestClose={() => setModalVisible(false)}
>
<KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={styles.modalContainer}
  >

    <View style={[styles.modalContent]}>
    <View style={styles.bannerModal}>
    <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
  </View>
      {inputValue.length > 0 && (
        <AnimatedProgressBar
          percentage={ttlScore}
          colors={['#72e88b', '#F6C658', '#E76262']}
          duration={500}
        />
      )}
      <TextInput
        placeholder="Enter text"
        value={inputValue}
        onChangeText={setInputValue}
        style={styles.modalInput}
        multiline={true}
      />


            <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.iconButton} onPress={handleTranslate}>
                <MaterialIcons name="translate" size={24} color="black" />
              </TouchableOpacity>
              <View style={styles.buttonGroup}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('b1')}
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('a2')}
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() => languageFrom !== 'ca' && simplifyText('a1')}
                />

                {languageFrom === 'ca' && (
                  <View style={styles.cover}>
                    {/* Optional: Add text or icon to indicate disabled */}
                  </View>
                )}
              </View>


              <TouchableOpacity style={styles.iconButton} onPress={() => setInputValue('')}>
                <MaterialIcons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }} />
 
            <View style={styles.buttonsInputRow}>
          <View style={styles.buttonInputContainer}>
            <Pressable onPress={() => { clearState(); openGallery(); }} style={styles.iconAlignCenter}>
              <Ionicons name="images" size={40} color="#48cee1" />
            </Pressable>
          </View>
          <View style={[styles.buttonInputContainer, styles.middleButtonContainer]}>
            <Pressable
              style={styles.toolbar}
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
                size={60} // Reduced size for the modal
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
          <TouchableOpacity style={styles.footerButton} onPress={() =>{setInputValue('');handleSubmit();}}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Submit</Text>
          </TouchableOpacity>
        </View>
     
    </View>

  </KeyboardAvoidingView>
</Modal>

        {(isLoading) && (
          <View style={styles.activityIndicatorStyle}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d8e0e5',
  },
  bannerModal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  bottomSheetBackground: {
    backgroundColor: 'lightgrey',
    opacity: 0.8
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
  handleIndicator: {
    backgroundColor: 'grey',
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  scrollView: {
    width: '100%',
  },
  textInput: {
    fontSize: 12,
    paddingLeft: 15,
    paddingRight: 15,
    fontFamily: 'InterSemi',
    width: '100%',
    backgroundColor: "white",
    color: "grey",
    textAlign: 'justify',
    paddingBottom: 50
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingBottom: 10,
    backgroundColor: 'white',
  },
  iconButton: {
    alignItems: 'center',
    padding: 10,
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
  buttonGroup: {
    flexDirection: 'row',
    position: 'relative',
  },
  cover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
    backgroundColor: '#f3f2fa',
    height: 45,
  },
  backButton: {
    zIndex: 10,
    width: 36,
    marginLeft: 10,
  },
  bannerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  banner: {
    width: 140,
    height: 45,
  },
  spacer: {
    width: 36,
  },
  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  buttonContainer: {
    marginTop: 20,
  },
  buttonSimpleContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 10,
  },
  imageButton: {
    width: 140,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '95%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'flex-start', // Align content at the top
    position: 'relative', // Required to make the absolute positioning of footer work
  },
  modalInput: {
    width: '100%',
    fontSize: 20,
    fontFamily: 'InterSemi',
    minHeight: 100, // Starting height of the TextInput
    maxHeight: 200,
    color: 'grey',
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    borderRadius: 20,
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
  submitButton: {
    backgroundColor: 'blue',
    flex: 1,
    marginLeft: 10,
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
  cancelButton: {
    backgroundColor: 'grey',
    flex: 1,
    marginRight: 10,
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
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
  middleButtonContainer: {
    // Additional styling for the middle button container if needed
  },
  iconAlignCenter: {
    // Additional styling for aligning icons if needed
  },
  toolbar: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 30,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});


export default SubscriptionScreen;
