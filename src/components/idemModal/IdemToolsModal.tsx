import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  TextInput,
  ActivityIndicator,
  Keyboard,
  TouchableOpacity,
  InputAccessoryView,
  Button,
  Dimensions,
  Platform,
} from "react-native";
import Modal from 'react-native-modal';
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { I18nContext } from "@app/_layout";
import { useVoice } from "@context/VoiceContextProvider";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from "@context/OCRContextProvider";
import uuid from "react-native-uuid";
import bannerImage from "@assets/images/bannerlogo.png";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import Constants from "expo-constants";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import CameraComponent from "@/components/camera/CameraComponent";
import { useThemeContext } from "@context/ThemeContextProvider";

interface IdemToolsModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
}

const IdemToolsModal: React.FC<IdemToolsModalProps> = ({ isVisible, onClose, onSubmit }) => {
  const inputAccessoryViewID = "uniqueID";
  const themeColors = colorTheme();
  const { voicestate, startRecognizing, stopRecognizing, resetState,isReady } = useVoice();
  const {
    openGallery,
    resetPhotoPath,
    resetImageSource,
    recognisedText,
    showCamera,
    setEnableCamera,
    isRecognising,
  } = useCamera();
  const { capitoSimplify, capitoAssistanceScores } = useCapitoService();
  const [text, setText] = useState("");
  const [translate, setTranslate] = useState(false);
  const [isSimplify, setIsSimplify] = useState(false);
  const [mySimplify, setMySimplify] = useState<Starred | null>(null);
  const [a1Score, seta1Score] = useState(0);
  const [a2Score, seta2Score] = useState(0);
  const [b1Score, setb1Score] = useState(0);
  const [ttlScore, setttlScore] = useState(0);
  const [hideControls, setHideControls] = useState(false);
  const [hideToolBar, setHideToolBar] = useState(false);
  const [hideSimplify, setHideSimplify] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const i18n = useContext(I18nContext);
  const inputRef = useRef<TextInput>(null);
  const [isReset, setIsReset] = useState(false);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const dismissKeyboard = () => {
    Keyboard.dismiss();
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

  const toggleCamera = () => {
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(true);
    //setIsCameraActive(true);
  };
  useEffect(() => {
    setIsCameraActive(showCamera)
  }, [showCamera]); // Dependency array, ensures effect runs when imageSource changes
  useEffect(() => {
    clearState();
  }, [isVisible]); // Dependency array, ensures effect runs when imageSource changes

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

  }, [text, translate]);


  useFocusEffect(
    useCallback(() => {
      console.log('modal Recog ' +recognisedText );
      if (recognisedText && recognisedText.length > 0) {
        setText(recognisedText);
        setHideToolBar(true);
        resetImageSource();
      }
    }, [recognisedText])
  );
  useFocusEffect(
    useCallback(() => {
      console.log('tools modal reset');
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
            console.log('tools modal updateVoiceText ' + voicestate.partialResults[0]);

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
          console.log('tools modal voicestate isrecording ' + voicestate.isRecording);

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

  //Dark Mode Context
  const theme = useThemeContext();

  return (
    <Modal isVisible={isVisible} style={[styles.modal, { backgroundColor: themeColors.background }]}>
      <SafeAreaView  style={[styles.container, { backgroundColor: themeColors.background }]}>
        {isCameraActive ? (
                <CameraComponent allowNavigation={false}/>
        ) : (
          <>
            <View style={styles.banner}>
              <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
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
                style={[styles.textInput, {
                  backgroundColor: themeColors.card,
                  color: themeColors.text,
                }]}
                multiline={true}
                value={text}
                onChangeText={setText}
                inputAccessoryViewID={inputAccessoryViewID}
              />
                        {text.length > 0 && (
            <View style={styles.rightColumn}>
              <TouchableOpacity onPress={clearState}>
                <Ionicons name="close-circle" size={35} color="#48cee1" />
              </TouchableOpacity>
            </View>
          )}
            </View>
            {!hideControls && !hideSimplify && (
              <View style={[styles.buttonsAIRow, { backgroundColor: themeColors.background }]}>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <CustomButtonComponent
                    iconUri={b1ImageUri}
                    shadowColor="grey"
                    onPress={() => simplifyText("b1")}
                  />
                </View>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <CustomButtonComponent
                    iconUri={a2ImageUri}
                    shadowColor="grey"
                    onPress={() => simplifyText("a2")}
                  />
                </View>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <CustomButtonComponent
                    iconUri={a1ImageUri}
                    shadowColor="grey"
                    onPress={() => simplifyText("a1")}
                  />
                </View>
              </View>
            )}
            {!hideControls && !hideToolBar && (
              <View style={[styles.buttonsRow, { backgroundColor: themeColors.background }]}>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <TouchableOpacity
                    onPress={() => {
                      clearState();
                      openGallery();
                    }}
                  >
                    <Ionicons name="images" size={40} color="#48cee1" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <TouchableOpacity
                    style={[styles.toolbar, { backgroundColor: themeColors.card }]}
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
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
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
            {!hideControls && (
              <View  style={[styles.modalFooter, { backgroundColor: themeColors.background }]}>
                <TouchableOpacity style={styles.footerButton} onPress={onClose}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.footerButton} onPress={() => onSubmit(text)}>
                  <Text style={styles.submitButtonText}>Submit</Text>
                </TouchableOpacity>
              </View>
            )}
            {Platform.OS === "ios" && (
              <InputAccessoryView nativeID={inputAccessoryViewID}>
                <Button onPress={hideKeyBoard} title="Done" />
              </InputAccessoryView>
            )}
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0, // Fullscreen modal
  },
  container: {
    flex: 1,
    backgroundColor: 'white',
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
    flex: 1,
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

export default IdemToolsModal;
