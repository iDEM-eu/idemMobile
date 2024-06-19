import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { View, Image, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView, RefreshControl, Button, Platform, TextInput, Dimensions, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, Pressable, Alert, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';
import Modal from 'react-native-modal';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router, useFocusEffect } from 'expo-router';
import decidimbannerImage from '@assets/images/decidimbanner.png';
import bannerImage from '@assets/images/bannerlogo.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import { MaterialIcons } from '@expo/vector-icons';  // Ensure MaterialIcons is imported
import FeatherIcon from '@expo/vector-icons/Feather'; // Make sure to import FeatherIcon correctly
import { Ionicons } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import ParticipatoryProcessList from '@/components/participate/ParticipatoryProcessList'; // Ensure the correct import
import { franc } from 'franc';
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from "@context/OCRContextProvider";
//import {translate} from '@utils/translate.js'
import axios from "axios";
import AnimatedProgressBar from "@components/progressBar/ProgressBar";
import { participatoryStyles } from "@styles/ParticipatoryStyles";
import { useThemeContext } from "../context/ThemeContextProvider";
import { usePlatformContext } from "@context/PlatformContextProvider";
import { Colors } from "react-native/Libraries/NewAppScreen";
import { colorTheme } from "@styles/ColorTheme";

const SubscriptionScreen = () => {
  const styles = participatoryStyles();
  const themeColors = colorTheme();
  const { selectedPlatform } = usePlatformContext();
  const webRefer = useRef(null);
  const slideAnim = useRef(new Animated.Value(-150)).current; // Initial position off-screen
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 4, // Adjust the speed of the animation
      bounciness: 8, // Control the bounciness of the spring animation
    }).start();
  }, [slideAnim]);

  const bottomSheetRef = useRef(null);
  const [selectionTimer, setSelectionTimer] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isSelectionStarted, setIsSelectionStarted] = useState(false);
  const [isButtonSelect, setIsButtonSelect] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const { voicestate, startRecognizing, stopRecognizing } =
    useVoiceRecognition();
  const {
    openGallery,
    resetPhotoPath,
    resetImageSource,
    recognisedText,
    showCamera,
    setEnableCamera,
    isRecognising,
  } = useCamera();
  const {
    capitostate,
    capitoSimplify,
    capitoAssistanceAnalysis,
    capitoAssistanceLexicon,
    capitoAssistanceScores,
    capitoAssistanceTokens,
  } = useCapitoService();
  const [isBottomSheetExpanded, setIsBottomSheetExpanded] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [languageFrom, setLanguageFrom] = useState("");
  const [url, setUrl] = useState(selectedPlatform?.url || "");
  const [isActive, setIsActive] = useState(false); // State to track active status of bottom sheet
  const { top } = useSafeAreaInsets();
  const snapPoints = useMemo(() => [ "75%", "90%"], []);
  const [isWebView, setIsWebView] = useState(selectedPlatform?.webview || false);
  let bannerImageUri = '';
  if (selectedPlatform?.webview) {
    bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  }else{
    bannerImageUri = Image.resolveAssetSource(decidimbannerImage).uri;
 
  }
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [focusedInputName, setFocusedInputName] = useState("");
  const [focusedInputIndex, setFocusedInputIndex] = useState(-1);

  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const screenHeight = Dimensions.get("window").height;
  const modalHeight = screenHeight * 0.7;
  const injectedJavaScript = `
  // Function to handle CKEditor instances
  function setupCKEditorListeners() {
    for (var instance in CKEDITOR.instances) {
      CKEDITOR.instances[instance].on('focus', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ckeditor-focused', inputName: this.name, inputValue: this.getData(), elementIndex: Array.from(document.getElementsByName(this.name)).indexOf(document.getElementsByName(this.name)[0]) }));
      });
      CKEDITOR.instances[instance].on('blur', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ckeditor-blurred', inputName: this.name }));
      });
    }
  }

  // Initial setup for CKEditor instances
  window.addEventListener('load', function() {
    setupCKEditorListeners();
  });

  // Observe DOM changes to dynamically detect CKEditor instances
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) {
        setupCKEditorListeners();
        console.log('DOM mutation detected, setting up CKEditor listeners');
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Detect focus on input or textarea elements
  document.addEventListener('focusin', (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'input-focused', inputName: event.target.name || event.target.id, inputValue: event.target.value, elementIndex: Array.from(document.getElementsByName(event.target.name || event.target.id)).indexOf(event.target) }));
    }
  });

  // Handle touch events for text selection
  document.addEventListener('touchstart', function() {
    const text = window.getSelection().toString();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'selection-started', text }));
  });

  document.addEventListener('touchmove', function() {
    const text = window.getSelection().toString();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'touchmove', text }));
  });

  document.addEventListener('touchend', function(event) {
    const text = window.getSelection().toString();
    if (text) {
      event.preventDefault();
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'selection-ended', text }));
      window.getSelection().removeAllRanges();
    }
  }, { passive: false });
`;









