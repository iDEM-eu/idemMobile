import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  SafeAreaView,
  TouchableWithoutFeedback,
  Image,
  TextInput,
  ActivityIndicator,
  Keyboard,
  TouchableOpacity,
  InputAccessoryView,
  Button,
  Platform,
  Alert,
  Share,
} from "react-native";
import Toast from "react-native-root-toast";
import { StatusBar } from "expo-status-bar";
import bannerImage from "@assets/images/bannerlogo.png";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import { Ionicons } from "@expo/vector-icons";
import { useVoice } from "@context/VoiceContextProvider";
import { useLanguageService } from "@hooks/useLanguageService";
import { useCamera } from "@context/OCRContextProvider";
import { useFavs } from "@context/FavsContextProvider";
import { Starred } from "@customTypes/starred";
import uuid from "react-native-uuid";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import SimplifyTextButton from "@/components/screen/SimplifyTextButton";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import Constants from "expo-constants";
import { useThemeContext } from "@context/ThemeContextProvider";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import useDecidimData from "@hooks/useDecidimData";
import { LanguageContext } from "@context/LanguageContextProvider";
import { I18nContext } from "@app/_layout";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePlatformContext } from "@context/PlatformContextProvider";
import { useSharedComments } from "@hooks/useSharedComments";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSimplifierSettings } from "@context/SimplifierContextProvider";

// NOTE: Removed Audio.setAudioModeAsync here to avoid toggling device mode on every screen mount.
// Keep that configuration once in your root (e.g., _layout or index.tsx).

