import React, { useRef, useState, useCallback, useMemo, useEffect, useContext } from 'react';
import { View, Image, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView, RefreshControl, Button, Platform, TextInput, Dimensions, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, Pressable, Alert, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';
import Modal from 'react-native-modal';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router, useFocusEffect } from 'expo-router';
import decidimBannerDarkImage from '@assets/images/decidimbannerdark.png';
import decidimBannerLightImage from '@assets/images/decidimbannerlight.png';
import decidimbolognaImage from '@assets/images/decidimbologna.png';
import bannerImage from '@assets/images/bannerlogo.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import { MaterialIcons } from '@expo/vector-icons';  // Ensure MaterialIcons is imported
import FeatherIcon from '@expo/vector-icons/Feather'; // Make sure to import FeatherIcon correctly
import { Ionicons } from '@expo/vector-icons';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import SimplifyTextButton from '@/components/screen/SimplifyTextButton';
import ParticipatoryProcessList from '@/components/participate/ParticipatoryProcessList'; // Ensure the correct import
import { franc } from 'franc';
import CookieManager from '@react-native-cookies/cookies';
//import { useCapitoService } from "@hooks/useCapitoService";
import { useLanguageService } from "@hooks/useLanguageService";
//import {translate} from '@utils/translate.js'
import axios from "axios";
import AnimatedProgressBar from "@components/progressBar/ProgressBar";
import { participatoryStyles } from "@styles/ParticipatoryStyles";
import { useThemeContext } from "../context/ThemeContextProvider";
import { usePlatformContext } from "@context/PlatformContextProvider";
import { useSimplifierSettings } from "@context/SimplifierContextProvider";
import { Colors } from "react-native/Libraries/NewAppScreen";
import { colorTheme } from "@styles/ColorTheme";
import IdemToolsModal from '@/components/idemModal/IdemToolsModal';
import { I18nContext } from "@app/_layout";

