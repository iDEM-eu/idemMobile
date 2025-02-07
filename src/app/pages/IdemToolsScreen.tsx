import { Link, Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {useVoice} from "@context/VoiceContextProvider";
//import { useCapitoService } from "@hooks/useCapitoService";
import { useLanguageService } from "@hooks/useLanguageService";
import { useCamera } from "@context/OCRContextProvider";
import { useFavs } from "@context/FavsContextProvider";
import { Starred } from "@customTypes/starred";
import uuid from "react-native-uuid";
import { Audio } from "expo-av";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import Constants from "expo-constants";
import { useThemeContext } from "@context/ThemeContextProvider";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import useDecidimData from "@hooks/useDecidimData";
import { LanguageContext } from "@context/LanguageContextProvider"; // Adjust path if necessary
import { I18nContext } from "@app/_layout"; // Import the I18n context for localization
import AsyncStorage from "@react-native-async-storage/async-storage";
Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function IdemToolsScreen() {
  const inputAccessoryViewID = "uniqueID";
 
  const themeColors = colorTheme();

  const { voicestate, startRecognizing, stopRecognizing,resetState,isReady } = useVoice();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  //const { capitoSimplify, capitoAssistanceScores } = useCapitoService();
  const { simplify, calculateTtlScore } = useLanguageService();
  const { components, loading, error, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const [textInputKey, setTextInputKey] = useState(0);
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
  const [isMounted, setIsMounted] = useState(false);
  const [localComponents, setLocalComponents] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const { language } = useContext(LanguageContext); // Current language context
  const { i18n } = useContext(I18nContext); // Multilingual context
  const { bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { id, itemId } = useLocalSearchParams();

  const [text, setText] = useState("");
  const [translate, setTranslate] = useState(false);

  const inputRef = useRef<TextInput>(null);

  const [isReset, setIsReset] = useState(false);

  useEffect(() => {
    if (id && isMounted) {
      console.log('Fetching participatory process components for ID:', id);
      getParticipatoryProcessComponents(id);
    }
  }, [id, isMounted]);

  useEffect(() => {
    if (components.length > 0) {
        setLocalComponents(components);
        const foundProposal = components
        .flatMap(component => component.proposals.edges)
        .find(edge => edge.node.id === itemId)?.node;
        setSelectedNode(foundProposal);
    }
  }, [components, itemId]);

  useEffect(() => {
    setIsMounted(true);
  }, []);


  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push("/pages/CameraScreen"); // Navigate to InformationScreen
  };

  const handleSubmit = async () => {
    if (text.trim()) {
      const newCommentObject = {
        body: text,
        id: uuid.v4().toString(),
        createdAt: new Date().toISOString(),
      };
  
     // const currentCommentsCount = selectedNode.comments.length;
     // console.log('Number of comments before adding new one:', currentCommentsCount);
     // console.log('Node : ' , selectedNode.id);
  
      const updatedComments = [...selectedNode.comments, newCommentObject];
      const updatedNode = { ...selectedNode, comments: updatedComments };
  
     // const newCommentsCount = updatedComments.length;
     // console.log('Number of comments after adding new one:', newCommentsCount);
  
      // Update the components in storage
      await updateComponentsInStorage(updatedNode, id);
  
      // Go back to the previous screen
      router.back();
    } else {
      console.log('New comment is empty, not submitting.');
    }
  };
  

  const clearState = () => {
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
/*
  const simplifyText = async (proficiency: string) => {
    if (!text.trim()) {
      Toast.show("Must provide input text.", {
        duration: Toast.durations.SHORT,
      });
      return;
    }

    setIsSimplify(true);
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
      return;
    }

    try {
     // const result = await capitoSimplify(text, language, proficiency);
      const result = await simplify(text, language, proficiency);
      const capitioResponse = result;
      
      //const scores = await capitoAssistanceScores(result.content, language);
      const scores = await calculateTtlScore(result, language);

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
    } catch (error) {
      console.error("Error in capitoSimplify:", error);
    } finally {
      setIsSimplify(false);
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
 // setIsProcessing(true);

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
   // setIsProcessing(false);
    return;
  }

  console.log("simplifyText: Calling capitoSimplify API.");
  try {
    const result = await simplify(text, language, proficiency);
    const capitioResponse = result;
    console.log("simplifyText: API response:", capitioResponse);

    const scores = await calculateTtlScore(result, language);
    console.log("simplifyText: Calculated scores:", JSON.stringify(scores, null, 2));
    seta1Score(scores.a1.combined);
    seta2Score(scores.a2.combined);
    setb1Score(scores.b1.combined);
    setttlScore(100 - Math.ceil((scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3));

    const newScores = {
      a1score: scores.a1.combined,
      a2score: scores.a2.combined,
      b1score: scores.b1.combined,
      ttlscore: Math.ceil(
        100 - (scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3
      ),
    };

    setMySimplify((prevData) => {
      const safePrevData = prevData ?? {
        id: uuid.v4() as string,
        date: new Date().toISOString(),
        originalText: {
          text: text,
          scores: { a1score: 0, a2score: 0, b1score: 0, ttlscore: 0 },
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

      const updatedData = {
        ...safePrevData,
        [proficiencyField]: {
          text: capitioResponse,
          scores: newScores,
        },
        originalText: {
          ...safePrevData.originalText,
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

      console.log("simplifyText: Updated mySimplify object:", JSON.stringify(updatedData, null, 2));
      return updatedData;
    });

    setText(capitioResponse);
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
    //setIsProcessing(false);
    console.log("simplifyText: Processing finished.");
  }
};
  const showOriginalText = async () => {
    if (mySimplify && mySimplify.originalText) {
      setText(mySimplify.originalText.text);
      seta1Score(mySimplify.originalText.scores.a1score);
      seta2Score(mySimplify.originalText.scores.a2score);
      setb1Score(mySimplify.originalText.scores.b1score);
      setttlScore(mySimplify.originalText.scores.ttlscore);
    }
  };



  const hideKeyBoard = async () => {
    Keyboard.dismiss();
  };

  const DismissKeyboard = ({ children }) => (
    <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); }}>
      {children}
    </TouchableWithoutFeedback>
  );

  useEffect(() => {
    const fetchScores = async () => {
      try {
        if (text.length > 0 && !translate) {
          const score = await calculateTtlScore(text, null);
          seta1Score(score.a1.combined);
          seta2Score(score.a2.combined);
          setb1Score(score.b1.combined);
          setttlScore(
            100 -
              Math.ceil(
                (score.a1.combined + score.a2.combined + score.b1.combined) / 3
              )
          );
        }
      } catch (e) {
        console.error(e);
      }
    };
    if(text.length > 0)
      { 
        setHideSimplify(false);
        if(!voicestate.isRecording){
          setHideToolBar(true);
          }
      }
      else{
        setHideSimplify(true);
      }
    fetchScores();
  }, [text, translate]);

  const navigatetoFullScreen = async() => {
    setIsPlaying(false);
   /* router.push({
      pathname: "/pages/FullScreen",
      params: {
        simplifyObject: JSON.stringify(mySimplify),
      },
    });*/
    try {
       if (!mySimplify) {
        console.warn("⚠️ simplifyObject is null or undefined.");
        return;
      }
      console.log("🔍 Logging simplifyObject before navigation:", mySimplify);

  
      await AsyncStorage.setItem("simplifyObject", JSON.stringify(mySimplify));

      router.push("/pages/FullScreen");
    } catch (error) {
      console.error("❌ Error in onFullScreen:", error.message);
    }
  };
  useFocusEffect(
    useCallback(() => {
      console.log('tools reset');
     // stopRecognizing();
      resetState();
     // clearState();
    }, [])
  );
  
  
  useEffect(() => {
    if (isReady) {  // Check if isReady is true
      const updateVoiceText = async () => {
        try {
          if (voicestate.partialResults.length) {
            console.log('tools updateVoiceText ' + voicestate.partialResults[0]);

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
          console.log('tools voicestate isrecording ' + voicestate.isRecording);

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

  useEffect(() => {
    try {
      console.log("---" + recognisedText + "---");
      if (recognisedText && recognisedText.length > 0) {
        setText(recognisedText);
        setHideToolBar(true);
        resetImageSource();
      }
    } catch (e) {
      console.error(e);
    }
  }, [recognisedText]);

  //Dark Mode Context
  const theme = useThemeContext();

  return (
    <>
      <SafeAreaView style={[styles.page,{    backgroundColor: themeColors.background,}]}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={theme === "light" ? "dark" : "light"} />
        <View style={styles.banner}>
          <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
        </View>
        <View style={styles.header}>
          <Text style={[styles.title,{    color: themeColors.text}]}accessibilityLabel={i18n('tool_screen_accessibility_label')}>{i18n("aitextsimplify")}</Text>
          {text.length > 0 && (
            <AnimatedProgressBar
              percentage={ttlScore}
              colors={[Colors.lightGreen, Colors.coolBlue, Colors.lightRed]}
              duration={500}
            />
          )}
        </View>
        <View style={[styles.containerInput,{    backgroundColor: themeColors.card}]}>
          <TextInput
            ref={inputRef}
            editable={true}
            style={[styles.textInput,{    backgroundColor: themeColors.card,
              color: themeColors.text,}]}
            multiline={true}
            value={text}
            onChangeText={setText}
            inputAccessoryViewID={inputAccessoryViewID}
            accessibilityLabel={i18n("text_input_accessibility_label")}
            accessible={true} // Make sure VoiceOver recognizes it
            accessibilityRole="text" // Helps VoiceOver treat it as text input
            contextMenuHidden={false}
          />
                      <View style={styles.simplifyButtonContainer}>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("b1")}
                  opacity={0.8} // <-- Adjust transparency

                  onLongPress={() => Alert.alert(i18n("simple_simplification"))}
                  accessibilityLabel={i18n("b1button")}
                />
              </View>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  shadowColor="grey"
                  opacity={0.8} // <-- Adjust transparency
                  onPress={() => simplifyText("a2")}
                  onLongPress={() => Alert.alert(i18n("easy_simplification"))}
                  accessibilityLabel={i18n("a2button")}
                />
              </View>

              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  shadowColor="grey"
                  opacity={0.8} // <-- Adjust transparency
                  onPress={() => simplifyText("a1")}
                  onLongPress={() => Alert.alert(i18n("easyread_simplification"))}
                  accessibilityLabel={i18n("a1button")}
                />
              </View>
            </View>
          {translate && (
            <>
              <View style={[styles.bottomColumn,{    backgroundColor: themeColors.card,}]}>
                     <TouchableOpacity onPress={navigatetoFullScreen} accessibilityLabel={i18n('fullscreenbutton')} accessibilityRole="button">
                       <Ionicons name="resize-outline" size={35} color="#48cee1" />
                     </TouchableOpacity>
              </View>
              <View style={[styles.rightTopColumn,{    backgroundColor: themeColors.background,}]}>
                {(!mySimplify || (mySimplify && mySimplify.originalText.text !== text)) && (
                  <TouchableOpacity onPress={showOriginalText}>
                    <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
          {text.length > 0 && (
            <View style={styles.rightColumn}>
              <TouchableOpacity onPress={clearState}>
                <Ionicons name="close-circle" size={35} color="#48cee1" />
              </TouchableOpacity>
            </View>
          )}
        </View>
        {!hideControls && !hideToolBar && (
          <View style={[styles.buttonsRow,{ backgroundColor: themeColors.background,}]}>
   <View style={[styles.buttonContainer,{    backgroundColor: themeColors.background,}]}>
 
              <TouchableOpacity
                onPress={() => {
                  clearState();
                  openGallery();
                }}
                accessibilityLabel={i18n('gallerybutton')} accessibilityRole="button">
                <Ionicons name="images" size={40} color="#48cee1" />
              </TouchableOpacity>
            </View>
            <View style={[styles.buttonContainer,{    backgroundColor: themeColors.background,}]}>
 
              <TouchableOpacity
                style={[styles.toolbar,{    backgroundColor: themeColors.card,}]}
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
            <View style={[styles.buttonContainer,{    backgroundColor: themeColors.background,}]}>
 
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
        {(isSimplify || isRecognising) && (
          <View style={[styles.activityIndicatorStyle,{    backgroundColor: themeColors.actIndicator,}]}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}
         {!hideControls && (
        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.footerButton} onPress={() => router.back()}>
            <Text style={styles.cancelButtonText}>{i18n("cancel")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => {
              // Implement your submit logic here
              handleSubmit();
            }}
          >
            <Text style={styles.submitButtonText}>{i18n("submit")}</Text>
          </TouchableOpacity>
        </View>
          )}
      </SafeAreaView>
      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <Button onPress={() => hideKeyBoard()} title="Done" />
        </InputAccessoryView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    justifyContent: "space-between", // Ensure footer stays at the bottom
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
    flexDirection: "row",
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,
    flex: 1, // Ensure text input expands to fill available space
  },
  textInput: {
    flex: 1,
    paddingLeft: 10,
    fontSize: 15,
    fontFamily: "InterSemi",
    textAlignVertical: 'top',
    minHeight: 300,
    maxHeight: 370,
    paddingTop: 50,
    paddingBottom: 30,
    borderRadius: 10,
  },
  bottomColumn: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    borderRadius: 10,
  },
  rightTopColumn: {
    position: "absolute",
    right: 0,
    top: 0,

  },
  rightColumn: {
    position: "absolute",
    right: 0,
    bottom: 0,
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
  buttonsAIRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingTop: 10,
    borderRadius: 20,
  },
  buttonTextContainer: {
    alignItems: "center",
  },
  buttonAIText: {
    fontSize: 14,
    paddingTop: 0,
    fontFamily: "InterSemi",
    textAlign: "center",
    color: "white",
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
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'white',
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
  simplifyButtonContainer: {
    position: "absolute",
    bottom: 0, // Align buttons inside the text input at the bottom
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    padding: 0, // Add some padding for spacing
    backgroundColor: "rgba(150, 211, 211, 0.1)", // Light grey with transparency
    borderRadius: 10, // Rounded edges for a soft look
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
});
