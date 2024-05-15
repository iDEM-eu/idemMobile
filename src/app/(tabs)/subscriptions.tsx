import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { View, Image, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView, RefreshControl, Button, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import bannerImage from '@assets/bannerlogo.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import { MaterialIcons } from '@expo/vector-icons';  // Ensure MaterialIcons is imported
import FeatherIcon from '@expo/vector-icons/Feather'; // Make sure to import FeatherIcon correctly

import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import { franc } from 'franc';
import { useCapitoService } from "@hooks/useCapitoService";
//import {translate} from '@utils/translate.js'
import axios from 'axios';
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
  const { capitostate, capitoSimplify, capitoAssistanceAnalysis, capitoAssistanceLexicon, capitoAssistanceScores, capitoAssistanceTokens } = useCapitoService();
  const [isBottomSheetExpanded, setIsBottomSheetExpanded] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [languageFrom, setLanguageFrom] = useState('');
  const [url, setUrl] = useState('https://www.decidim.barcelona/');
  const [isActive, setIsActive] = useState(false); // State to track active status of bottom sheet
  const { top } = useSafeAreaInsets();
  const snapPoints = useMemo(() => ["25%", "50%", "90%"], []);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const injectedJavaScript = `
   var timeoutId = null;
   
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
    console.log('Bottom Sheet is starting to close');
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
// Effect to reset button select state when necessary
const handleWebViewMessage = useCallback((event) => {
  const data = JSON.parse(event.nativeEvent.data);
  console.log(data.type + '---' + data.text.trim());

  // Always clear any existing timer to prevent unintended behavior
  if (selectionTimer) {
    clearTimeout(selectionTimer);
    setSelectionTimer(null);
  }

  if (data.type === 'selection-started') {
    setIsActive(false);  // Reset active status when selection starts
    const timer = setTimeout(() => {
      // Inject JavaScript to check for text selection if needed
      webRef.current?.injectJavaScript(checkTextSelectionScript);
    }, 1500); // Delay to ensure user has stopped interacting
    setSelectionTimer(timer);
  } else if (data.type === 'touchmove' || data.type === 'selection-ended') {
    setIsSelectionStarted(false);
    if (data.type === 'selection-ended' && data.text.trim().length > 0) {
      if ((isButtonSelect)|| (Platform.OS === "ios" ) ){
        setIsButtonSelect(false);  // Reset the button select state
        setSelectedText(data.text);
        setIsActive(true); // Update active status
        setIsBottomSheetExpanded(true);
        bottomSheetRef.current?.expand();  // Expand the bottom sheet if text was selected by button
      } else {
        console.log('NOT from button press');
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
}, [isButtonSelect, selectionTimer]);  // Include isButtonSelect in the dependencies array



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
   console.log(JSON.stringify(navState));
    console.log("Navigating to:", navState.url + " loading State " + navState.loading);
   setCanGoBack(navState.canGoBack);
    setUrl(navState.url); // Update URL state if needed
    setIsLoading(navState.loading);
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
          onMessage={handleWebViewMessage}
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
  handleIndicator: {
    backgroundColor: 'grey',
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  scrollView: {
    width: '100%', // Ensure it takes the full width
   },
  textInput: {
    fontSize: 15, // Slightly reduced for better fit
    paddingLeft:15,
    paddingRight:15,
    fontFamily: 'InterSemi',
    width: '100%', // Ensure it takes the full width of ScrollView
    backgroundColor: "white",
    color: "grey",
    textAlign: 'justify', // Ensure text is justified
    paddingBottom:50
  },
  button: {
    backgroundColor: '#ddd',
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingBottom:10,
    backgroundColor: 'white',
  },
  iconButton: {
    alignItems: 'center',
    padding: 10,
  },
  activityIndicatorStyle: {
    position: 'absolute', // Use absolute positioning to overlay on the screen content
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center', // Center horizontally
    justifyContent: 'center', // Center vertically
    backgroundColor: 'rgba(255,255,255,0.8)', // Optional: Add a semi-transparent overlay
  },

  buttonGroup: {
    flexDirection: 'row', // Assuming horizontal layout
    position: 'relative',
  },
  cover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)', // Semi-transparent white cover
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
    justifyContent: 'flex-start', // Aligns items to the start of the row
    position: 'relative', // Allows absolute positioning within the header
    backgroundColor: '#f3f2fa',
    height: 45,
  },
  backButton: {
    zIndex: 10,
    width: 36, // Ensure it matches the icon size or adjust accordingly
    marginLeft: 10, // Optional, for padding from the screen edge
  },
  bannerContainer: {
    position: 'absolute', // Positions the banner independently of the back button
    left: 0, // Start from the left edge
    right: 0, // End at the right edge
    top: 0, // Align top
    bottom: 0, // Align bottom
    justifyContent: 'center', // Center horizontally
    alignItems: 'center', // Center vertically
  },
  banner: {
    width: 140,
    height: 45,
  },
  spacer: {
    width: 36, // Ensure symmetry only when back button is present
  },
  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)', // Optional: Add a semi-transparent overlay
  },
  buttonContainer: {
    marginTop: 20,
  },
  buttonSimpleContainer: {
    position: 'absolute', // Position over the WebView
    bottom: 0, // Position from the bottom of the screen
    left: 0,
    right: 0,
    alignItems: 'center',  // Center button horizontally within the container
    justifyContent: 'center',  // Center button vertically within the container
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent background
    padding: 10,  // Optional padding around the button
  },
  imageButton: {
    width: 140,  // Example width, should match your image dimensions or desired touch area
    height: 45,  // Example height
    justifyContent: 'center',  // Ensure the image is centered within the button if it's smaller
    alignItems: 'center',  // Ditto above
  },
  image: {
    width: '100%',  // Ensure the image covers the button area
    height: '100%',  // Ensure the image covers the button area
    resizeMode: 'contain',  // Maintain aspect ratio
  }
  
});

export default SubscriptionScreen;
