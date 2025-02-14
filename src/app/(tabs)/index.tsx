import { Link, Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  TouchableWithoutFeedback,
  Image,
  TextInput,
  ActivityIndicator,
  Keyboard,
  Share,
  TouchableOpacity,
  InputAccessoryView,
  Dimensions,
  Button,
  Platform,
  Alert,
} from "react-native";
import Toast from "react-native-root-toast";
import { StatusBar } from "expo-status-bar";
import bannerImage from "@assets/images/bannerlogo.png";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import enFlag from "@assets/flags/en.png";
import esFlag from "@assets/flags/es.png";
import caFlag from "@assets/flags/ca.png";
import itFlag from "@assets/flags/it.png";
import deFlag from "@assets/flags/de.png";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { I18nContext } from "@app/_layout";
import { I18nType } from "@utils/types"; // Import the `I18nType` interface
import { useCamera } from "@context/OCRContextProvider";
import { useVoice } from "@context/VoiceContextProvider";
import { useFavs } from "@context/FavsContextProvider";
import { Starred } from "@customTypes/starred";
import uuid from "react-native-uuid";
import { Audio } from "expo-av";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import { useThemeContext } from "@context/ThemeContextProvider";
import { indexStyles } from "@styles/IndexStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import { LanguageContext } from "@context/LanguageContextProvider";
import Modal from "react-native-modal";
import ViewShot from "react-native-view-shot";
import Pdf from "react-native-pdf";
import { usePdfParser } from "@hooks/usePdfParser";
import { useLanguageService } from "@hooks/useLanguageService";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Language flags setup
const languages = [
  { id: "en", label: "English", flag: enFlag },
  { id: "es", label: "Español", flag: esFlag },
  { id: "ca", label: "Català", flag: caFlag },
  { id: "it", label: "Italian", flag: itFlag },
  { id: "de", label: "Deutsch", flag: deFlag },
];