export default function IdemToolsScreen() {
  const inputAccessoryViewID = "uniqueID";
  const themeColors = colorTheme();

  const {
    voicestate,
    startRecognizing,
    stopRecognizing,
    resetState,
    isReady,
    setAutoRestartEnabled, // NEW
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
  const { components, getParticipatoryProcessComponents, updateComponentsInStorage } =
    useDecidimData();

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
  const [isMounted, setIsMounted] = useState(false);
  const [localComponents, setLocalComponents] = useState<any[]>([]);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  const { language } = useContext(LanguageContext);
  const { i18n } = useContext(I18nContext);
  const { bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { id, itemId } = useLocalSearchParams();
  const { selectedPlatform } = usePlatformContext();
  const { appendSharedComment, isConfigured: sharedCommentsConfigured } = useSharedComments();
  const { settings: simplifierSettings } = useSimplifierSettings();
  const showSingleSimplify = simplifierSettings.provider === "idem";

  const [text, setText] = useState("");
  const [translate, setTranslate] = useState(false);

  const inputRef = useRef<TextInput>(null);

  // ⬇️ Focus gate for Android auto-restarts
/*  useFocusEffect(
    useCallback(() => {
      // Revert: enable auto-restart on all platforms (original behavior)
      setAutoRestartEnabled?.(true);
      // Reset buffers safely on entry if you want a clean slate:
      resetState();

      return () => {
        setAutoRestartEnabled?.(false);
        stopRecognizing();
      };
    }, [])
  );
*/
  useFocusEffect(
  useCallback(() => {
    // ✅ Only Android should auto-restart
    setAutoRestartEnabled?.(Platform.OS === 'android');
          // Reset buffers safely on entry if you want a clean slate:
      resetState();
    return () => {
      setAutoRestartEnabled?.(false);
      stopRecognizing();
    };
  }, [])
);
  useEffect(() => {
    if (id && isMounted) {
      getParticipatoryProcessComponents(id as string);
    }
  }, [id, isMounted]);

  useEffect(() => {
    if (components.length > 0) {
      setLocalComponents(components);
      const foundProposal = components
        .flatMap((component: any) => component?.proposals?.edges || [])
        .find((edge: any) => edge?.node?.id === itemId)?.node;
      setSelectedNode(foundProposal);
    }
  }, [components, itemId]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const dismissKeyboard = () => Keyboard.dismiss();

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push("/pages/CameraScreen");
  };

  const handleSubmit = async () => {
    if (!text.trim()) return;
    const newCommentObject = {
      body: text,
      id: uuid.v4().toString(),
      createdAt: new Date().toISOString(),
    };
    const updatedComments = [...(selectedNode?.comments || []), newCommentObject];
    const updatedNode = { ...selectedNode, comments: updatedComments };
    await updateComponentsInStorage(updatedNode, id as string);
    if (sharedCommentsConfigured && (selectedNode?.id || itemId)) {
      await appendSharedComment({
        id: newCommentObject.id,
        body: text,
        createdAt: newCommentObject.createdAt,
        proposalId: (selectedNode?.id || itemId) as string,
        platformUrl: selectedPlatform?.url,
        platformLabel: selectedPlatform?.label,
      });
      console.log(
        `🧰 SharedComments: appended from IdemTools proposal=${selectedNode?.id || itemId} platform=${selectedPlatform?.url}`
      );
    }
    router.back();
  };

  const clearState = () => {
    setUserRecording(false);
    stopRecognizing();
    setIsPlaying(false);
    setText("");
    setHideToolBar(false);
    setTranslate(false);
    setMySimplify(null);
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
  };

  const onShare = async () => {
    try {
      await Share.share({ message: text });
    } catch (error: any) {
      console.error("share error:", error?.message || error);
    }
  };

  const simplifyText = async (proficiency: string) => {
    if (!text.trim()) {
      Toast.show("Must provide input text.", { duration: Toast.durations.SHORT });
      return;
    }
    setIsSimplify(true);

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
      return;
    }

    try {
      const capitioResponse = await simplify(text, language, proficiency);
      const scores = await calculateTtlScore(capitioResponse, language);

      seta1Score(scores.a1.combined);
      seta2Score(scores.a2.combined);
      setb1Score(scores.b1.combined);
      setttlScore(
        100 - Math.ceil((scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3)
      );

      const newScores = {
        a1score: scores.a1.combined,
        a2score: scores.a2.combined,
        b1score: scores.b1.combined,
        ttlscore: Math.ceil(
          100 - (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
        ),
      };

      setMySimplify((prev) => {
        const base: Starred =
          prev ?? {
            id: uuid.v4() as string,
            date: new Date().toISOString(),
            originalText: {
              text,
              scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 },
            },
            easyRead: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            easyLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
            simpleLanguage: { text: "", scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 } },
          };

        return {
          ...base,
          [proficiencyField]: { text: capitioResponse, scores: newScores },
          originalText: {
            ...base.originalText,
            scores: {
              a1score: scores.a1.combined,
              a2score: scores.a2.combined,
              b1score: scores.b1.combined,
              ttlscore: Math.ceil(
                100 - (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
              ),
            },
          },
        };
      });

      setText(capitioResponse);
      setTranslate(true);
    } catch (error: any) {
      console.error("simplify error:", error);
      Alert.alert("An Error Occurred", error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSimplify(false);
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

  // Scores on text change
  /*useEffect(() => {
    const run = async () => {
      try {
        if (text.length > 0 && !translate) {
          const score = await calculateTtlScore(text, null);
          seta1Score(score.a1.combined);
          seta2Score(score.a2.combined);
          setb1Score(score.b1.combined);
          setttlScore(
            100 - Math.ceil((score.a1.combined + score.a2.combined + score.b1.combined) / 3)
          );
        }
      } catch (e) {
        console.error(e);
      }
    };
    if (text.length > 0) {
      setHideSimplify(false);
      // optional: hide toolbar when not recording
      // if (!voicestate.isRecording) setHideToolBar(true);
    } else {
      setHideSimplify(true);
    }
    run();
  }, [text, translate, voicestate.isRecording]);

  // 🔊 Live transcript bridge
  useEffect(() => {
    if (!isReady) return;
    if (voicestate.liveTranscript && voicestate.liveTranscript !== text) {
      setText(voicestate.liveTranscript);
    }
  }, [voicestate.liveTranscript, isReady]);
*/
  useFocusEffect(
    useCallback(() => {
      // Clear transcript when entering Tools
      resetState();
    }, [resetState])
  );
useEffect(() => {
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
  // When recognition stops but text exists, show simplify
  useEffect(() => {
    if (!isReady) return;
    if (!voicestate.isRecording && text.length > 0) {
      setHideSimplify(false);
    }
  }, [voicestate.isRecording, isReady, text.length]);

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
    try {
      if (recognisedText && recognisedText.length > 0) {
        setText(recognisedText);
        setHideToolBar(true);
        resetImageSource();
      }
    } catch (e) {
      console.error(e);
    }
  }, [recognisedText]);

  const theme = useThemeContext();

  return (
    <>
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={theme === "light" ? "dark" : "light"} />

        <View style={styles.banner}>
          <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
        </View>

        <View style={styles.header}>
          <Text
            style={[styles.title, { color: themeColors.text }]}
            accessibilityLabel={i18n("tool_screen_accessibility_label")}
          >
            {i18n("aitextsimplify")}
          </Text>
          {text.length > 0 && (
            <AnimatedProgressBar
              percentage={ttlScore}
              colors={[Colors.lightGreen, Colors.coolBlue, Colors.lightRed]}
              duration={500}
            />
          )}
        </View>

        <View style={[styles.containerInput, { backgroundColor: themeColors.card }]}>
          {translate && (
            <View style={styles.toolbarRow}>
              <TouchableOpacity
                onPress={async () => {
                  if (!mySimplify) return;
                  await AsyncStorage.setItem("simplifyObject", JSON.stringify(mySimplify));
                  router.push("/pages/FullScreen");
                }}
                accessibilityLabel={i18n("fullscreenbutton")}
                accessibilityRole="button"
              >
                <Ionicons name="resize-outline" size={35} color="#48cee1" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onShare}
                accessibilityLabel={i18n("sharebutton")}
                accessibilityRole="button"
              >
                <Ionicons name="share-social-sharp" size={35} color="#48cee1" />
              </TouchableOpacity>

              {(!mySimplify || (mySimplify && mySimplify.originalText.text !== text)) ? (
                <TouchableOpacity
                  onPress={showOriginalText}
                  accessibilityLabel={i18n("revertbutton")}
                  accessibilityRole="button"
                >
                  <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
                </TouchableOpacity>
              ) : (
                <View style={styles.toolbarPlaceholder} />
              )}
            </View>
          )}

          <View style={styles.textInputWrapper}>
            <TextInput
              ref={inputRef}
              editable
              style={[
                styles.textInput,
                { backgroundColor: themeColors.card, color: themeColors.text },
              ]}
              multiline
              value={text}
              onChangeText={setText}
              inputAccessoryViewID={inputAccessoryViewID}
              accessibilityLabel={i18n("text_input_accessibility_label")}
              accessible
              accessibilityRole="text"
              contextMenuHidden={false}
            />

            {text.length > 0 && (
              <View style={styles.rightColumn}>
                <TouchableOpacity onPress={clearState}>
                  <Ionicons name="close-circle" size={35} color="#48cee1" />
                </TouchableOpacity>
              </View>
            )}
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
        </View>

        {!hideControls && !hideToolBar && (
          <View style={[styles.buttonsRow, { backgroundColor: themeColors.background }]}>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                onPress={() => {
                  clearState();
                  openGallery();
                }}
                accessibilityLabel={i18n("gallerybutton")}
                accessibilityRole="button"
              >
                <Ionicons name="images" size={40} color="#48cee1" />
              </TouchableOpacity>
            </View>

            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                style={[styles.toolbar, { backgroundColor: themeColors.card }]}
                onPress={() => {
                  if (userRecording) {
                    setUserRecording(false);
                    setHideToolBar(true);
                    stopRecognizing();
                  } else {
                    setUserRecording(true);
                    setHideToolBar(false);
                   // startRecognizing({ resetTranscript: true });
                   //     startRecognizing({ resetTranscript: Platform.OS === 'ios' });
                     
  // Clear the text box immediately so nothing from the old session shows
  setText("");

  // If you keep debounced scoring refs, clear them as well to avoid stale scoring:
  // lastRequestedRef.current = "";
  // lastScoredRef.current = "";

  // 🔑 CRUCIAL: reset transcript on start for BOTH platforms
   startRecognizing({ resetTranscript: true });    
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

        {(isSimplify || isRecognising) && (
          <View style={[styles.activityIndicatorStyle, { backgroundColor: themeColors.actIndicator }]}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}

        {!hideControls && (
          <View style={[styles.modalFooter, { paddingBottom: Math.max(bottom, 10) }]}>
            <TouchableOpacity style={styles.footerButton} onPress={() => router.back()}>
              <Text style={styles.cancelButtonText}>{i18n("cancel")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>{i18n("submit")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <Button onPress={() => Keyboard.dismiss()} title="Done" />
        </InputAccessoryView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    justifyContent: "space-between",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  header: {
    backgroundColor: "transparent",
    marginTop: 5,
    marginBottom: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 30,
    fontFamily: "InterSemi",
    letterSpacing: 3.0,
    paddingTop: 5,
  },
  containerInput: {
    position: "relative",
    flexDirection: "column",
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,
    flex: 1,
    overflow: "hidden",
  },
  toolbarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(150, 211, 211, 0.1)",
  },
  toolbarPlaceholder: {
    width: 35,
    height: 35,
  },
  textInputWrapper: {
    flex: 1,
    position: "relative",
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "InterSemi",
    textAlignVertical: "top",
    minHeight: 300,
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 14,
    paddingRight: 52,
    borderRadius: 10,
  },
  rightColumn: {
    position: "absolute",
    right: 10,
    bottom: 10,
  },
  buttonsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  buttonContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  toolbar: {
    borderRadius: 55,
    marginBottom: 10,
  },
  buttonTextContainer: {
    alignItems: "center",
  },
  activityIndicatorStyle: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  modalFooter: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "white",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  footerButton: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: "blue",
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  simplifyButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingVertical: 6,
    backgroundColor: "rgba(150, 211, 211, 0.1)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(72, 206, 225, 0.2)",
  },
  submitButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  cancelButtonText: { color: "white", fontSize: 16, fontWeight: "bold" },
});
