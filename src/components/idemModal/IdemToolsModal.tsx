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
  Platform,
  TouchableWithoutFeedback,
} from "react-native";
import Modal from 'react-native-modal';
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { I18nContext } from "@app/_layout";
import { useVoice } from "@context/VoiceContextProvider";
//import { useCapitoService } from "@hooks/useCapitoService";
import { useLanguageService } from "@hooks/useLanguageService";
import { useCamera } from "@context/OCRContextProvider";
import uuid from "react-native-uuid";
import bannerImage from "@assets/images/bannerlogo.png";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import SimplifyTextButton from "@/components/screen/SimplifyTextButton";
import AnimatedProgressBar from "@/components/progressBar/ProgressBar";
import Constants from "expo-constants";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import CameraComponent from "@/components/camera/CameraComponent";
import { useThemeContext } from "@context/ThemeContextProvider";
import { LanguageContext } from '@context/LanguageContextProvider'; 
import Toast from "react-native-root-toast";
import { useSimplifierSettings } from "@context/SimplifierContextProvider";

interface IdemToolsModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
}

const IdemToolsModal: React.FC<IdemToolsModalProps> = ({ isVisible, onClose, onSubmit }) => {
  const inputAccessoryViewID = "uniqueID";
  const themeColors = colorTheme();
  const { voicestate, startRecognizing, stopRecognizing, resetState, isReady } = useVoice();
  const { openGallery, resetPhotoPath, resetImageSource, recognisedText, showCamera, setEnableCamera, isRecognising } = useCamera();
  //const { capitoSimplify, capitoAssistanceScores } = useCapitoService();
  const { simplify, calculateTtlScore } = useLanguageService();
  const { settings: simplifierSettings } = useSimplifierSettings();
  const { language } = useContext(LanguageContext); // Current language context
  const { i18n } = useContext(I18nContext); // Multilingual context
  const showSingleSimplify = simplifierSettings.provider === "idem";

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
       console.log('clearState !!!!! toolsmodal' );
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
  };

  useEffect(() => {
    setIsCameraActive(showCamera);
  }, [showCamera]);

  useEffect(() => {
    clearState();
  }, [isVisible]);

  const simplifyText = async (proficiency: string) => {
    if (!text.trim()) {
      Toast.show(i18n("text_required"), {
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

    if (mySimplify && mySimplify[proficiencyField]?.text) {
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
     // const capitioResponse = result.content;
      //const scores = await capitoAssistanceScores(result.content, language);
     // const result = await capitoSimplify(text, language, proficiency);
     const result = await simplify(text, language, proficiency);
     const capitioResponse = result;
     
     //const scores = await capitoAssistanceScores(result.content, language);
     const scores = await calculateTtlScore(result, language);
      seta1Score(scores.a1.combined);
      seta2Score(scores.a2.combined);
      setb1Score(scores.b1.combined);
      setttlScore(
        100 - Math.ceil((scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3)
      );

      setMySimplify((prevData) => ({
        ...prevData,
        [proficiencyField]: {
          text: capitioResponse,
          scores: {
            a1score: scores.a1.combined,
            a2score: scores.a2.combined,
            b1score: scores.b1.combined,
            ttlscore: Math.ceil((scores.a1.combined + scores.a2.combined + scores.b1.combined) / 3),
          },
        },
      }));

      setText(capitioResponse);
      setTranslate(true);
    } catch (error) {
      console.error("Error in capitoSimplify:", error);
    } finally {
      setIsSimplify(false);
    }
  };

  const showOriginalText = () => {
    if (mySimplify?.originalText) {
      setText(mySimplify.originalText.text);
      seta1Score(mySimplify.originalText.scores.a1score);
      seta2Score(mySimplify.originalText.scores.a2score);
      setb1Score(mySimplify.originalText.scores.b1score);
      setttlScore(mySimplify.originalText.scores.ttlscore);
    }
  };

  const hideKeyBoard = () => {
    Keyboard.dismiss();
  };

  // Multilingual and accessibility labels are added here.
  return (
    <Modal isVisible={isVisible} style={[styles.modal, { backgroundColor: themeColors.background }]}>
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        {isCameraActive ? (
          <CameraComponent allowNavigation={false} />
        ) : (
          <>
            <View style={styles.banner}>
              <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
            </View>
            <View style={styles.header}>
              <Text
                style={[styles.title, { color: themeColors.text }]}
                accessibilityLabel={i18n("aitextsimplify_accessibility_label")}
              >
                {i18n("aitextsimplify")}
              </Text>
              {text.length > 0 && (
                <AnimatedProgressBar
                  percentage={ttlScore}
                  colors={[Colors.lightGreen, Colors.coolBlue, Colors.lightRed]}
                  duration={500}
                  accessibilityLabel={i18n("progress_bar_accessibility_label")}
                />
              )}
            </View>
            <View style={[styles.containerInput, { backgroundColor: themeColors.card }]}>
              <TextInput
                ref={inputRef}
                editable={true}
                style={[styles.textInput, { backgroundColor: themeColors.card, color: themeColors.text }]}
                multiline={true}
                value={text}
                onChangeText={setText}
                inputAccessoryViewID={inputAccessoryViewID}
                accessibilityLabel={i18n("text_input_accessibility_label")}
              />
              {text.length > 0 && (
                <View style={styles.rightColumn}>
                  <TouchableOpacity onPress={clearState} accessibilityLabel={i18n("close_button_accessibility_label")}>
                    <Ionicons name="close-circle" size={35} color="#48cee1" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            {!hideControls && !hideSimplify && (
              <View style={[styles.buttonsAIRow, { backgroundColor: themeColors.background }]}>
                {showSingleSimplify ? (
                  <SimplifyTextButton
                    label={i18n("aitextsimplify")}
                    onPress={() => simplifyText("a2")}
                    accessibilityLabel={i18n("aitextsimplify")}
                  />
                ) : (
                  <>
                    <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                      <CustomButtonComponent
                        iconUri={b1ImageUri}
                        shadowColor="grey"
                        onPress={() => simplifyText("b1")}
                        accessibilityLabel={i18n("simpleLanguage_accessibility_label")}
                      />
                    </View>
                    <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                      <CustomButtonComponent
                        iconUri={a2ImageUri}
                        shadowColor="grey"
                        onPress={() => simplifyText("a2")}
                        accessibilityLabel={i18n("easyLanguage_accessibility_label")}
                      />
                    </View>
                    <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                      <CustomButtonComponent
                        iconUri={a1ImageUri}
                        shadowColor="grey"
                        onPress={() => simplifyText("a1")}
                        accessibilityLabel={i18n("easyRead_accessibility_label")}
                      />
                    </View>
                  </>
                )}
              </View>
            )}
            {!hideControls && !hideToolBar && (
              <View style={[styles.buttonsRow, { backgroundColor: themeColors.background }]}>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <TouchableOpacity onPress={openGallery} accessibilityLabel={i18n("open_gallery_accessibility_label")}>
                    <Ionicons name="images" size={40} color="#48cee1" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <TouchableOpacity
                    style={[styles.toolbar, { backgroundColor: themeColors.card }]}
                    onPress={() => (voicestate.isRecording ? stopRecognizing() : startRecognizing())}
                    accessibilityLabel={i18n("voice_recognition_accessibility_label")}
                  >
                    <Ionicons name={voicestate.isRecording ? "stop-circle-outline" : "mic-circle-outline"} size={90} color="#48cee1" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.buttonContainer, { backgroundColor: themeColors.background }]}>
                  <TouchableOpacity onPress={toggleCamera} accessibilityLabel={i18n("camera_accessibility_label")}>
                    <Ionicons name="camera" size={48} color="#48cee1" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {(isSimplify || isRecognising) && (
              <View style={[styles.activityIndicatorStyle, { backgroundColor: themeColors.actIndicator }]}>
                <ActivityIndicator size="large" color="#48cee1" accessibilityLabel={i18n("loading_indicator_accessibility_label")} />
              </View>
            )}
            {!hideControls && (
              <View style={[styles.modalFooter, { backgroundColor: themeColors.background }]}>
                <TouchableOpacity onPress={onClose} style={styles.footerButton} accessibilityLabel={i18n("cancel_button_accessibility_label")}>
                  <Text style={styles.cancelButtonText}>{i18n("cancel")}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onSubmit(text)} style={styles.footerButton} accessibilityLabel={i18n("submit_button_accessibility_label")}>
                  <Text style={styles.submitButtonText}>{i18n("submit")}</Text>
                </TouchableOpacity>
              </View>
            )}
            {Platform.OS === "ios" && (
              <InputAccessoryView nativeID={inputAccessoryViewID}>
                <Button onPress={hideKeyBoard} title={i18n("done")} />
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
    margin: 0,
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
