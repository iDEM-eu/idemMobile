import { Link, Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  Image,
  TextInput,
  ActivityIndicator,
  Keyboard,
  Share,
  TouchableOpacity,
  InputAccessoryView,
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
import { I18nType } from "@utils/types";
import { useCamera } from "@context/OCRContextProvider";
import { useVoice } from "@context/VoiceContextProvider";
import { useFavs } from "@context/FavsContextProvider";
import { Starred } from "@customTypes/starred";
import uuid from "react-native-uuid";
import { Audio } from "expo-av";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import SimplifyTextButton from "@/components/screen/SimplifyTextButton";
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
import { useSimplifierSettings } from "@context/SimplifierContextProvider";

// Language flags setup
const languages = [
  { id: "en", label: "English", flag: enFlag },
  { id: "es", label: "Español", flag: esFlag },
  { id: "ca", label: "Català", flag: caFlag },
  { id: "it", label: "Italian", flag: itFlag },
  { id: "de", label: "Deutsch", flag: deFlag },
];

// Configure audio ONCE (ideally move to a root/layout file)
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
  const {
    voicestate,
    startRecognizing,
    stopRecognizing,
    resetState,
    isReady,
    setAutoRestartEnabled, // NEW: focus gating
  } = useVoice();

  const {
    openGallery,
    resetPhotoPath,
    resetImageSource,
    recognisedText,
    showCamera,
    setEnableCamera,
    isRecognising,
  } = useCamera();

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
  const [userRecording, setUserRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [translate, setTranslate] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { i18n } = (useContext(I18nContext) || {}) as I18nType;
  const { language } = useContext(LanguageContext);
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const viewShotRef = useRef<ViewShot>(null);
  const theme = useThemeContext();
  const themeColors = colorTheme();
  const currentLanguage =
    languages.find((lang) => lang.id === language) || languages[0];
  const { settings: simplifierSettings } = useSimplifierSettings();
  const showSingleSimplify = simplifierSettings.provider === "idem";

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

  // ⬇️ Focus gate for Android auto-restarts
  /*useFocusEffect(
    useCallback(() => {
      // Revert: enable auto-restart on all platforms (original behavior)
      setAutoRestartEnabled?.(true);
      return () => {
        setAutoRestartEnabled?.(false);
        stopRecognizing(); // stop native recognizer when leaving this screen
      };
    }, [])
  );*/
  useFocusEffect(
  useCallback(() => {
    // ✅ Only Android should auto-restart
    setAutoRestartEnabled?.(Platform.OS === 'android');
    return () => {
      setAutoRestartEnabled?.(false);
      stopRecognizing();
    };
  }, [])
);

useEffect(() => {
  if (extractedText && extractedText.trim().length > 0) {
    setText(extractedText);
    setHideSimplify(false);
    setTranslate(false);
    setIsProcessing(false); // in case it’s still on
  }
}, [extractedText]);

  const handleOptionSelection = async (option: "gallery" | "pdf") => {
    clearState();
    if (Platform.OS === "android") {
      try {
        setModalVisible(false);
        setIsProcessing(true);
        if (option === "gallery") {
          await openGallery();
        } else {
           console.warn("Await PDF Parse");
          await parsePdf();
               console.warn("Complete");
        }
      } catch (error) {
        console.warn("Error during operation:", error);
        setIsProcessing(false);
      }
    } else {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        if (option === "gallery") {
          await openGallery();
        } else {
          await parsePdf();
        }
        setModalVisible(false);
      } catch (error) {
        console.error("Picker error:", error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  // Keep your prior recognizedText → setText
  useFocusEffect(
    useCallback(() => {
      if (!isProcessing) {
        resetImageSource();
      }
      // fresh voice buffer when entering (safe)
      resetState();

      const updateRecognisedText = async () => {
        try {
          if (recognisedText && recognisedText.length > 0) {
            setText(recognisedText);
            setHideSimplify(false);
            setTranslate(false);
            setIsProcessing(false);
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateRecognisedText();
      return () => {};
    }, [recognisedText])
  );

  useFocusEffect(
    useCallback(() => {
      const show = Keyboard.addListener("keyboardDidShow", () =>
        setHideControls(true)
      );
      const hide = Keyboard.addListener("keyboardDidHide", () => {
        Keyboard.dismiss();
        setHideControls(false);
      });
      return () => {
        show.remove();
        hide.remove();
      };
    }, [])
  );

  useEffect(() => {
    if (text.length > 0) {
      if (!voicestate.isRecording) {
        // optional toolbar hide/show
      }
    } else {
      setHideToolBar(false);
    }
  }, [text, voicestate.isRecording]);

  // Scores update on text changes
/* useEffect(() => {
    const fetchScores = async () => {
      if (text.length > 0 && !translate) {
        try {
          const scores = await calculateTtlScore(text, language);
          seta1Score(scores.a1.combined);
          seta2Score(scores.a2.combined);
          setb1Score(scores.b1.combined);
          setttlScore(
            100 -
              Math.ceil(
                (scores.a1.combined + scores.a2.combined + scores.b1.combined) /
                  3
              )
          );
          setHideSimplify(false);
        } catch (error) {
          console.error("Error fetching scores:", error);
        }
      }
    };
    if (text.length > 0) {
      if (!voicestate.isRecording) setHideSimplify(false);
    } else {
      setHideSimplify(true);
    }
    fetchScores();
  }, [text, translate, voicestate.isRecording, language]);*/
// ✅ Debounced scoring on *final* transcript (fast UI, less spam)
/*useEffect(() => {
  const committed = voicestate?.transcript ?? ""; // score only FINAL text
  if (!committed || translate) {
    // keep toolbar visibility logic as you had
    setHideSimplify(text.length > 0 ? !!voicestate?.isRecording : true);
    return;
  }

  // while user is speaking, keep simplify hidden; show when they stop
  setHideSimplify(!!voicestate?.isRecording);

  const handle = setTimeout(async () => {
    try {
      const scores = await calculateTtlScore(committed, language);
      seta1Score(scores.a1.combined);
      seta2Score(scores.a2.combined);
      setb1Score(scores.b1.combined);
      setttlScore(
        100 -
          Math.ceil(
            (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
          )
      );
      setHideSimplify(false);
    } catch (error) {
      console.error("Error fetching scores:", error);
    }
  }, 350); // debounce to avoid hammering while finals settle

  return () => clearTimeout(handle);
}, [voicestate?.transcript, voicestate?.isRecording, language, translate, text.length]);
*/
// Debounced difficulty scoring whenever `text` changes (voice/OCR/typed)
// Skips while recording and when showing translated/simplified view.
// at top-level of the component (once)
const lastRequestedRef = useRef<string>("");
const lastScoredRef    = useRef<string>("");
const inFlightRef      = useRef<AbortController | null>(null);

const normalize = (s: string) => s.replace(/\s+/g, " ").trim();

// 🚫 Do NOT put `calculateTtlScore` in deps if its identity is unstable.
// If your linter complains, suppress for this line.
/* eslint-disable react-hooks/exhaustive-deps */
useEffect(() => {
  // don’t score while recording or when showing translated/simplified view
  if (translate || voicestate?.isRecording) return;

  const normalized = normalize(text);
  if (!normalized) return;

  // skip if we already scored this exact normalized text
  if (normalized === lastScoredRef.current) return;

  // skip if we already *requested* scoring for this exact text (debounce will still apply)
  if (normalized === lastRequestedRef.current) return;

  // debounce a bit to avoid hammering while user is still typing/voice is settling
  const handle = setTimeout(async () => {
    // mark this text as requested
    lastRequestedRef.current = normalized;

    // cancel any previous in-flight request
    if (inFlightRef.current) {
      inFlightRef.current.abort();
    }
    const ac = new AbortController();
    inFlightRef.current = ac;

    try {
      const scores = await calculateTtlScore(normalized, language);
      if (ac.signal.aborted) return;              // stale: ignore

      // only apply if this result matches the latest requested text
      if (lastRequestedRef.current !== normalized) return;

      // update UI
      seta1Score(scores.a1.combined);
      seta2Score(scores.a2.combined);
      setb1Score(scores.b1.combined);
      setttlScore(
        100 - Math.ceil(
          (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
        )
      );
      setHideSimplify(false);

      // remember we’ve fully scored this exact text
      lastScoredRef.current = normalized;
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("Difficulty scoring failed:", err);
      }
    } finally {
      if (inFlightRef.current === ac) inFlightRef.current = null;
    }
  }, 400);

  return () => {
    clearTimeout(handle);
  };
  // deliberately *not* including calculateTtlScore in deps to avoid ref churn
}, [text, translate, voicestate?.isRecording, language]);
/* eslint-enable react-hooks/exhaustive-deps */

  // 🔊 Live transcript bridge
/*  useEffect(() => {
    if (!isReady) return;
    if (voicestate.liveTranscript && voicestate.liveTranscript !== text) {
      setText(voicestate.liveTranscript);
    }
  }, [voicestate.liveTranscript, isReady]);*/
/*useEffect(() => {
  if (voicestate?.liveTranscript && voicestate.liveTranscript !== text) {
    setText(voicestate.liveTranscript);
  }
}, [voicestate?.liveTranscript]);*/
useEffect(() => {
  if (voicestate?.isRecording && voicestate?.liveTranscript && voicestate.liveTranscript !== text) {
    setText(voicestate.liveTranscript);
  }
}, [voicestate?.liveTranscript, voicestate?.isRecording]);
  // Keep your "recording ended -> UI" bit
  useEffect(() => {
    if (!isReady) return;
    const updateVoiceState = async () => {
      try {
        if (!voicestate.isRecording && text.length > 0) {
          setHideSimplify(false);
        }
      } catch (e) {
        console.error(e);
      }
    };
    updateVoiceState();
  }, [voicestate.isRecording, isReady, text.length]);

  const clearState = () => {
    setUserRecording(false);
    stopRecognizing();
    setText("");
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
    setMySimplify(null);
    setTranslate(false);
  };

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push("/pages/CameraScreen");
  };

  const onShare = async () => {
    try {
      await Share.share({ message: `${text}` });
    } catch (error: any) {
      console.error(error.message);
    }
  };

  const onFullScreen = async () => {
    try {
      if (!mySimplify) return;
      await AsyncStorage.setItem("simplifyObject", JSON.stringify(mySimplify));
      router.push("/pages/FullScreen");
    } catch (error) {
      console.error("❌ Error in onFullScreen:", (error as any).message);
    }
  };

  const simplifyText = async (proficiency: string) => {
    if (!text.trim()) {
      Toast.show("Must provide input text.", {
        duration: Toast.durations.SHORT,
      });
      return;
    }
    setIsSimplify(true);
    setIsProcessing(true);

    const proficiencyMap: Record<string, keyof Starred> = {
      a1: "easyRead",
      a2: "easyLanguage",
      b1: "simpleLanguage",
    };
    const proficiencyField = proficiencyMap[proficiency] || "easyRead";

    if (mySimplify?.[proficiencyField]?.text) {
      setText(mySimplify[proficiencyField].text);
      seta1Score(mySimplify[proficiencyField].scores.a1score);
      seta2Score(mySimplify[proficiencyField].scores.a2score);
      setb1Score(mySimplify[proficiencyField].scores.b1score);
      setttlScore(mySimplify[proficiencyField].scores.ttlscore);
      setIsSimplify(false);
      setIsProcessing(false);
      return;
    }

    try {
      const simplifiedText = await simplify(text, language, proficiency);
      const scores = await calculateTtlScore(simplifiedText, language);

      const newScores = {
        a1score: scores.a1.combined,
        a2score: scores.a2.combined,
        b1score: scores.b1.combined,
        ttlscore: Math.ceil(
          100 - (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
        ),
      };

      const originalScores =
        mySimplify?.originalText?.scores &&
        Object.values(mySimplify.originalText.scores).some((v) => v !== 0)
          ? mySimplify.originalText.scores
          : await calculateTtlScore(text, language);

      setMySimplify((prev) => {
        const base: Starred =
          prev ?? {
            id: uuid.v4() as string,
            date: new Date().toISOString(),
            originalText: {
              text,
              scores: {
                a1score: originalScores.a1.combined,
                a2score: originalScores.a2.combined,
                b1score: originalScores.b1.combined,
                ttlscore: Math.ceil(
                  100 -
                    (originalScores.a1.combined +
                      originalScores.a2.combined +
                      originalScores.b1.combined) /
                      3
                ),
              },
            },
            easyRead: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            easyLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            simpleLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
          };
        return {
          ...base,
          [proficiencyField]: { text: simplifiedText, scores: newScores },
        };
      });

      setText(simplifiedText);
      seta1Score(newScores.a1score);
      seta2Score(newScores.a2score);
      setb1Score(newScores.b1score);
      setttlScore(newScores.ttlscore);
      setTranslate(true);
    } catch (error: any) {
      console.error("simplify error:", error);
      Alert.alert("An Error Occurred", error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSimplify(false);
      setIsProcessing(false);
    }
  };

  const showOriginalText = () => {
    if (!mySimplify?.originalText) return;
    setText(mySimplify.originalText.text);
    seta1Score(mySimplify.originalText.scores.a1score);
    seta2Score(mySimplify.originalText.scores.a2score);
    setb1Score(mySimplify.originalText.scores.b1score);
    setttlScore(mySimplify.originalText.scores.ttlscore);
  };

  const saveToFavourites = () => {
    addFav(mySimplify);
    Toast.show(i18n("added_to_my_texts"), { duration: Toast.durations.LONG });
  };

  return (
    <>
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]} accessible={false}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={theme === "light" ? "dark" : "light"} />
        <View style={styles.banner}>
          <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: themeColors.text }]} accessibilityLabel={i18n("home_screen_accessibility_label")}>
            {i18n("aitextsimplify")}
          </Text>
          <Image source={currentLanguage.flag} style={styles.flagIcon} />
        </View>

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
            {translate && (
              <View style={[styles.toolbarRow, { opacity: 0.8 }]}>
                <TouchableOpacity onPress={onFullScreen} accessibilityLabel={i18n("fullscreenbutton")} accessibilityRole="button">
                  <Ionicons name="resize-outline" size={35} color="#48cee1" />
                </TouchableOpacity>
                <TouchableOpacity onPress={saveToFavourites} accessibilityLabel={i18n("savefavsbutton")} accessibilityRole="button">
                  <FontAwesome name="sticky-note-o" size={35} color="#48cee1" />
                </TouchableOpacity>
                <TouchableOpacity onPress={onShare} accessibilityLabel={i18n("sharebutton")} accessibilityRole="button">
                  <Ionicons name="share-social-sharp" size={35} color="#48cee1" />
                </TouchableOpacity>
              </View>
            )}

            <View style={[styles.textInputWrapper, translate ? styles.textMovedDown : null]}>
              <TextInput
                ref={inputRef}
                editable={!isProcessing}
                style={[styles.textInput, { backgroundColor: themeColors.backgroundColor, color: themeColors.text }]}
                multiline
                value={text}
                onChangeText={setText}
                inputAccessoryViewID={inputAccessoryViewID}
                accessibilityLabel={i18n("text_input_accessibility_label")}
                accessible
                accessibilityRole="text"
                contextMenuHidden={false}
              />
            </View>

            <View style={styles.simplifyButtonContainer}>
              {showSingleSimplify ? (
                <SimplifyTextButton
                  label={i18n("aitextsimplify")}
                  onPress={() => simplifyText("a2")}
                  accessibilityLabel={i18n("aitextsimplify")}
                />
              ) : (
                <>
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
                </>
              )}
            </View>

            {translate && (
              <View style={[styles.rightTopColumn, { backgroundColor: themeColors.background }]}>
                {(!mySimplify || (mySimplify && mySimplify.originalText.text !== text)) && (
                  <TouchableOpacity onPress={showOriginalText} accessibilityLabel={i18n("revertbutton")} accessibilityRole="button">
                    <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
                  </TouchableOpacity>
                )}
              </View>
            )}

            {text.length > 0 && (
              <View style={styles.rightColumn}>
                <TouchableOpacity onPress={clearState} accessibilityLabel={i18n("clearbutton")} accessibilityRole="button">
                  <Ionicons name="close-circle" size={35} color="#48cee1" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {!hideControls && !hideToolBar && (
          <View style={[styles.buttonsRow, { backgroundColor: themeColors.background }]}>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity onPress={() => setModalVisible(true)} accessibilityLabel={i18n("gallerybutton")} accessibilityRole="button">
                <Ionicons name="images" size={40} color="#48cee1" />
              </TouchableOpacity>
            </View>

            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                style={[styles.toolbar, { backgroundColor: themeColors.card }]}
                onPress={async () => {
                  if (userRecording) {
                    setUserRecording(false);
                    setHideToolBar(true);
                    await stopRecognizing();
                      if (Platform.OS === 'ios') {
    resetState(); // wipe buffers after a manual stop on iOS
  }
                  } else {
                    setUserRecording(true);
                    setHideToolBar(false);
                          // Immediately clear UI state for a fresh session
      setText("");
      // If you keep debounced scoring refs, clear them as well:
      // lastRequestedRef.current = "";
      // lastScoredRef.current = "";

      // Crucial: reset transcript buffers in the hook on BOTH platforms
      await startRecognizing({ resetTranscript: true });
                    //startRecognizing({ resetTranscript: true });
                     // startRecognizing({ resetTranscript: Platform.OS === 'ios' });
      
                  }
                }}
                accessibilityLabel={i18n("voicebutton")}
                accessibilityRole="button"
              >
                <Ionicons
                  name={userRecording ? "stop-circle-outline" : "mic-circle-outline"}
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
                accessibilityLabel={i18n("camerabutton")}
                accessibilityRole="button"
              >
                <Ionicons name="camera" size={48} color="#48cee1" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Modal
          isVisible={modalVisible}
          onBackdropPress={() => setModalVisible(false)}
          style={{ justifyContent: "flex-end", margin: 0 }}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>{i18n("select_option")}</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleOptionSelection("gallery")}>
              <Text style={styles.modalButtonText}>{i18n("open_gallery")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => handleOptionSelection("pdf")}>
              <Text style={styles.modalButtonText}>{i18n("select_pdf")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalButtonText}>{i18n("cancel")}</Text>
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
          <Button onPress={() => Keyboard.dismiss()} title={i18n("done")} />
        </InputAccessoryView>
      )}
    </>
  );
}
