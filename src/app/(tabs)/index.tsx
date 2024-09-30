import { Link, Stack, useFocusEffect, useRouter } from "expo-router";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Text,
  View,
  StyleSheet,
  SafeAreaView,
  TouchableWithoutFeedback,
  Image,
  TextInput,
  useWindowDimensions,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Share,
  TouchableOpacity,
  InputAccessoryView,
  Animated,
  Dimensions,
  Button,
  ScrollView,
} from "react-native";
import Toast from "react-native-root-toast";
import { StatusBar } from "expo-status-bar";
import bannerImage from "@assets/images/bannerlogo.png";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { I18nContext } from "@app/_layout";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from "@context/OCRContextProvider";
import {useVoice} from "@context/VoiceContextProvider";
import { useFavs } from "@context/FavsContextProvider";
import { Starred } from "@customTypes/starred";
import uuid from "react-native-uuid";
import { Audio } from "expo-av";
import HighlightSpeech from "@/components/speech/HighlightSpeech";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import TextRecognition from "@react-native-ml-kit/text-recognition";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import Constants from "expo-constants";
import { useThemeContext, useThemeUpdate } from "@context/ThemeContextProvider";
import { indexStyles } from "@styles/IndexStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";



Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function HomeScreen() {
  const styles = indexStyles();
  const screenWidth = Dimensions.get("window").width;
  const inputAccessoryViewID = "uniqueID";
  const { voicestate, startRecognizing, stopRecognizing,resetState,isReady } =
    useVoice();
  const {
    openGallery,
    resetPhotoPath,
    resetImageSource,
    recognisedText,
    showCamera,
    setEnableCamera,
    isRecognising,
  } = useCamera();
  const { capitostate, capitoSimplify, capitoAssistanceScores } =
    useCapitoService();
  const { addFav, numberOfFavs } = useFavs();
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

  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const i18n = useContext(I18nContext);
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const router = useRouter();

  const [text, setText] = useState("");
  const [translate, setTranslate] = useState(false);

  const inputRef = useRef<TextInput>(null);


  const dismissKeyboard = () => {
    Keyboard.dismiss();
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
        message: "Simplified text from iDEM Mobile: " + "\n" + text,
      });
    } catch (error: any) {
      console.error(error.message);
    }
  };

  const clearState = () => {
    console.log('START CLEAR STATE  !!!');
    setText('');
    setIsPlaying(false);
    setHideToolBar(false);
    setTranslate(false);
    setMySimplify(null);
    seta1Score(0);
    seta2Score(0);
    setb1Score(0);
    setttlScore(0);
    
    console.log('CLEAR STATE  !!!');
   };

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
      const result = await capitoSimplify(text, "en", proficiency);
      const capitioResponse = result.content;
      const scores = await capitoAssistanceScores(result.content, "en");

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

  const showOriginalText = async () => {
    if (mySimplify && mySimplify.originalText) {
      setText(mySimplify.originalText.text);
      seta1Score(mySimplify.originalText.scores.a1score);
      seta2Score(mySimplify.originalText.scores.a2score);
      setb1Score(mySimplify.originalText.scores.b1score);
      setttlScore(mySimplify.originalText.scores.ttlscore);
    }
  };

  const saveToFavourites = async () => {
    addFav(mySimplify);
    Toast.show("Added to My Texts.", {
      duration: Toast.durations.LONG,
    });
  };

  const hideKeyBoard = async () => {
    Keyboard.dismiss();
  };

  const DismissKeyboard = ({ children }) => (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
      }}
    >
      {children}
    </TouchableWithoutFeedback>
  );
  useEffect(() => {
    console.log('useEffect 1');
    if (text.length > 0) {
      if (!voicestate.isRecording) {
        setHideToolBar(true);
      }
    }else{
      setHideToolBar(false);
    }
  }, [text]);

  useEffect(() => {
    console.log('useEffect 2');
    const fetchScores = async () => {
      try {
        if (text.length > 0 && !translate) {
        //  alert(text);
          const score = await capitoAssistanceScores(text, "en");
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
       // alert(e);
        console.error(e);
      }
    };
    if(text.length > 0)
      {
        if(voicestate.isRecording == false) 
        setHideSimplify(false);
      }
      else{
        setHideSimplify(true);
      }

    fetchScores();
  }, [text, translate]);

  const navigatetoFullScreen = () => {
    setIsPlaying(false);
    router.push({
      pathname: "/pages/FullScreen",
      params: {
        simplifyObject: JSON.stringify(mySimplify),
      },
    });
  };
  useFocusEffect(
    useCallback(() => {
      console.log('index reset');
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
          console.log('INDEX voicestate isrecording ' + voicestate.isRecording);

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

  useFocusEffect(
    useCallback(() => {
      resetImageSource();
      const updateRecognisedText = async () => {
        try {
          if (recognisedText && recognisedText.length > 0) {
            setText(recognisedText);
            setHideSimplify(false);
            setHideToolBar(true);
          }
        } catch (e) {
          console.error(e);
        }
      };

      updateRecognisedText();

      return () => { };
    }, [recognisedText])
  );
  //Dark Mode Context
  const theme = useThemeContext();
  const themeColors = colorTheme();
  return (
    <>
      <SafeAreaView style={[styles.page, { backgroundColor: themeColors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style={theme === "light" ? "dark" : "light"} />
        <View style={styles.banner}>
          <Image
            style={{ width: 140, height: 45 }}
            source={{ uri: bannerImageUri }}
          />
        </View>
        <View style={styles.header}>
          <Text style={[styles.title, { color: themeColors.text }]}>{i18n?.translate("aitextsimplify")}</Text>
          {text.length > 0 && (
            <AnimatedProgressBar
              percentage={ttlScore}
              colors={[Colors.lightGreen, Colors.yellow, Colors.lightRed]}
              duration={500}
            />
          )}
        </View>

        <View style={[styles.containerInput, { backgroundColor: themeColors.card }]}>
          <TextInput
            ref={inputRef}
            editable={true}
            style={[styles.textInput, { backgroundColor: themeColors.backgroundColor, color: themeColors.text }]}
            multiline={true}
            value={text}
            onChangeText={setText}
            inputAccessoryViewID={inputAccessoryViewID}
          />
          {translate && (
            <>
              <View style={[styles.bottomColumn, { backgroundColor: themeColors.card }]}>
                <Link
                  href={{
                    pathname: "/pages/FullScreen",
                    params: {
                      simplifyObject: JSON.stringify(mySimplify),
                    },
                  }}
                >
                  <Ionicons name="resize-outline" size={35} color="#48cee1" />
                </Link>
                <TouchableOpacity onPress={saveToFavourites}>
                  <FontAwesome name="sticky-note-o" size={35} color="#48cee1" />
                </TouchableOpacity>
                <TouchableOpacity onPress={onShare}>
                  <Ionicons
                    name="share-social-sharp"
                    size={35}
                    color="#48cee1"
                  />
                </TouchableOpacity>
              </View>
              <View style={[styles.rightTopColumn, { backgroundColor: themeColors.background }]}>
                {(!mySimplify ||
                  (mySimplify && mySimplify.originalText.text !== text)) && (
                    <TouchableOpacity onPress={showOriginalText}>
                      <Ionicons
                        name="arrow-undo-circle-outline"
                        size={35}
                        color="#48cee1"
                      />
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

        {!hideControls && !hideSimplify && (
          <View style={[styles.buttonToolbar, { backgroundColor: themeColors.background }]}>
            <View style={[styles.buttonsAIRow, { backgroundColor: themeColors.background }]}>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={b1ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("b1")}
                />
                <Text style={styles.buttonAIText}>
                  {i18n?.translate("simplelanguage") || "Easiest"}
                </Text>
              </View>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a2ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("a2")}
                />
                <Text style={styles.buttonAIText}>
                  {" " + (i18n?.translate("easylanguage") || "Easier") + " "}
                </Text>
              </View>
              <View style={styles.buttonTextContainer}>
                <CustomButtonComponent
                  iconUri={a1ImageUri}
                  shadowColor="grey"
                  onPress={() => simplifyText("a1")}
                />
                <Text style={styles.buttonAIText}>
                  {i18n?.translate("easyread") || "Very Easy"}
                </Text>
              </View>
            </View>
          </View>
        )}

        {!hideControls && !hideToolBar && (
          <View style={[styles.buttonsRow, { backgroundColor: themeColors.background, }]}>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background, }]}>

              <TouchableOpacity
                onPress={() => {
                  clearState();
                  openGallery();
                }}
              >
                <Ionicons name="images" size={40} color="#48cee1" />
              </TouchableOpacity>
            </View>
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background, }]}>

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
              >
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
            <View style={[styles.buttonContainer, { backgroundColor: themeColors.background, }]}>

              <TouchableOpacity
                onPress={() => {
                  clearState();
                  toggleCamera();
                }}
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
      </SafeAreaView>
      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <Button onPress={() => hideKeyBoard()} title="Done" />
        </InputAccessoryView>
      )}
    </>
  );
}