const SubscriptionScreen = () => {
  const styles = participatoryStyles();
  const themeColors = colorTheme();
  const theme = useThemeContext();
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

  /*const {
    capitostate,
    capitoSimplify,
    capitoAssistanceAnalysis,
    capitoAssistanceLexicon,
    capitoAssistanceScores,
    capitoAssistanceTokens,
  } = useCapitoService();*/
     const { simplify,translateText } = useLanguageService();
  const { settings: simplifierSettings } = useSimplifierSettings();
  const [isBottomSheetExpanded, setIsBottomSheetExpanded] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [languageFrom, setLanguageFrom] = useState("");
  const [url, setUrl] = useState(selectedPlatform?.url || "");
  const [isActive, setIsActive] = useState(false); // State to track active status of bottom sheet
  const { top } = useSafeAreaInsets();
  const snapPoints = useMemo(() => ["75%", "90%"], []);
  const [isWebView, setIsWebView] = useState(selectedPlatform?.webview || false);
  const showSingleSimplify = simplifierSettings.provider === "idem";
  const decidimBannerSource =
    theme === "light" ? decidimBannerDarkImage : decidimBannerLightImage;
  const platformBannerSource = selectedPlatform?.webview
    ? bannerImage
    : selectedPlatform?.label?.toLowerCase().includes("bologna")
      ? decidimbolognaImage
      : decidimBannerSource;
  // Keep these diagnostics available in release: APK asset resolution can
  // differ from Metro, and onError alone does not show an empty source.
  const logBanner = (event: string, details = {}) => {
    console.log('[ParticipationBanner]', JSON.stringify({
      diagnosticVersion: 2,
      event,
      platform: selectedPlatform?.label,
      theme,
      ...details,
    }));
  };
  useEffect(() => {
    logBanner('source', {
      assetId: platformBannerSource,
      resolved: Image.resolveAssetSource(platformBannerSource),
    });
  }, [platformBannerSource, selectedPlatform?.label, theme]);
  const handleBannerError = (event) => {
    console.warn('[ParticipationBanner] Image failed to load', {
      platform: selectedPlatform?.label,
      theme,
      error: event.nativeEvent.error,
    });
  };
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const [modalVisible, setModalVisible] = useState(false);
 const [inputValue, setInputValue] = useState('');
  const [shouldSubmit, setShouldSubmit] = useState(false);
  const [focusedInputName, setFocusedInputName] = useState("");
  const [focusedInputIndex, setFocusedInputIndex] = useState(-1);
  const { i18n } = useContext(I18nContext) || {} as I18nType; // Multilingual integration
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const screenHeight = Dimensions.get("window").height;
  const modalHeight = screenHeight * 0.7;
  const expirationDate = new Date();
  expirationDate.setDate(expirationDate.getDate() + 5); // Adds 5 days
  const [webViewKey, setWebViewKey] = useState(0); // Key to force reload

  useEffect(() => {
    if (selectedPlatform) {
      setUrl(selectedPlatform.url);
      setIsWebView(selectedPlatform.webview || false);
      setWebViewKey((k) => k + 1);
    }
  }, [selectedPlatform]);

  useEffect(() => {
    // ✅ Only set cookies if URL exists
    if (url) {
      CookieManager.set(url, {
        name: "session_id",
        value: "random-value",
        domain: new URL(url).hostname, // Extract domain dynamically
        path: "/",
        version: "1",
      }).then((done) => {
        console.log("Cookies set:", done);
      });
    }
  }, [url]); // ✅ Runs when `url` changes
  const diagnosticScript = `
  (function() {
    console.log('Diagnostic Script Running');

    function logInputState(element) {
      if (element) {
        console.log('Input Element:', element);
        console.log('Value:', element.value);
        console.log('Attributes:', element.attributes);
        console.log('Computed Style:', getComputedStyle(element));
      } else {
        console.log('Input element not found');
      }
    }

    let inputElement = document.getElementById('5615');
    logInputState(inputElement);

    if (inputElement) {
      inputElement.addEventListener('input', function(event) {
        console.log('Input event triggered:', event);
        logInputState(inputElement);
      });
      inputElement.addEventListener('change', function(event) {
        console.log('Change event triggered:', event);
        logInputState(inputElement);
      });
      inputElement.addEventListener('focus', function(event) {
        console.log('Focus event triggered:', event);
        logInputState(inputElement);
      });
      inputElement.addEventListener('blur', function(event) {
        console.log('Blur event triggered:', event);
        logInputState(inputElement);
      });
    }

    // Mutation Observer to detect changes
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        console.log('Mutation detected:', mutation);
        logInputState(inputElement);
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true
    });

    return true;
  })();
`;



  const injectedJavaScript = `
  (function() {
  if (window.__idemInteractionInstalled) return;
  window.__idemInteractionInstalled = true;

  function sendEditorTap(event, element, editor) {
    if (!event.isTrusted || !element || element.disabled || element.readOnly) return;
    if (window.getSelection().toString().trim()) return;
    var inputType = editor ? 'textarea' : (element.type || '').toLowerCase();
    var inputName = editor ? editor.name : (element.name || element.id || '');
    var identity = [inputName, element.id, element.autocomplete].join(' ').toLowerCase();
    if (!inputName || ['text', 'textarea'].indexOf(inputType) < 0) return;
    if (/password|passwd|pass|login|email|search|button|username/.test(identity) || inputName.toLowerCase() === 'name') return;
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: editor ? 'ckeditor-focused' : 'input-focused',
      userInitiated: true,
      inputType: inputType,
      inputName: inputName,
      inputValue: editor ? editor.getData() : element.value,
      elementIndex: Math.max(0, Array.from(document.getElementsByName(inputName)).indexOf(element))
    }));
  }

  function setupEditorTap(editor) {
    function bindEditable() {
      var editable = editor.editable && editor.editable();
      var element = editable && editable.$;
      if (!element || element.__idemTapInstalled) return;
      element.__idemTapInstalled = true;
      element.addEventListener('click', function(event) {
        if (editor.readOnly || element.ownerDocument.getSelection().toString().trim()) return;
        sendEditorTap(event, editor.element.$, editor);
      });
    }
    if (!editor.__idemTapInstalled) {
      editor.__idemTapInstalled = true;
      editor.on('contentDom', bindEditable);
    }
    bindEditable();
  }

  function setupCKEditorListeners() {
    if (typeof CKEDITOR !== 'undefined') {
      for (var instance in CKEDITOR.instances) {
        setupEditorTap(CKEDITOR.instances[instance]);
      }
    }
  }

  // Initial setup for CKEditor instances
  window.addEventListener('load', function() {
    setupCKEditorListeners();
  });
  setupCKEditorListeners();

  // Observe DOM changes to dynamically detect CKEditor instances
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) {
        setupCKEditorListeners();
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  document.addEventListener('click', (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      sendEditorTap(event, event.target, null);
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
  })();
  true;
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
    const langCodeBody = franc(selectedText);
    console.log("Detected language code for comment:", langCodeBody);
  
    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'ita': 'it',
      'und': 'en'
    };
  
    const detectedLang = languageMapping[langCodeBody] || 'en';
    const translatedText = await translateText(selectedText,detectedLang);

      setSelectedText(translatedText);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };

  const simplifyText = async (input: any, text: any, proficiency: any) => {
    setIsLoading(true); // Show loading indicator
    //console.log("Load " + isLoading);

    const detectedLanguage = detectLanguage(text);

    if (detectedLanguage === "und") {
      setLanguageFrom("en");
    } else {
      setLanguageFrom(detectedLanguage);
    }

    try {
      const result = await simplify(
        text,
        null,
        proficiency
      );

      console.log(result);
      if (input === false) {
        console.log('1');
        setSelectedText(result);
      } else {
        console.log('2');
        setInputValue(result);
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
      console.log('[WebViewInteraction]', {
        type: data.type,
        inputType: data.inputType,
        userInitiated: data.userInitiated === true,
        textLength: typeof data.text === 'string' ? data.text.length : 0,
      });

      if (data.type === "input-focused" || data.type === "ckeditor-focused") {
        const inputName = typeof data.inputName === 'string' ? data.inputName : '';
        const inputType = typeof data.inputType === 'string' ? data.inputType.toLowerCase() : '';
        if (data.userInitiated !== true || !inputName ||
          !['text', 'textarea'].includes(inputType) ||
          /password|passwd|pass|login|email|search|button|username/i.test(inputName) ||
          inputName.toLowerCase() === 'name') {
          console.log('[WebViewInteraction] Editor open ignored');
          return;
        }
        if (selectionTimer) {
          clearTimeout(selectionTimer);
          setSelectionTimer(null);
        }
        setFocusedInputName(inputName);
        setFocusedInputIndex(data.elementIndex);
        setInputValue(stripHtmlTags(typeof data.inputValue === 'string' ? data.inputValue : ''));
        hideKeyBoard();
        console.log('[WebViewInteraction] Opening editor after direct tap', { inputType });
        setTimeout(() => {
          setModalVisible(true);
        }, 100);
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

  
  const handleModalSubmit = (text) => {
    console.log(text);
    setInputValue(text); // Update the inputValue with the text from the modal
    setShouldSubmit(true); // Set the flag to indicate submission
  };

  useEffect(() => {
    if (shouldSubmit) {
      handleSubmit();
      setShouldSubmit(false); // Reset the flag after submission
    }
  }, [inputValue, shouldSubmit]);


  const handleSubmit = () => {
    // Escape special characters in the input value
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
        console.log('Script injected and running for handleSubmit');
  
        // Capture the current scroll position
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        console.log('Scroll position captured:', scrollTop, scrollLeft);
  
        if (typeof CKEDITOR !== 'undefined' && CKEDITOR.instances['${focusedInputName}']) {
          console.log('CKEditor instance found for:', '${focusedInputName}');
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
            CKEDITOR.instances['${focusedInputName}'].focusManager.blur(true);
          }, 3000); // Increased timeout to ensure focus change is registered
  
        } else {
          console.log('CKEditor instance not found or CKEDITOR is undefined');
  
          let inputElements = document.getElementsByName('${focusedInputName}');
          let inputElement = null;
          
          if (inputElements.length > 0) {
            if (inputElements.length === 1 || ${focusedInputIndex} < 0) {
              inputElement = inputElements[0];
              console.log('Single input element found by name:', inputElement);
            } else if (inputElements[${focusedInputIndex}]) {
              inputElement = inputElements[${focusedInputIndex}];
              console.log('Input element found by name at index ${focusedInputIndex}:', inputElement);
            }
          }
  
          if (!inputElement) {
            inputElement = document.getElementById('${focusedInputName}');
            console.log('Found element by ID:', inputElement);
          }
  
          if (inputElement) {
            console.log('Current value of input element:', inputElement.value);
  
            inputElement.value = '${escapedInputValue}';
            inputElement.setAttribute('value', '${escapedInputValue}');
            inputElement.defaultValue = '${escapedInputValue}';
            console.log('New value of input element:', inputElement.value);
  
            inputElement.dispatchEvent(new Event('input', { bubbles: true }));
            inputElement.dispatchEvent(new Event('change', { bubbles: true }));
            console.log('Input value set to: ${escapedInputValue}');
  
            inputElement.blur();
            setTimeout(() => {
              inputElement.focus();
              console.log('Input element focused');
  
              window.scrollTo({ top: scrollTop, left: scrollLeft, behavior: 'instant' });
              console.log('Scrolled back to original position');
            }, 10);
          } else {
            console.log('No input element found with name or ID:', '${focusedInputName}');
          }
        }
        return true;
      })();
    `;
  
    webRefer.current.injectJavaScript(script);
    console.log("Script injected for handleSubmit");
    setModalVisible(false);
    setInputValue("");
    console.log("Modal visibility set to false and input value cleared for handleSubmit");
  };
  

  const hideKeyBoard = async () => {
    console.log("keyboard dismiss");
    Keyboard.dismiss();
  };
  const handleCancel = () => {
    // Log the focused input name and index
    console.log(
      "Input Name: " + focusedInputName + " Index: " + focusedInputIndex
    );
  
    const script = `
      (function() {
        console.log('Script injected and running for handleCancel');
  
        // Capture the current scroll position
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        console.log('Scroll position captured:', scrollTop, scrollLeft);
  
        if (typeof CKEDITOR !== 'undefined' && CKEDITOR.instances['${focusedInputName}']) {
          console.log('CKEditor instance found for:', '${focusedInputName}');
  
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
          console.log('CKEditor instance not found or CKEDITOR is undefined');
  
          let inputElement = document.getElementsByName('${focusedInputName}')[${focusedInputIndex >= 0 ? focusedInputIndex : 0}];
          if (!inputElement) {
            inputElement = document.getElementById('${focusedInputName}');
          }
          console.log('Found input element:', inputElement);
  
          if (inputElement) {
            inputElement.dispatchEvent(new Event('input', { bubbles: true }));
            inputElement.dispatchEvent(new Event('change', { bubbles: true }));
            console.log('Input and change events dispatched');
  
            // Trigger form validation manually
            const formElement = inputElement.form;
            if (formElement) {
              formElement.reportValidity();
              console.log('Form validity reported');
            }
  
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
              inputElement.focus();
              console.log('Input element focused');
            }, 10);
  
            // Scroll back to the original position after all operations
            window.scrollTo({ top: scrollTop, left: scrollLeft, behavior: 'instant' });
            console.log('Scrolled back to original position');
          } else {
            console.log('No input element found with name or ID:', '${focusedInputName}');
          }
        }
        return true;
      })();
    `;
    webRefer.current.injectJavaScript(script);
    console.log("Script injected for handleCancel");
    setModalVisible(false);
    setInputValue("");
    console.log("Modal visibility set to false and input value cleared for handleCancel");
  };
  

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    //webRef.current?.reload(); // Reload the current page in the WebView
    setRefreshing(false); // You might want to do this on some confirmation from the WebView that the page has reloaded
  }, []);
