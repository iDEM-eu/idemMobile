import { Link, Stack, router } from 'expo-router';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  Text, View, StyleSheet, SafeAreaView,
  Pressable, TouchableWithoutFeedback,
  Image, TextInput, useWindowDimensions, Button, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard, Share,
  TouchableOpacity
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import Toast from 'react-native-root-toast';
import { StatusBar } from 'expo-status-bar';
import bannerImage from '@assets/bannerlogo.png';
import a1Image from '@assets/a1.png';
import a2Image from '@assets/a2.png';
import b1Image from '@assets/b1.png';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { I18nContext } from '@app/_layout';
import { useRouter } from 'expo-router';
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useFavs } from '@context/FavsContextProvider';
import { Starred } from '@customTypes/index';
import uuid from 'react-native-uuid';
import { Audio } from "expo-av";
import * as Speech from 'expo-speech';
import Constants from "expo-constants";
import { Animated, Dimensions } from 'react-native';




Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function HomeScreen() {

  const screenWidth = Dimensions.get('window').width;
  const { state, startRecognizing, stopRecognizing, cancelRecognizing, destroyRecognizer, resetState } =
    useVoiceRecognition();
  const { capitostate, capitoSimplify } = useCapitoService();
  const { addFav } = useFavs();
  const [textInputKey, setTextInputKey] = useState(0);

  const [showSize, SetSize] = useState(false);
  const [isSimplify, setIsSimplify] = useState(false);
  const [mySimplify, setMySimplify] = useState<Starred | null>(null);
  const [favs, setFavs] = useState<Starred[]>([]);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [maxHeightText, setMaxHeightText] = useState(300);
  const [hideControls, setHideControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  // Ref for the animated value
  const slideAnim = useRef(new Animated.Value(screenWidth)).current; // Start off-screen

  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const i18n = useContext(I18nContext);
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [text, setText] = useState('');
  const [translate, setTranslate] = useState(false);
  const [record, setRecord] = useState(false);
  const [stopping, setStopping] = useState(false);
  const router = useRouter();
  const [inputFocused, setInputFocused] = useState(false);
  const [delayFocus, setDelayFocus] = useState(true);

  const [overlayVisible, setOverlayVisible] = useState(true);
  const inputRef = useRef<TextInput>(null);
  const handleSubmit = async () => {
    console.log('handleSubmit');
    setStopping(false);
    console.log('setStopping');
    if (!state.results[0]) return;
    console.log('handleSubmit   :-0 ');
    setText(state.results[0]);
    JSON.stringify(state);
    try {
      // Fetch the audio blob from the server
      console.log(state.results[0]);
    } catch (e) {
      console.error("An error occurred:", e);
    }
  };

  //Share button
  const onShare = async () => {
    try {
      const result = await Share.share({
        message: ('Simplified text from iDEM Modile: ' + '\n' + text),
      });
    }
    catch (error: any) {
      console.error(error.message);
    }
  }


  const simplifyText = async (proficiency: string) => {
    if (!text.trim()) {
      let toast = Toast.show('Must provide input text.', {
        duration: Toast.durations.SHORT,
      });

      return; // Early return if text is empty or only whitespace
    }

    setIsSimplify(true); // Show the loader

    // Define a mapping from proficiency to the corresponding field in mySimplify
    const proficiencyMap = {
      'a1': 'easyRead',
      'a2': 'easyLanguage',
      'b1': 'simpleLanguage',
    };
    let proficiencyField: string | undefined;

    if (proficiency in proficiencyMap) {
      proficiencyField = proficiencyMap[proficiency as keyof typeof proficiencyMap];
    } else {
      // Handle the case where proficiency is not a valid key
      proficiencyField = 'easyRead';
    }

    if (mySimplify && proficiencyField in mySimplify) {
      const field = proficiencyField as keyof Starred;
      const content = mySimplify[field];
      if (content) {
        setText(content);
        setIsSimplify(false); // Hide the loader
        return;
      }
    }
    let textToSimplify = text; // Default to using the input text

    // Check if mySimplify is null, and if so, create a new data object with a UUID
    if (!mySimplify) {
      const newData = {
        id: uuid.v4() as string,
        originalText: text,
        easyRead: '', // Placeholder, to be updated with real data
        easyLanguage: '',
        simpleLanguage: '',
      };
      console.log(JSON.stringify(newData));
      setMySimplify(newData); // Schedule state update
      // Directly use the new data for this operation
      textToSimplify = newData.originalText;
    }
    try {
      const result = await capitoSimplify(textToSimplify, "en", proficiency);
      setMySimplify(prevData => {
        // Check if prevData is null and initialize it if necessary
        const safePrevData = prevData ?? { id: '', originalText: '', easyRead: '', easyLanguage: '', simpleLanguage: '' };

        // Update only the relevant proficiency field based on the current proficiency
        return {
          ...safePrevData,
          easyRead: proficiency === 'a1' ? result.content : safePrevData.easyRead,
          easyLanguage: proficiency === 'a2' ? result.content : safePrevData.easyLanguage,
          simpleLanguage: proficiency === 'b1' ? result.content : safePrevData.simpleLanguage,
        };
      });
      setText(result.content);
      setTranslate(true);
      //setTextInputKey(prevKey => prevKey + 1);
    } catch (error) {
      console.error('Error in capitoSimplify:', error);
    } finally {
      setIsSimplify(false); // Hide the loader once the call is complete
      hideKeyBoard();
    }
  };


  const showOriginalText = async () => {
    console.log("showOriginalText");
    if (mySimplify && mySimplify.originalText) {
      setText(mySimplify.originalText);
    }
  };


  const saveToFavourites = async () => {
    // Add a Toast on screen.
    addFav(mySimplify);
    let toast = Toast.show('Added to favourites.', {
      duration: Toast.durations.LONG,
    });
  };


  const hideKeyBoard = async () => {
    console.log("DISMISS KEYBOARD");
    Keyboard.dismiss();
  }
  const DismissKeyboard = ({ children }) => (
    <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); setTimeout(() => setHideControls(false), 500); }} accessible={false}>
      {children}
    </TouchableWithoutFeedback>
  );

  //cool way to make async function 
  /*
  useEffect(() => {
   (async () => {
      try{
          //console.log("CAPITOLOGIN")
         // const result = await capitoLogin();
          //console.log(result);
  
      }
      catch(e){
          console.error(e);
      }
  
  })();
  
  },[]);*/
  const handleSpeechDone = () => {
    setIsPlaying(false);
    console.log('Speech has finished');
  };

  const handleSpeechError = (error: any) => {
    console.error("Error during speech", error);
    setIsPlaying(false); // Consider updating state on error as well
  };

  const playText = () => {
    const speechOptions = {
      onDone: handleSpeechDone,
      onError: handleSpeechError,
      language: 'en-US'
    };
    if (isPlaying === false) {
      Speech.speak(state.results[0] ? state.results[0] : text ? text : 'Please, write or say something to play the message',
        speechOptions,
      );
      setIsPlaying(true);
    } else {
      Speech.stop().then(() => {
        // This function is called once Speech.stop() has completed
        setIsPlaying(false);
      }).catch(error => {
        console.error("Error stopping speech", error);
        // Handle any errors that occur during the stop process
      });
    }
  }
  const stopPlayText = () => {
    console.log("stopPlayText");
    if (isPlaying === true) {
      Speech.stop().then(() => {
        // This function is called once Speech.stop() has completed
        setIsPlaying(false);
      }).catch(error => {
        console.error("Error stopping speech", error);
        // Handle any errors that occur during the stop process
      });
    }
  }
  const navigatetoFullScreen = () => {
    stopPlayText();
   /* pathname: "/pages/FullScreen",
    params: {
      originalText: mySimplify?.originalText,
      easyRead: mySimplify?.easyRead,
      easyLanguage: mySimplify?.easyLanguage,
      simpleLanguage: mySimplify?.simpleLanguage
    }*/
    router.push({ pathname: "/pages/FullScreen", params: {  originalText: mySimplify?.originalText,
      easyRead: mySimplify?.easyRead,
      easyLanguage: mySimplify?.easyLanguage,
      simpleLanguage: mySimplify?.simpleLanguage } });
  }

  useEffect(() => {

    // console.log(state.isRecording + ' ' + record);

    setRecord(state.isRecording);

    if (!state.partialResults[0]) return;
    setText(state.partialResults[0]);
    //console.log(state.isRecording);


  }, [state]);
  useEffect(() => {
    // This code runs after `mySimplify` has been updated.
    console.log("!!!!!!!!!!!!!  Use Effect !!!!!!!!!!!!!" + JSON.stringify(mySimplify));
    // Here, you can place the code that should run after the state update.
    // If you're navigating away or performing an action based on the new state,
    // it should be done here.
  }, [mySimplify,]); // The effect depends on `mySimplify`, so it runs when `mySimplify` changes.


  useEffect(() => {
    const keyboardShowSub = Keyboard.addListener('keyboardDidShow', (event) => {
      // setKeyboardOffset(event.endCoordinates.height); // Adjust based on keyboard height

      // setTimeout(() => setHideControls(true), 50); // Delay hiding controls

      setHideControls(true);
      console.log('show Keyboard');
    });

    const keyboardHideSub = Keyboard.addListener('keyboardDidHide', () => {
      //setKeyboardOffset(0); // Reset offset when keyboard is hidden
      console.log('hide Keyboard');
      //setMaxHeightText(300);
      hideKeyBoard();
      // setTimeout(() => setHideControls(false), 50); // Delay hiding controls
      setHideControls(false);
    });

    return () => {
      keyboardShowSub.remove();
      keyboardHideSub.remove();
    };
  }, []);
  useEffect(() => {
    if (hideControls === false) {
      // Slide in from the right
      Animated.timing(slideAnim, {
        toValue: 0, // Slide to the original position
        duration: 500, // Duration of the animation
        useNativeDriver: true, // Use native driver for better performance
      }).start(() => { setOverlayVisible(true); });
    } else {
      // Slide out to the right
      Animated.timing(slideAnim, {
        toValue: screenWidth, // Slide out off-screen to the right
        duration: 500, // Duration of the animation
        useNativeDriver: true,
      }).start(() => {
        console.log("Animation DONE set focus ");

        //  inputRef.current.focus();


      });
    }
  }, [hideControls, slideAnim]);
  return (

    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <SafeAreaView style={styles.page}>

        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <DismissKeyboard>
          <View style={styles.banner}>

            <Image
              style={{ width: 140, height: 45 }}
              source={{ uri: bannerImageUri }}
            />
          </View>
        </DismissKeyboard>
        <DismissKeyboard>
          <View style={styles.header}>
            <Text
              style={styles.title}
            > {i18n?.translate('aitextsimplify')}
            </Text>
          </View>

        </DismissKeyboard>


        {/* No need for an extra wrapping <View> here since DismissKeyboard should already return a single child */}
        <View style={styles.containerInput}>
          {overlayVisible && (
            <TouchableOpacity
              style={styles.overlay}
              onPress={() => {
                console.log("PRESSED");
                setTimeout(() => {
                  // setMaxHeightText(150);
                  setTimeout(() => {
                    requestAnimationFrame(() => {
                      console.log("requestAnimationFrame");
                      if (inputRef.current !== null) {
                        inputRef.current.focus(); // Attempt to focus within the next frame
                      }
                    });
                  }, 500);
                }, 100);

                setHideControls(true);
                setOverlayVisible(false);
              }}
              activeOpacity={1} // Make it visually "invisible" as an overlay
            >

              {translate && (
                <>
                  <View style={[styles.bottomColumn, { zIndex: overlayVisible ? 0 : 1 }]}>

                    <Pressable onPress={navigatetoFullScreen}>

                        <Ionicons name="resize-outline" size={35} color="#48cee1" />
                  
                    </Pressable>
                    <Pressable onPress={saveToFavourites}>
                      <Ionicons name="star" size={35} color="#48cee1" />
                    </Pressable>
                    <Pressable onPress={onShare}>
                      <Ionicons name="share-social-sharp" size={35} color="#48cee1" />
                    </Pressable>
                    <Pressable onPress={playText}>
                      {isPlaying ? (
                        <Ionicons name="stop-circle-outline" size={35} color="#48cee1" />
                      ) : (
                        <Ionicons name="play-circle-outline" size={35} color="#48cee1" />
                      )}



                    </Pressable>
                  </View>
                  <View style={styles.rightTopColumn}>
                    {(!mySimplify || (mySimplify && mySimplify.originalText !== text)) && (
                      <Pressable onPress={showOriginalText}>
                        <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
                      </Pressable>
                    )}
                  </View>
                </>
              )}
              {text.length > 0 && (
                <View style={styles.rightColumn}>
                  <Pressable
                    onPress={() => {
                      stopPlayText();
                      setText('');
                      setTranslate(false);
                      setMySimplify(null);
                      resetState();
                    }}
                  >
                    <Ionicons name="close-circle" size={35} color="#48cee1" />
                  </Pressable>
                </View>
              )}

            </TouchableOpacity>
          )}
          <TextInput
            ref={inputRef}
            editable={true} //   editable
            style={[styles.textInput, { zIndex: overlayVisible ? 0 : 1 }, ,
            hideControls ? text.length != 0 ? { maxHeight: 360, paddingTop: 35, paddingBottom: 0, fontSize: 17, fontFamily: 'InterSemi' } : { fontSize: 15, fontFamily: 'InterSemi' } : { maxHeight: 360, paddingTop: 35, paddingBottom: 0, fontSize: 17, fontFamily: 'InterSemi' }
            ]}
            multiline={true}
            placeholder="Type here..."
            value={text}
            onChangeText={setText}
            onBlur={() => {
              // setOverlayVisible(true);
            }}
          />

          {translate && (
            <>
              <View style={[styles.bottomColumn, { zIndex: overlayVisible ? 0 : 1 }]}>

                <Link
                  href={{
                    pathname: "/pages/FullScreen",
                    // /* 1. Navigate to the details route with query params */
                    params: {
                      originalText: mySimplify?.originalText, easyRead: mySimplify?.easyRead,
                      easyLanguage: mySimplify?.easyLanguage, simpleLanguage: mySimplify?.simpleLanguage
                    },
                  }}
                >

                  <Ionicons name="resize-outline" size={35} color="#48cee1" />
                </Link>
                <Pressable onPress={saveToFavourites}>
                  <Ionicons name="star" size={35} color="#48cee1" />
                </Pressable>
                <Pressable onPress={onShare}>
                  <Ionicons name="share-social-sharp" size={35} color="#48cee1" />
                </Pressable>
                <Pressable onPress={playText}>
                  <Ionicons name="play-circle-outline" size={35} color="#48cee1" />
                </Pressable>
              </View>
              <View
                style={[styles.rightTopColumn, { zIndex: overlayVisible ? 0 : 1 }]}
              >
                {(!mySimplify || (mySimplify && mySimplify.originalText !== text)) && (
                  <Pressable onPress={showOriginalText}>
                    <Ionicons name="arrow-undo-circle-outline" size={35} color="#48cee1" />
                  </Pressable>
                )}
              </View>
            </>
          )}
          {text.length > 0 && (
            <View style={[styles.rightColumn, { zIndex: overlayVisible ? 0 : 1 }]}>
              <Pressable
                onPress={() => {
                  setText('');
                  setTranslate(false);
                  setMySimplify(null);
                  resetState();
                }}
              >
                <Ionicons name="close-circle" size={35} color="#48cee1" />
              </Pressable>
            </View>
          )}

        </View>
        {text === null || (text.length === 0 || hideControls === false || Platform.OS === 'ios') && (
          <DismissKeyboard>

            <View style={styles.buttonToolbar}>

              {/* Row of Buttons */}

              <View style={styles.buttonsAIRow}>
                <Pressable style={styles.toolbarai} onPress={() => {
                  simplifyText('a1');
                }}>
                  <Image
                    style={{ width: 45, height: 45 }}
                    source={{ uri: a1ImageUri }}
                  />
                  <Text style={styles.iconTextai}>{i18n?.translate('easyread')}</Text>
                </Pressable>



                {/* Icon and Text Container 2 */}


                <Pressable style={styles.toolbarai} onPress={() => {
                  simplifyText('a2');
                }}>
                  <Image
                    style={{ width: 45, height: 45 }}
                    source={{ uri: a2ImageUri }}
                  />
                  <Text style={styles.iconTextai}>{i18n?.translate('easylanguage')}</Text>
                </Pressable>



                {/* Icon and Text Container 3 */}

                <Pressable style={styles.toolbarai} onPress={() => {
                  simplifyText('b1');
                }}>
                  <Image
                    style={{ width: 45, height: 45 }}
                    source={{ uri: b1ImageUri }}
                  />
                  <Text style={styles.iconTextai}>{i18n?.translate('simplelanguage')}</Text>
                </Pressable>


              </View>

            </View>

          </DismissKeyboard>

        )}
        <Animated.View
          style={[
            styles.buttonsRow,
            {
              transform: [{ translateX: slideAnim }], // Apply animated value here
            },
          ]}
        >
          {/* Icon and Text Container 1 */}
          <View style={styles.buttonContainer}>
            <Pressable style={styles.iconAlignCenter}>
              <Ionicons name="folder-open-outline" size={48} color="#48cee1" />
            </Pressable>
          </View>

          {/* Icon and Text Container 2 (Middle and Larger) */}
          <View style={[styles.buttonContainer, styles.middleButtonContainer]}>
            <Pressable
              style={styles.toolbar}
              onPress={() => {


                if (record) {
                  console.log('BUTTON PRESS CANCEL ');
                  setStopping(true);
                  stopRecognizing();
                  handleSubmit();
                  setRecord(false);
                } else {
                  hideKeyBoard();
                  setRecord(true);
                  console.log('BUTTON PRESS START ! ');
                  setText('');
                  startRecognizing();
                }
              }}
            >

              <Ionicons
                name={record ? "stop-circle-outline" : "mic-circle-outline"}
                size={90}
                color="#48cee1"
              />
            </Pressable>
          </View>

          {/* Icon and Text Container 3 */}
          <View style={styles.buttonContainer}>
            <Pressable style={styles.iconAlignCenter}  >
              <Ionicons name="camera-outline" size={48} color="#48cee1" />
            </Pressable>
          </View>
        </Animated.View>



        {isSimplify && (
          <View style={styles.activityIndicatorStyle}>
            <ActivityIndicator size="large" color="#48cee1" />
          </View>
        )}

      </SafeAreaView>
    </KeyboardAvoidingView>
  );

}
const styles = StyleSheet.create({
  page: {
    // alignItems: 'center',
    // justifyContent: 'center',
    paddingTop: Constants.statusBarHeight,
    flex: 1,
    backgroundColor: '#f3f2fa',
  },
  buttonToolbar: {
    // alignItems: 'center',
    // justifyContent: 'center',
    paddingTop: 0,
    minHeight: 1000,
    flex: 1,
    backgroundColor: '#f3f2fa',

  },
  pageContent: {
    padding: 20,
    flex: 1,
  },
  title: {
    color: '#000',
    fontSize: 30,
    fontFamily: 'InterSemi',
    letterSpacing: 3.0,
    paddingTop: 5
  },
  header: {
    backgroundColor: 'transparent',
    marginTop: 5,
    marginBottom: 5,
    alignItems: 'center',
    justifyContent: 'center',

  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  buttonsRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    backgroundColor: '#f3f2fa',
    alignItems: 'center', // Ensure the items are vertically centered
    justifyContent: 'space-between',
    paddingHorizontal: 10, // Adjust as necessary for spacing from screen edges

  },
  buttonContainer: {
    flex: 1, // Flex applied to ensure equal spacing
    alignItems: 'center', // Center horizontally in container
    justifyContent: 'center', // Center vertically in container
    backgroundColor: '#f3f2fa'
  },
  middleButtonContainer: {
    // Adjust this if you want to explicitly set the height similar to the middle icon
    // to ensure other icons align based on this height.
  },
  iconAlignCenter: {
    // Additional styling for aligning icons if needed
  },
  toolbar: {
    // Styles for your Pressable components, if needed
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 55,
    marginBottom: 10
  },
  toolbarai: {
    backgroundColor: '#48cee1', // Example color
    width: 100, // Uniform width for all buttons
    height: 120, // Height adjusted to accommodate both image and text
    borderRadius: 20, // Rounded corners
    justifyContent: 'center', // Centers the content vertically
    alignItems: 'center', // Centers the content horizontally
    margin: 5, // Margin around each button to avoid clutter
  },
  buttonText: {
    color: '#FDFDFD',
    fontFamily: 'InterSemi',
    fontSize: 16,

    padding: 15,
    paddingHorizontal: 25,
  },
  containerInput: {
    position: 'relative', // Needed for absolute positioning of children
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,

  },
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 5, // Ensure this overlays the TextInput
    backgroundColor: 'transparent', // Transparent so it doesn't visually interfere
  },

  textInput: {
    flex: 1,
    paddingLeft: 10,
    fontSize: 15,
    fontFamily: 'InterSemi',
    minHeight: 100, // Starting height of the TextInput
    maxHeight: 360,
    paddingTop: 50,
    paddingBottom: 30,
    borderRadius: 10,
    backgroundColor: "white",
    color: "grey"

  },
  textInputOver: {
    flex: 1,
    paddingLeft: 10,
    fontSize: 15,
    fontFamily: 'InterSemi',
    minHeight: 100, // Starting height of the TextInput
    maxHeight: 360,
    paddingTop: 50,
    paddingBottom: 30,
    borderRadius: 10,
    backgroundColor: "red",
    color: "grey"

  },
  rightColumn: {
    position: 'absolute',
    right: 0, // Adjust as needed
    bottom: 0, // Adjust to make room for the row of buttons
    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
    // Style the column
  },
  rightTopColumn: {
    position: 'absolute',
    right: 0, // Adjust as needed
    top: 0, // Adjust to make room for the row of buttons
    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
    // Style the column
  },
  bottomColumn: {
    position: 'absolute',
    top: 0, // Positioned at the bottom of the container
    left: 0, // Ensures the view starts from the left edge
    right: 0, // Ensures the view stretches to the right edge
    backgroundColor: 'rgba(255, 255, 255, 0.6)', // Semi-transparent background
    flexDirection: 'row',
    justifyContent: 'center', // Centers the child items horizontally
    alignItems: 'center', // Centers the child items vertically, if needed
    gap: 20,
  },
  closeIcon: {
    marginTop: 10, // Space between icons and the close icon
  },
  buttonsAIRow: {
    flexDirection: 'row', // Align buttons in a row
    justifyContent: 'space-evenly', // Even spacing between buttons
    bottom: 0, // Positioned at the bottom of the container
    left: 0,
    right: 0,
    backgroundColor: '#f3f2fa', // Optional: Semi-transparent background for the button row
    paddingTop: 10, // Padding around buttons for aesthetics
    borderRadius: 20,
  },
  iconAndTextContainer: {
    alignItems: 'center', // Center align items horizontally in the container
    flexDirection: 'column', // Stack items vertically
    flex: 1, // This ensures equal spacing

  },


  iconText: {
    color: '#48cee1', // Text color
    marginTop: 4, // Space between icon and text
    fontSize: 13,
    fontFamily: 'InterSemi',

    // Any additional text styling (font size, etc.)
  },
  iconTextai: {
    color: '#fff', // Text color contrast with button background
    marginTop: 8, // Space between image and text
    fontSize: 12, // Ensure text is readable and fits within the button
    fontFamily: 'InterSemi',
    textAlign: 'center', // Center the text horizontally
    paddingLeft: 5, // Padding on the left
    paddingRight: 5, // Padding on the right
  },


  disabledContainer: {
    // Example style for the container
    opacity: 0.5, // Make the container semi-transparent
  },
  disabledButton: {
    // Example style for the button
    backgroundColor: '#D3D3D3', // Change the background color to grey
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
  container: {
    flex: 1, // Make sure this view takes up the full screen
  },
  inputWrapper: {
    backgroundColor: "red",
    flex: 1
  }
});