// Audio setup for the app
Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function HomeScreen() {
  const styles = indexStyles();
  const inputAccessoryViewID = "uniqueID";
  const { voicestate, startRecognizing, stopRecognizing, resetState, isReady } = useVoice();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  const { simplify, calculateTtlScore } = useLanguageService();
  const { addFav } = useFavs();
  const [modalVisible, setModalVisible] = useState(false);
  const [text, setText] = useState("");
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const [isSimplify, setIsSimplify] = useState(false);
  const [mySimplify, setMySimplify] = useState<Starred | null>(null);
  const [hideControls, setHideControls] = useState(false);
  const [hideToolBar, setHideToolBar] = useState(false);
  const [hideSimplify, setHideSimplify] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [translate, setTranslate] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { i18n } = useContext(I18nContext) || {} as I18nType; // Multilingual integration
  const { language } = useContext(LanguageContext); // Context for managing language state
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const viewShotRef = useRef<ViewShot>(null);
  const currentLanguage = languages.find((lang) => lang.id === language) || languages[0];
  const theme = useThemeContext();
  const themeColors = colorTheme();

  const {
    pdfPath,
    extractedText,
    setExtractedText,
    currentPage,
    viewShotRef: pdfViewShotRef,
    parsePdf,
    onPdfLoadComplete,
  } = usePdfParser();

  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const handleOptionSelection = async (option) => {
    // Prevent calling the function again if the processing is already ongoing
    clearState();
    if (Platform.OS === 'android') {
      try {

        setModalVisible(false);
        setIsProcessing(true);
        if (option === "gallery") {
          console.log('Open Gallery');
          await openGallery();
        } else if (option === "pdf") {
          console.log('Open PDF Picker');
          await parsePdf();
        }
      } catch (error) {
        console.warn("Error during operation:", error);
        setIsProcessing(false);
      } finally {
        // Ensure isProcessing is set to false whether the operation succeeds or fails
        //  setIsProcessing(false);
      }

    }
    else {
      if (isProcessing) {
        return;
      }

      // Set the processing state to true to block further operations
      setIsProcessing(true);

      if (option === "gallery") {
        console.log('Open Gallery');
        try {
          await openGallery();  // Ensure the gallery operation completes before closing the modal
          setModalVisible(false);  // Only hide the modal after operation is done
        } catch (error) {
          console.error("Error opening gallery:", error);
        } finally {
          setIsProcessing(false);  // Always set processing to false after the operation completes
        }
      } else if (option === "pdf") {
        console.log('Open PDF Picker');
        try {
          await parsePdf();  // Ensure the PDF parsing completes before closing the modal
          setModalVisible(false);  // Only hide the modal after operation is done
        } catch (error) {
          console.error("Error picking PDF file:", error);
        } finally {
          setIsProcessing(false);  // Always set processing to false after the operation completes
        }
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!isProcessing) { 
      resetImageSource();
      }
      const updateRecognisedText = async () => {
        try {
          if (recognisedText && recognisedText.length > 0) {
            setText(recognisedText);
            setHideSimplify(false);
            setHideToolBar(true);
            console.log('updateRecognisedText');
            setTranslate(false);
            setIsProcessing(false);
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateRecognisedText();

      return () => { };
    }, [recognisedText])
  );
  useFocusEffect(
    useCallback(() => {
      const keyboardShowSub = Keyboard.addListener("keyboardDidShow", () => {
        setHideControls(true);
      });

      const keyboardHideSub = Keyboard.addListener("keyboardDidHide", () => {
        hideKeyBoard();
        setHideControls(false);
      });

      return () => {
        keyboardShowSub.remove();
        keyboardHideSub.remove();
      };
    }, [])
  );
  const hideKeyBoard = async () => {
    Keyboard.dismiss();
  };
  useFocusEffect(
    useCallback(() => {

      const updateExtractedText = async () => {
        try {
          if (extractedText && extractedText.length > 0) {

            setText(extractedText);
            setExtractedText("");
            setHideSimplify(false);
            setHideToolBar(true);
            console.log('updateExtractedText');
            setTranslate(false);
            setIsProcessing(false);
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateExtractedText();

      return () => { };
    }, [extractedText])
  );
  useEffect(() => {
    //console.log('useEffect 1');
    if (text.length > 0) {
      if (!voicestate.isRecording) {
        setHideToolBar(true);
      }
    } else {
      setHideToolBar(false);
    }
  }, [text]);

  // Update scores whenever the text changes
  useEffect(() => {
    const fetchScores = async () => {
      if (text.length > 0 && !translate) {
        try {
          const scores = await calculateTtlScore(text, language);
          seta1Score(scores.a1.combined);
          seta2Score(scores.a2.combined);
          setb1Score(scores.b1.combined);
          setttlScore(100 - Math.ceil((scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3));
          setHideSimplify(false); // Show simplify buttons when text is present
        } catch (error) {
          console.error("Error fetching scores:", error);
        }
      }
    };
    if (text.length > 0) {
      if (voicestate.isRecording == false)
        setHideSimplify(false);
    }
    else {
      setHideSimplify(true);
    }

    fetchScores();
  }, [text, translate]);
  useFocusEffect(
    useCallback(() => {
      //console.log('index reset');
      stopRecognizing();
      resetState();
      // clearState();
    }, [])
  );


  useEffect(() => {
    if (isReady) {  // Check if isReady is true
      const updateVoiceText = async () => {
        try {
          if (voicestate.partialResults.length) {
            console.log('INDEX updateVoiceText ' + voicestate.partialResults[0]);

            if (voicestate.results.length > 0) {
              setText(voicestate.results[0]);
            } else if (voicestate.partialResults.length > 0) {
              setText(voicestate.partialResults[0]);
            }
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateVoiceText();
    }
  }, [voicestate.results, voicestate.partialResults, isReady]);

  useEffect(() => {
    if (isReady) {  // Check if isReady is true
      const updateVoiceState = async () => {
        try {
          //  console.log('INDEX voicestate isrecording ' + voicestate.isRecording);

          if (!voicestate.isRecording) {
            if (text.length > 0) {
              setHideToolBar(true);
              setHideSimplify(false);
            }
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateVoiceState();
    }
  }, [voicestate.isRecording, isReady]);

  const clearState = () => {
    setText("");
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
    setMySimplify(null);
    // setHideSimplify(true); // Hide simplify buttons when clearing the text
    console.log('clearState');
    setTranslate(false);

  };
  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push("/pages/CameraScreen"); // Navigate to InformationScreen
  };
  const onShare = async () => {
    try {
      await Share.share({
        message: `${text}`, // Localized share message
      });
    } catch (error: any) {
      console.error(error.message);
    }
  };
  /*const onFullScreen = async () => {
    try {
      const link = {
        pathname: "/pages/FullScreen",
        params: { simplifyObject: JSON.stringify(mySimplify) },
      };
      router.push(link); // Assuming you're using `expo-router` or React Navigation
    
    } catch (error: any) {
      console.error(error.message);
    }
  };*/
  const onFullScreen = async () => {
    try {
      console.log("🔍 Logging simplifyObject before navigation:", mySimplify);

      if (!mySimplify) {
        console.warn("⚠️ simplifyObject is null or undefined.");
        return;
      }

      await AsyncStorage.setItem("simplifyObject", JSON.stringify(mySimplify));

      router.push("/pages/FullScreen");
    } catch (error) {
      console.error("❌ Error in onFullScreen:", error.message);
    }
  };

  /*
    const simplifyText = async (proficiency: string) => {
      console.log(' simplifyText 1');
      if (!text.trim()) {
        Toast.show("Must provide input text.", {
          duration: Toast.durations.SHORT,
        });
        console.log(' simplifyText 2');
        return;
      }
      console.log(' simplifyText 3');
      setIsSimplify(true);
      console.log(' simplifyText 4');
      setIsProcessing(true);
      console.log(' simplifyText 5');
      const proficiencyMap = {
        a1: "easyRead",
        a2: "easyLanguage",
        b1: "simpleLanguage",
      };
      const proficiencyField = proficiencyMap[proficiency] || "easyRead";
  
      if (
        mySimplify &&
        mySimplify[proficiencyField] &&
        mySimplify[proficiencyField].text
      ) {
        setText(mySimplify[proficiencyField].text);
        seta1Score(mySimplify[proficiencyField].scores.a1score);
        seta2Score(mySimplify[proficiencyField].scores.a2score);
        setb1Score(mySimplify[proficiencyField].scores.b1score);
        setttlScore(mySimplify[proficiencyField].scores.ttlscore);
        setIsSimplify(false);
        console.log(' simplifyText 6');
        setIsSimplify(false);
        console.log('Already done')
        setIsProcessing(false);
        return;
      }
      console.log(' simplifyText 7');
      try {
        const result = await capitoSimplify(text, language, proficiency);
        const capitioResponse = result.content;
        console.log('Response ' + capitioResponse);
        const scores = await capitoAssistanceScores(result.content, language);
  
        seta1Score(scores.a1.combined);
        seta2Score(scores.a2.combined);
        setb1Score(scores.b1.combined);
        setttlScore(
          100 -
          Math.ceil(
            (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
          )
        );
  
        setMySimplify((prevData) => {
          const safePrevData = prevData ?? {
            id: uuid.v4() as string,
            date: new Date().toISOString(),
            originalText: {
              text: text,
              scores: {
                a1score: a1Score,
                a2score: a2Score,
                b1score: b1Score,
                ttlscore: ttlScore,
              },
            },
            easyRead: {
              text: "",
              scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 },
            },
            easyLanguage: {
              text: "",
              scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 },
            },
            simpleLanguage: {
              text: "",
              scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 },
            },
          };
  
          return {
            ...safePrevData,
            [proficiencyField]: {
              text: capitioResponse,
              scores: {
                a1score: scores.a1.combined,
                a2score: scores.a2.combined,
                b1score: scores.b1.combined,
                ttlscore: Math.ceil(
                  (scores.a1.combined + scores.a2.combined + scores.b1.combined) /
                  3
                ),
              },
            },
          };
        });
  
        setText(capitioResponse);
        setTranslate(true);
        setIsProcessing(false);
      } catch (error) {
        console.error("Error in capitoSimplify:", error);
        Alert.alert(
          "An Error Occurred",
          error.message || "Something went wrong. Please try again."
        );
      } finally {
        setIsSimplify(false);
        console.log('Finally is processing false')
        setIsProcessing(false);
      }
    };
  */
    const simplifyText = async (proficiency: string) => {
      console.log("simplifyText: Start");
    
      if (!text.trim()) {
        Toast.show("Must provide input text.", {
          duration: Toast.durations.SHORT,
        });
        console.log("simplifyText: No input text provided.");
        return;
      }
    
      console.log("simplifyText: Processing started.");
      setIsSimplify(true);
      setIsProcessing(true);
    
      const proficiencyMap = {
        a1: "easyRead",
        a2: "easyLanguage",
        b1: "simpleLanguage",
      };
      const proficiencyField = proficiencyMap[proficiency] || "easyRead";
    
      // ✅ If already simplified, use the stored version
      if (mySimplify && mySimplify[proficiencyField]?.text) {
        console.log("simplifyText: Using previously simplified text.");
        console.log(
          "Stored scores:",
          JSON.stringify(mySimplify[proficiencyField].scores, null, 2)
        );
    
        setText(mySimplify[proficiencyField].text);
        seta1Score(mySimplify[proficiencyField].scores.a1score);
        seta2Score(mySimplify[proficiencyField].scores.a2score);
        setb1Score(mySimplify[proficiencyField].scores.b1score);
        setttlScore(mySimplify[proficiencyField].scores.ttlscore);
    
        setIsSimplify(false);
        setIsProcessing(false);
        return;
      }
    
      console.log("simplifyText: Calling capitoSimplify API.");
      try {
        const result = await simplify(text, language, proficiency);
        const simplifiedText = result; // ✅ Capturing the simplified text
    
        console.log("simplifyText: API response:", simplifiedText);
    
        // ✅ Fetch new scores for the simplified text
        const scores = await calculateTtlScore(simplifiedText, language);
        console.log("simplifyText: Calculated scores:", JSON.stringify(scores, null, 2));
    
        const newScores = {
          a1score: scores.a1.combined,
          a2score: scores.a2.combined,
          b1score: scores.b1.combined,
          ttlscore: Math.ceil(
            100 - (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
          ),
        };
    
        // ✅ Fetch original text scores if they exist, otherwise compute them
        const originalScores =
          mySimplify?.originalText?.scores && Object.values(mySimplify.originalText.scores).some(v => v !== 0)
            ? mySimplify.originalText.scores // ✅ Use existing scores
            : await calculateTtlScore(text, language); // ✅ Recompute if missing
    
        console.log("🔄 Original text scores:", JSON.stringify(originalScores, null, 2));
    
        setMySimplify((prevData) => {
          const safePrevData = prevData ?? {
            id: uuid.v4() as string,
            date: new Date().toISOString(),
            originalText: {
              text: text, // ✅ Ensure original text stays the same
              scores: {
                a1score: originalScores.a1.combined,
                a2score: originalScores.a2.combined,
                b1score: originalScores.b1.combined,
                ttlscore: Math.ceil(
                  100 - (originalScores.a1.combined + originalScores.a2.combined + originalScores.b1.combined) / 3
                ),
              }, // ✅ Preserve original scores
            },
            easyRead: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            easyLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            simpleLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
          };
    
          const updatedData = {
            ...safePrevData,
            [proficiencyField]: {
              text: simplifiedText,
              scores: newScores,
            },
          };
    
          console.log("simplifyText: Updated mySimplify object:", JSON.stringify(updatedData, null, 2));
          return updatedData;
        });
    
        // ✅ Update UI with new simplified text and scores
        setText(simplifiedText);
        seta1Score(newScores.a1score);
        seta2Score(newScores.a2score);
        setb1Score(newScores.b1score);
        setttlScore(newScores.ttlscore);
    
        setTranslate(true);
        console.log("simplifyText: Text and translation updated.");
      } catch (error) {
        console.error("simplifyText: Error in capitoSimplify:", error);
        Alert.alert(
          "An Error Occurred",
          error.message || "Something went wrong. Please try again."
        );
      } finally {
        setIsSimplify(false);
        setIsProcessing(false);
        console.log("simplifyText: Processing finished.");
      }
    };
    
    

    const showOriginalText = () => {
      if (mySimplify && mySimplify.originalText) {
        setText(mySimplify.originalText.text);
        
        // Ensure the scores are also reset
        seta1Score(mySimplify.originalText.scores.a1score);
        seta2Score(mySimplify.originalText.scores.a2score);
        setb1Score(mySimplify.originalText.scores.b1score);
        setttlScore(mySimplify.originalText.scores.ttlscore);
    
        console.log("Reverted text and scores:", mySimplify.originalText);
      }
    };
  

  const saveToFavourites = () => {
    addFav(mySimplify);
    Toast.show(i18n('added_to_my_texts'), { duration: Toast.durations.LONG });
  };

  return (
    <>
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]}
        accessible={false}

      >
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={theme === "light" ? "dark" : "light"} />
        <View style={styles.banner}>
          <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
        </View>
        <View style={styles.header} >
          <Text style={[styles.title, { color: themeColors.text }]} accessibilityLabel={i18n('home_screen_accessibility_label')}>{i18n('aitextsimplify')}   </Text>
          <Image source={currentLanguage.flag} style={styles.flagIcon} />
        </View>

        {/* Center the progress bar */}
        <View style={{ alignItems: "center", marginVertical: 0 }}>
          {text.length > 0 && (
            <AnimatedProgressBar
              percentage={ttlScore}
              colors={[Colors.lightGreen, Colors.coolBlue, Colors.lightRed]}
              duration={500}
            />
          )}
        </View>


        {pdfPath ? (
  <ViewShot ref={pdfViewShotRef} options={{ format: "jpg", quality: 0.8 }}>
    <Pdf source={{ uri: pdfPath }} onLoadComplete={onPdfLoadComplete} page={currentPage} style={styles.pdf} />
  </ViewShot>
) : (
  <View style={[styles.containerInput, { backgroundColor: themeColors.card }]}>
    
    {/* Fullscreen Button Row (Toolbar) */}
    {translate && (
      <View style={[styles.toolbarRow, { opacity: 0.8 }]}>
        <TouchableOpacity onPress={onFullScreen} accessibilityLabel={i18n('fullscreenbutton')} accessibilityRole="button">
          <Ionicons name="resize-outline" size={35} color="#48cee1" />
        </TouchableOpacity>
        <TouchableOpacity onPress={saveToFavourites} accessibilityLabel={i18n('savefavsbutton')} accessibilityRole="button">
          <FontAwesome name="sticky-note-o" size={35} color="#48cee1" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onShare} accessibilityLabel={i18n('sharebutton')} accessibilityRole="button">
          <Ionicons name="share-social-sharp" size={35} color="#48cee1" />
        </TouchableOpacity>
      </View>
    )}

    {/* Text Input Wrapper */}
    <View style={[styles.textInputWrapper, translate ? styles.textMovedDown : null]}>
      <TextInput
        ref={inputRef}
        editable={!isProcessing}
        style={[styles.textInput, { backgroundColor: themeColors.backgroundColor, color: themeColors.text }]}
        multiline={true}
        value={text}
        onChangeText={setText}
        inputAccessoryViewID={inputAccessoryViewID}
        accessibilityLabel={i18n("text_input_accessibility_label")}
        accessible={true}
        accessibilityRole="text"
        contextMenuHidden={false}
      />
    </View>

    {/* Simplify Buttons Inside the Text Box */}
    <View style={styles.simplifyButtonContainer}>
      <View style={styles.buttonTextContainer}>
        <CustomButtonComponent
          iconUri={b1ImageUri}
          shadowColor="grey"
          onPress={() => simplifyText("b1")}
          opacity={0.8}
          onLongPress={() => Alert.alert(i18n("simple_simplification"))}
          accessibilityLabel={i18n("b1button")}
        />
      </View>
      <View style={styles.buttonTextContainer}>
        <CustomButtonComponent
          iconUri={a2ImageUri}
          shadowColor="grey"
          opacity={0.8}
          onPress={() => simplifyText("a2")}
          onLongPress={() => Alert.alert(i18n("easy_simplification"))}
          accessibilityLabel={i18n("a2button")}
        />
      </View>
      <View style={styles.buttonTextContainer}>
        <CustomButtonComponent
          iconUri={a1ImageUri}
          shadowColor="grey"
          opacity={0.8}
          onPress={() => simplifyText("a1")}
          onLongPress={() => Alert.alert(i18n("easyread_simplification"))}
          accessibilityLabel={i18n("a1button")}
        />
      </View>
    </View>

    {/* Revert & Clear Buttons */}
    {translate && (
      <>
        <View style={[styles.rightTopColumn, { backgroundColor: themeColors.background }]}>
          {(!mySimplify || (mySimplify && mySimplify.originalText.text !== text)) && (
            <TouchableOpacity onPress={showOriginalText} accessibilityLabel={i18n('revertbutton')} accessibilityRole="button">
              <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
            </TouchableOpacity>
          )}
        </View>
      </>
    )}

    {text.length > 0 && (
      <View style={styles.rightColumn}>
        <TouchableOpacity onPress={clearState} accessibilityLabel={i18n('clearbutton')} accessibilityRole="button">
          <Ionicons name="close-circle" size={35} color="#48cee1" />
        </TouchableOpacity>
      </View>
    )}
  </View>
)}


        {/* Show the simplify buttons if there's text */}
        {/*
        {!hideControls && !hideSimplify && (
          <View style={[styles.buttonToolbar, { backgroundColor: themeColors.background }]}>
            <View style={[styles.buttonsAIRow, { backgroundColor: themeColors.background }]}>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("b1")}
                  accessibilityLabel={i18n("b1button") ||"Simplify text to the easiest language level"}
                />
                <Text style={styles.buttonAIText}>{i18n("simplelanguage") || "Easiest"}</Text>
              </View>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("a2")}
                  accessibilityLabel={i18n("a2button") || "Simplify text to an easier language level"}
                />
                <Text style={styles.buttonAIText}>{i18n("easylanguage") || "Easier"}</Text>
              </View>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("a1")}
                  accessibilityLabel={i18n("a1button") ||"Simplify text to a very easy language level"}
                />
                <Text style={styles.buttonAIText}>{i18n("easyread") || "Very Easy"}</Text> 
              </View>

            </View>
          </View>
        )} */}
        {!hideControls && !hideToolBar && (
          <View style={[styles.buttonsRow, { backgroundColor: themeColors.background }]}>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity onPress={() => setModalVisible(true)} accessibilityLabel={i18n('gallerybutton')} accessibilityRole="button">
                <Ionicons name="images" size={40} color="#48cee1" />
              </TouchableOpacity>
            </View>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                style={[styles.toolbar, { backgroundColor: themeColors.card, }]}
                onPress={() => {
                  if (voicestate.isRecording) {
                    stopRecognizing();
                  } else {
                    clearState();
                    startRecognizing();
                  }
                }}
                accessibilityLabel={i18n('voicebutton')} accessibilityRole="button">
                <Ionicons
                  name={
                    voicestate.isRecording
                      ? "stop-circle-outline"
                      : "mic-circle-outline"
                  }
                  size={90}
                  color="#48cee1"
                />
              </TouchableOpacity>
            </View>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                onPress={() => {
                  clearState();
                  toggleCamera();
                }}
                accessibilityLabel={i18n('camerabutton')} accessibilityRole="button">
                <Ionicons name="camera" size={48} color="#48cee1" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        <Modal isVisible={modalVisible} onBackdropPress={() => setModalVisible(false)} style={{ justifyContent: "flex-end", margin: 0 }}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>{i18n('select_option')}</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleOptionSelection("gallery")}>
              <Text style={styles.modalButtonText}>{i18n('open_gallery')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleOptionSelection("pdf")}>
              <Text style={styles.modalButtonText}>{i18n('select_pdf')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalButtonText}>{i18n('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {isProcessing && (
          <View style={styles.activityIndicatorContainer}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}
      </SafeAreaView>

      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <Button onPress={() => Keyboard.dismiss()} title={i18n('done')} />
        </InputAccessoryView>
      )}
    </>
  );
}