/*const onNavigationStateChange = (navState: any) => {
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
  };*/
  const onNavigationStateChange = (navState: any) => {
    setIsSelectionStarted(false);
    if (selectionTimer) {
      clearTimeout(selectionTimer);
      setSelectionTimer(null);
    }
  
    // ✅ Only update if the URL actually changes
    if (navState.url !== url) {
      console.log("Navigating to:", navState.url, "loading State", navState.loading);
      setUrl(navState.url); // Update URL only if it's different
    }
  
    setCanGoBack(navState.canGoBack);
    setIsLoading(navState.loading);
  };
  
  const isValidUrl = (url: any) => {
    const unwantedPatterns = [
      "doubleclick.net",
      "googleadservices.com",
      "adservice.google.com"
    ];
    return !unwantedPatterns.some((pattern) => url.includes(pattern));
  };
  const reloadWebView = () => {
    //if (Platform.OS === "ios") {
    //  setWebViewKey((prevKey) => prevKey + 1); // 🔄 Force WebView remount
    //} else {
      webRefer.current?.reload(); // 🔄 Reload normally on Android
    //}
  };

  const onShouldStartLoadWithRequest = (request: any) => {
    if (request.url === "about:blank" || !isValidUrl(request.url)) {
      return false;
    }
    if (request.url.includes("auth/checkLogin")) {
      console.log("Blocked infinite redirect loop: ", request.url);
      reloadWebView(); // 🔄 Reload WebView when stuck
      return false;
      //if(Platform.OS === "ios")
      //  return true; // Stop loading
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
    /*Alert.alert(
      "Navigation Error",
      `Failed to load ${nativeEvent.url}: ${nativeEvent.description}`
    );*/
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

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { backgroundColor: themeColors.background }]}>
        <View style={[styles.header, { backgroundColor: themeColors.background }]}>
          {canGoBack && (
            <TouchableOpacity onPress={goBack} style={styles.backButton}>
              <FeatherIcon name="chevron-left" size={36} color={theme === 'light' ? "#000" : "#fff"} />
            </TouchableOpacity>
          )}
          <View style={styles.bannerContainer}>
            <Image
              style={{ width: selectedPlatform?.webview ? '35%' : '60%', height: 45 }}
              source={platformBannerSource}
              resizeMode="contain"
              onError={handleBannerError}
              onLoadStart={() => logBanner('load-start')}
              onLoad={(event) => logBanner('loaded', { source: event.nativeEvent.source })}
              onLoadEnd={() => logBanner('load-end')}
              onLayout={(event) => logBanner('layout', event.nativeEvent.layout)}
            />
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
          <View style={styles.noWebViewContainer} accessibilityLabel={i18n("paticipationlist")}>
            <ParticipatoryProcessList />
          </View>
        )}
        {isLoading && (
          <View style={styles.loadingIndicatorContainer}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}
        {isSelectionStarted && (
          <View style={styles.buttonSimpleContainer}>
            <TouchableOpacity onPress={() => { console.log('Button click'); touchEnd(); }} style={styles.imageButton}>
              <Image source={platformBannerSource} style={styles.image} resizeMode="contain" onError={handleBannerError} />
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
  backgroundStyle={[styles.bottomSheetBackground, { backgroundColor: themeColors.border }]} 
>
  <View style={styles.contentContainer}>
    <View style={styles.bannerModal}>
      <Image style={{ width: 140, height: 45 }} source={platformBannerSource} resizeMode="contain" onError={handleBannerError} />
    </View>

      <View style={styles.buttonRow}>
      <TouchableOpacity style={styles.iconButton} onPress={handleTranslate}>
        <MaterialIcons name="translate" size={24} color="black" />
      </TouchableOpacity>

      <View style={styles.buttonGroup}>
        {showSingleSimplify ? (
          <SimplifyTextButton
            label={i18n("aitextsimplify")}
            onPress={() => simplifyText(false, selectedText, "a2")}
            disabled={isLoading}
            accessibilityLabel={i18n("aitextsimplify")}
          />
        ) : (
          <>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => simplifyText(false, selectedText, "b1")}
              disabled={isLoading}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => simplifyText(false, selectedText, "a2")}
              disabled={isLoading}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => simplifyText(false, selectedText, "a1")}
              disabled={isLoading}
            />
          </>
        )}

        {!showSingleSimplify && languageFrom === "ca" && (
          <View style={styles.cover}>
            {/* Optional: Add text or icon to indicate disabled */}
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.iconButton} onPress={() => bottomSheetRef.current?.close()}>
        <MaterialIcons name="close" size={24} color="black" />
      </TouchableOpacity>
    </View>
    {/* 🔄 Activity Indicator Overlay */}
    {isLoading && (
      <View style={styles.loadingIndicatorContainer}>
        <ActivityIndicator size="large" color="#48cee1" />
      </View>
    )}
    {/* Scrollable Content */}
    <BottomSheetScrollView contentContainerStyle={styles.scrollView}>

      <Text  style={[styles.textInput, { opacity: isLoading ? 0.5 : 1 }]} // 🔄 Change opacity when loading
      >{selectedText}</Text>
    </BottomSheetScrollView>
  </View>
</BottomSheet>

       <IdemToolsModal isVisible={modalVisible} onClose={handleCancel}  onSubmit={handleModalSubmit}  />

      </View>
    </SafeAreaView>
  );
};

export default SubscriptionScreen;