useFocusEffect(
  useCallback(() => {
    setIsWebView(selectedPlatform?.webview || false); // Update local state based on the selected platform
    if (selectedPlatform?.webview) {
      setUrl(selectedPlatform.url);
    } else {
      setUrl(''); // Clear URL if webview is not enabled
    }
  }, [selectedPlatform])
);




  useEffect(() => {
    // console.log('Recording ' +
    // voicestate.isRecording );
  }, [voicestate.isRecording]);
  const getButtonStyle = (isDisabled: any) => ({
    shadowColor: "grey",
    opacity: isDisabled ? 0.5 : 1,
  });

  const touchEnd = () => {
    setIsButtonSelect(true);
    console.log("TOUCH END");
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
    console.log("-=======================>");
    webRefer.current?.injectJavaScript(touchEndScript);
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
    //webRefer.current?.injectJavaScript(clearTextSelectionScript);
  };
  const handleCloseStart = useCallback(() => {
    //console.log('Bottom Sheet is starting to close');
    // You can perform additional actions here if needed
    clearSelection(); // Clear selection when the bottom sheet is closed
  }, []);
  const detectLanguage = (text: any) => {
    console.log(text);
    const langCode = franc(text);
    console.log("Detected language code:", langCode);

    // Convert franc's ISO 639-3 code to ISO 639-1 code if needed
    const languageMapping = {
      cat: "ca",
      spa: "es",
      eng: "en",
      // Add other languages as necessary
    };

    return languageMapping[langCode] || "und"; // 'und' stands for undefined
  };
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
    setModalVisible(false); // Hide modal when camera is active
    router.push("/pages/CameraScreen"); // Navigate to InformationScreen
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
      const apiUrl = `https://api.mymemory.translated.net/get?q=${selectedText}&langpair=${encodeURIComponent(
        languageFrom
      )}|en`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      setSelectedText(data.responseData.translatedText);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };

  const simplifyText = async (input: any, text: any, proficiency: any) => {
    setIsLoading(true); // Show loading indicator
    console.log("Load " + isLoading);

    const detectedLanguage = detectLanguage(text);
    console.log(
      "Detected Language: " +
        detectedLanguage +
        " prof " +
        proficiency +
        " text " +
        text
    );

    if (detectedLanguage === "und") {
      setLanguageFrom("en");
    } else {
      setLanguageFrom(detectedLanguage);
    }

    try {
      const result = await capitoSimplify(
        text,
        detectedLanguage === "und" ? "en" : detectedLanguage,
        proficiency
      );
      if (input === false) {
        setSelectedText(result.content);
      } else {
        setInputValue(result.content);
      }
    } catch (error) {
      console.error("Error simplifying text:", error);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };
  useEffect(() => {
    // const sampleText = "Hello world, this is a test text.";
    if (selectedText.length > 0) {
      const detectedLanguage = detectLanguage(selectedText);

      if (detectedLanguage === "und") {
        setLanguageFrom("en");
      } else {
        setLanguageFrom(detectedLanguage);
      }
    }
  }, [selectedText]);

  const checkTextSelectionScript = `
  if (window.getSelection().toString().trim().length > 0) {
    const selectedText = window.getSelection().toString();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'confirm-selection', text: selectedText }));
  } else {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'confirm-selection', text: '' }));
  }
`;
  const handleWebViewMessage = useCallback(
    (event: any) => {
      const data = JSON.parse(event.nativeEvent.data);
      console.log(
        `${data.type} --- ${data.inputType} --- ${data.inputName} --- ${data.inputValue} --- ${data.elementIndex}`
      );

      if (data.type === "input-focused" || data.type === "ckeditor-focused") {
        if (selectionTimer) {
          console.log("INPUT - FOCUS");
          clearTimeout(selectionTimer);
          setSelectionTimer(null);
          if (
            data.inputType !== "submit" &&
            data.inputType !== "password" &&
            data.inputType !== "email" &&
            data.inputName !== "login" &&
            data.inputName !== "name" &&
            !data.inputName.includes("pass") &&
            !data.inputName.includes("button")
          ) {
            setFocusedInputName(data.inputName);
            setFocusedInputIndex(data.elementIndex);
            setInputValue(stripHtmlTags(data.inputValue)); // Set the current value of the input field, stripped of HTML
            hideKeyBoard();
            setTimeout(() => {
              setModalVisible(true);
            }, 100);
          }
        } else {
          if (data.type === "ckeditor-focused") {
            console.log("ckeditor-focused");
            setFocusedInputName(data.inputName);
            setFocusedInputIndex(data.elementIndex);
            setInputValue(stripHtmlTags(data.inputValue)); // Set the current value of the input field, stripped of HTML
            hideKeyBoard();
            setTimeout(() => {
              setModalVisible(true);
            }, 100);
          }
        }
      } else {
        console.log(data.type + "---" + data.text?.trim());
        if (selectionTimer) {
          clearTimeout(selectionTimer);
          setSelectionTimer(null);
        }
        if (data.type === "selection-started") {
          setIsActive(false);
          const timer = setTimeout(() => {
            webRefer.current?.injectJavaScript(checkTextSelectionScript);
          }, 1500);
          setSelectionTimer(timer);
        } else if (
          data.type === "touchmove" ||
          data.type === "selection-ended"
        ) {
          setIsSelectionStarted(false);
          if (
            data.type === "selection-ended" &&
            data.text &&
            data.text.trim().length > 0
          ) {
            if (isButtonSelect || Platform.OS === "ios") {
              setIsButtonSelect(false);
              setSelectedText(stripHtmlTags(data.text)); // Set the selected text, stripped of HTML
              setIsActive(true);
              setIsBottomSheetExpanded(true);
              bottomSheetRef.current?.expand();
            }
          }
        } else if (data.type === "confirm-selection") {
          if (data.text && data.text.trim().length > 0) {
            setIsSelectionStarted(true);
            console.log("Selection confirmed");
          } else {
            console.log("No selection or selection cleared");
          }
        }
      }
    },
    [isButtonSelect, selectionTimer]
  );

  const stripHtmlTags = (input: any) => {
    return input.replace(/<\/?[^>]+(>|$)/g, "");
  };

  useEffect(() => {
    // console.log("state " + voicestate.isRecording);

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
    console.log("Stop Recognizing");
    // if(isRecognising)
    stopRecognizing();
    const escapedInputValue = inputValue
      .replace(/\\/g, "\\\\")
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r");

    // Log the focused input name, value, and index
    console.log(
      "Input Name: " +
        focusedInputName +
        " Value: " +
        escapedInputValue +
        " Index: " +
        focusedInputIndex
    );

    const script = `
      (function() {
        // Capture the current scroll position
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
  
        if (CKEDITOR.instances['${focusedInputName}']) {
          CKEDITOR.instances['${focusedInputName}'].setData('${escapedInputValue}');
          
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
            // Force re-rendering by blurring and focusing the CKEditor instance
            CKEDITOR.instances['${focusedInputName}'].focusManager.blur(true);
          }, 3000); // Increased timeout to ensure focus change is registered
            
        } else {
          const inputElements = document.getElementsByName('${focusedInputName}');
          if (inputElements && inputElements[${focusedInputIndex}]) {
            const inputElement = inputElements[${focusedInputIndex}];
            inputElement.value = '${escapedInputValue}';
            inputElement.dispatchEvent(new Event('input', { bubbles: true }));
            inputElement.dispatchEvent(new Event('change', { bubbles: true }));
  
            // Trigger form validation manually
            const formElement = inputElement.form;
            if (formElement) {
              formElement.reportValidity();
            }
            
            // Blurring and focusing to force re-rendering
            inputElement.blur();
            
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
            
            inputElement.focus();
            
            // Scroll back to the original position after all operations
            window.scrollTo({ top: scrollTop, left: scrollLeft, behavior: 'instant' });
          }
        }
        return true;
      })();
    `;
    webRefer.current.injectJavaScript(script);
    setModalVisible(false);
    setInputValue("");
  };

  const hideKeyBoard = async () => {
    console.log("keyboard dismiss");
    Keyboard.dismiss();
  };
  const handleCancel = () => {
    stopRecognizing();
    // Log the focused input name, value, and index
    console.log(
      "Input Name: " + focusedInputName + " Index: " + focusedInputIndex
    );

    const script = `
      (function() {
        // Capture the current scroll position
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
  
        if (CKEDITOR.instances['${focusedInputName}']) {
              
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
            // Force re-rendering by blurring and focusing the CKEditor instance
            CKEDITOR.instances['${focusedInputName}'].focusManager.blur(true);
          }, 1000); // Increased timeout to ensure focus change is registered
            
        } else {
          const inputElements = document.getElementsByName('${focusedInputName}');
          if (inputElements && inputElements[${focusedInputIndex}]) {
            const inputElement = inputElements[${focusedInputIndex}];
            inputElement.dispatchEvent(new Event('input', { bubbles: true }));
            inputElement.dispatchEvent(new Event('change', { bubbles: true }));
  
            // Trigger form validation manually
            const formElement = inputElement.form;
            if (formElement) {
              formElement.reportValidity();
            }
            
            // Blurring and focusing to force re-rendering
            inputElement.blur();
            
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
            
            inputElement.focus();
            
            // Scroll back to the original position after all operations
            window.scrollTo({ top: scrollTop, left: scrollLeft, behavior: 'instant' });
          }
        }
        return true;
      })();
    `;
    webRefer.current.injectJavaScript(script);
    setModalVisible(false);
    setInputValue("");
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    //webRef.current?.reload(); // Reload the current page in the WebView
    setRefreshing(false); // You might want to do this on some confirmation from the WebView that the page has reloaded
  }, []);
  const onNavigationStateChange = (navState: any) => {
    setIsSelectionStarted(false);
    if (selectionTimer) {
      clearTimeout(selectionTimer);
      setSelectionTimer(null);
    }
    // console.log(JSON.stringify(navState));
    console.log(
      "Navigating to:",
      navState.url + " loading State " + navState.loading
    );
    setCanGoBack(navState.canGoBack);
    setUrl(navState.url); // Update URL state if needed
    setIsLoading(navState.loading);
  };
  const isValidUrl = (url: any) => {
    const unwantedPatterns = [
      "doubleclick.net",
      "googleadservices.com",
      "adservice.google.com",
    ];
    return !unwantedPatterns.some((pattern) => url.includes(pattern));
  };

  const onShouldStartLoadWithRequest = (request: any) => {
    if (request.url === "about:blank" || !isValidUrl(request.url)) {
      return false;
    }

    if (request.url !== url) {
      setUrl(request.url);
      return false;
    }
    return true;
  };

  const handleError = (syntheticEvent: any) => {
    console.log("<<<<<<<<<<<<<<<<<handleError >>>>>>>>>>>>>>>>>>>>>");
    const { nativeEvent } = syntheticEvent;
    Alert.alert(
      "Navigation Error",
      `Failed to load ${nativeEvent.url}: ${nativeEvent.description}`
    );
    setIsLoading(false);
  };

  const handleBottomSheetChange = useCallback((index: any) => {
    // Set state based on whether the bottom sheet is fully expanded or not
    setIsBottomSheetExpanded(index === 0);
  }, []);

  const goBack = () => {
    if (webRefer.current) {
      webRefer.current.goBack();
    }
  };

  const onTranslate = useCallback(async () => {
    const options = {
      method: "GET",
      url: "https://nlp-translation.p.rapidapi.com/v1/translate",
      params: {
        text: "Hello, world!!",
        to: "es",
        from: "en",
      },
      headers: {
        "X-RapidAPI-Key": "4fd2dd1833mshf670f9d8036560fp170dd3jsn703f64a3fdec",
        "X-RapidAPI-Host": "nlp-translation.p.rapidapi.com",
      },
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
    // console.log('Use Effect Text')
    const fetchScores = async () => {
      try {
        if (inputValue.length > 0) {
          //console.log('1');

          //console.log('2');
          const score = await capitoAssistanceScores(inputValue, "en");
          //console.log('3');
          if (isActive) {
            //console.log('4');
            seta1Score(score.a1.combined);
            seta2Score(score.a2.combined);
            setb1Score(score.b1.combined);
            setttlScore(
              100 -
                Math.ceil(
                  (score.a1.combined + score.a2.combined + score.b1.combined) /
                    3
                )
            );
            //   console.log('ttlscore ' + ttlScore)
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchScores();
    return () => {
      isActive = false;
    }; // Cleanup function to avoid setting state on unmounted component
  }, [inputValue]); // Dependency on 'text' ensures this effect runs every time 'text' changes
  const theme = useThemeContext();
  return (
    <SafeAreaView style={[styles.page,{backgroundColor:themeColors.background}]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container,{backgroundColor:themeColors.background}]}>
      <View style={[styles.header,{backgroundColor:themeColors.background}]}>
  {canGoBack && (
    <TouchableOpacity onPress={goBack} style={styles.backButton}>
      <FeatherIcon name="chevron-left" size={36} color={theme === 'light'?  "#000" : "#fff"} />
    </TouchableOpacity>
  )}
  <View style={styles.bannerContainer}>
  {selectedPlatform?.webview ? (
        <Image style={{ width: '35%', height: 45 }} source={{ uri: bannerImageUri }} />
      ) : (
        <Image style={{ width: '60%', height: 45 }} source={{ uri: bannerImageUri }} />
      )}
  </View>
  <View style={styles.spacer} />
</View>
{isWebView ? (
<WebView
 source={{ uri: url }}
 style={{ flex: 1 }}
        ref={webRefer}
        javaScriptEnabled={true}
        injectedJavaScript={injectedJavaScript}
        onMessage={handleWebViewMessage}
        onNavigationStateChange={onNavigationStateChange}
        onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
        onError={handleError}
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" color="#48cee1" />}
      />
    ) : (
      <View style={styles.noWebViewContainer}>
        <ParticipatoryProcessList />
      </View>
    )}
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
          backgroundStyle={[styles.bottomSheetBackground,{backgroundColor:themeColors.border}]} // Dynamic opacity
         
        >
          <View style={styles.contentContainer}>
            <View style={styles.bannerModal}>
              <Image
                style={{ width: 140, height: 45 }}
                source={{ uri: bannerImageUri }}
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={handleTranslate}
              >
                <MaterialIcons name="translate" size={24} color="black" />
              </TouchableOpacity>
              <View style={styles.buttonGroup}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  onPress={() =>
                    languageFrom !== "ca" &&
                    simplifyText(false, selectedText, "b1")
                  }
                />
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  onPress={() =>
                    languageFrom !== "ca" &&
                    simplifyText(false, selectedText, "a2")
                  }
                />
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  onPress={() =>
                    languageFrom !== "ca" &&
                    simplifyText(false, selectedText, "a1")
                  }
                />

                {languageFrom === "ca" && (
                  <View style={styles.cover}>
                    {/* Optional: Add text or icon to indicate disabled */}
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => bottomSheetRef.current?.close()}
              >
                <MaterialIcons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <BottomSheetScrollView contentContainerStyle={styles.scrollView}>
              <Text style={styles.textInput}>{selectedText}</Text>
            </BottomSheetScrollView>
          </View>
        </BottomSheet>
        <Modal isVisible={modalVisible}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalContainer}
          >
            <View style={[styles.modalContent]}>
              <View style={styles.bannerModal}>
                <Image
                  style={{ width: 140, height: 45 }}
                  source={{ uri: bannerImageUri }}
                />
              </View>
              {inputValue.length > 0 && (
                <AnimatedProgressBar
                  percentage={ttlScore}
                  colors={[Colors.lightGreen, Colors.yellow, Colors.lightRed]}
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
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={handleTranslate}
                >
                  <MaterialIcons name="translate" size={24} color="black" />
                </TouchableOpacity>
                <View style={styles.buttonGroup}>
                  <CustomButtonComponent
                    iconUri={b1ImageUri}
                    onPress={() =>
                      languageFrom !== "ca" &&
                      simplifyText(true, inputValue, "b1")
                    }
                  />
                  <CustomButtonComponent
                    iconUri={a2ImageUri}
                    onPress={() =>
                      languageFrom !== "ca" &&
                      simplifyText(true, inputValue, "a2")
                    }
                  />
                  <CustomButtonComponent
                    iconUri={a1ImageUri}
                    onPress={() =>
                      languageFrom !== "ca" &&
                      simplifyText(true, inputValue, "a1")
                    }
                  />

                  {languageFrom === "ca" && (
                    <View style={styles.cover}>
                      {/* Optional: Add text or icon to indicate disabled */}
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => setInputValue("")}
                >
                  <MaterialIcons name="close" size={24} color="black" />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }} />

              <View style={styles.buttonsInputRow}>
                <View style={styles.buttonInputContainer}>
                  <Pressable
                    onPress={() => {
                      clearState();
                      openGallery();
                    }}
                    style={styles.iconAlignCenter}
                  >
                    <Ionicons name="images" size={40} color={Colors.lightBlue} />
                  </Pressable>
                </View>
                <View
                  style={[
                    styles.buttonInputContainer,
                    styles.middleButtonContainer,
                  ]}
                >
                  <Pressable
                    style={styles.toolbar}
                    onPress={() => {
                      if (voicestate.isRecording) {
                        console.log("Stop Recognizing");
                        stopRecognizing();
                      } else {
                        clearState();
                        startRecognizing();
                      }
                    }}
                  >
                    <Ionicons
                      name={
                        voicestate.isRecording
                          ? "stop-circle-outline"
                          : "mic-circle-outline"
                      }
                      size={60} // Reduced size for the modal
                      color={Colors.lightBlue}
                    />
                  </Pressable>
                </View>
                <View style={styles.buttonInputContainer}>
                  <Pressable
                    onPress={() => {
                      clearState();
                      toggleCamera();
                    }}
                    style={styles.iconAlignCenter}
                  >
                    <Ionicons name="camera" size={40} color={Colors.lightBlue} />
                  </Pressable>
                </View>
              </View>
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.footerButton}
                  onPress={() => {
                    setInputValue("");
                    handleCancel();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.footerButton}
                  onPress={handleSubmit}
                >
                  <Text style={styles.submitButtonText}>Submit</Text>
                </TouchableOpacity>
              </View>
              {isLoading && (
                <View style={styles.activityIndicatorStyle}>
                  <ActivityIndicator size="large" color={Colors.lightBlue} />
                </View>
              )}
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

export default SubscriptionScreen;
