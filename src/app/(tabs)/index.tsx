import { Link, Stack, router } from 'expo-router';
import React, { useContext, useEffect, useRef, useState } from 'react';

import {
  Text, View, StyleSheet, SafeAreaView,
  Pressable, TouchableWithoutFeedback,
  Image, TextInput, useWindowDimensions, Button, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard, Share,
  TouchableOpacity,
  LogBox
} from 'react-native';

import Toast from 'react-native-root-toast';
import { StatusBar } from 'expo-status-bar';
import bannerImage from '@assets/bannerlogo.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { I18nContext } from '@app/_layout';
import { useRouter } from 'expo-router';
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { useCapitoService } from "@hooks/useCapitoService";
import { useCamera } from '@context/OCRContextProvider';
import { useFavs } from '@context/FavsContextProvider';
import { Starred } from '@customTypes/index';
import uuid from 'react-native-uuid';
import { Audio } from "expo-av";
import { Animated, Dimensions } from 'react-native';
import HighlightSpeech from '@/components/speech/HighlightSpeech';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import AnimatedProgressBar from '@/components/progressBar/ProgressBar';
import { useThemeContext, useThemeUpdate } from '@context/ThemeContextProvider';
import { indexStyles } from '@styles/IndexStyles';
import Colors from '../styles/Colors';

Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function HomeScreen() 
{
  const styles = indexStyles();
  const screenWidth = Dimensions.get('window').width;
  const { voicestate, startRecognizing, stopRecognizing } = useVoiceRecognition();
  const { openGallery,resetPhotoPath, resetImageSource, recognisedText,showCamera,setEnableCamera,isRecognising } = useCamera();

  const { capitostate, capitoSimplify } = useCapitoService();
  const { addFav,numberOfFavs } = useFavs();
  const [textInputKey, setTextInputKey] = useState(0);

  useEffect(() => {
    console.log("home "  + "show " + showCamera);
   }, [showCamera]); // Dependency array, ensures effect runs when imageSource changes

  const toggleCamera = () => 
  {
    console.log("Toggle " + showCamera);
    resetImageSource();
    resetPhotoPath();
    setEnableCamera(!showCamera);
    router.push('/pages/CameraScreen'); // Navigate to InformationScreen
  };

  useEffect(() => {
    console.log("state OCR " +showCamera);
  }, [showCamera]); // Depend on results and setText function

  useEffect(() => {
    console.log("state Favs " +numberOfFavs);
  }, [numberOfFavs]); // Depend on results and setText function

  const [showSize, SetSize] = useState(false);
  const [isSimplify, setIsSimplify] = useState(false);
  const [mySimplify, setMySimplify] = useState<Starred | null>(null);
  const [favs, setFavs] = useState<Starred[]>([]);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [maxHeightText, setMaxHeightText] = useState(300);
  const [hideControls, setHideControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const slideAnim = useRef(new Animated.Value(screenWidth)).current; // Start off-screen, Ref for the animated value
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;


  const i18n = useContext(I18nContext);

  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const router = useRouter();

  const [text, setText] = useState('');
  const [translate, setTranslate] = useState(false);
  const [record, setRecord] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [delayFocus, setDelayFocus] = useState(true);
  const [overlayVisible, setOverlayVisible] = useState(true);

  const inputRef = useRef<TextInput>(null);
  
  //Share button
  const onShare = async () => 
  {
    try 
    {
      const result = await Share.share({
        message: ('Simplified text from iDEM Mobile: ' + '\n' + text),
      });
    }

    catch (error: any) {console.error(error.message);}
  }

//   const openFileManager = async () => {
//     const result = await DocumentPicker.getDocumentAsync({
//         type: "application/*", // application/pdf for only PDF, asterisk for PDF, DOC and DOCX, "image/*" for images too
//         multiple: false,
//     });        
//     if (!result.canceled && result.assets && result.assets.length > 0) {
//         // handle document
//     }
// };

  const simplifyText = async (proficiency: string) => 
  {
    if (!text.trim()) 
    {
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

    if (proficiency in proficiencyMap) 
    {
      proficiencyField = proficiencyMap[proficiency as keyof typeof proficiencyMap];
    } 
    
      else 
      {
        // Handle the case where proficiency is not a valid key
        proficiencyField = 'easyRead';
      }

    if (mySimplify && proficiencyField in mySimplify) 
    {
      const field = proficiencyField as keyof Starred;
      const content = mySimplify[field];

      if (content) 
      {
        setText(content);
        setIsSimplify(false); // Hide the loader
        return;
      }
    }

    let textToSimplify = text; // Default to using the input text

    // Check if mySimplify is null, and if so, create a new data object with a UUID
    if (!mySimplify) 
    {
      const newData = 
      {
        id: uuid.v4() as string,
        originalText: text,
        easyRead: '', // Placeholder, to be updated with real data
        easyLanguage: '',
        simpleLanguage: '',
        date:new Date(),
      };

      console.log(JSON.stringify(newData));

      setMySimplify(newData); // Schedule state update
      // Directly use the new data for this operation
      textToSimplify = newData.originalText;
    }

    try 
    {
      const result = await capitoSimplify(textToSimplify, "en", proficiency);
      setMySimplify(prevData => 
      {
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
    } 
    
      catch (error) 
      {
        console.error('Error in capitoSimplify:', error);
      } 
      
        finally 
        {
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
  const togglePlay = () => {
    if ((isPlaying == false) && (hideControls == true)) {
      Keyboard.dismiss();
      setTimeout(() => {
        setIsPlaying(!isPlaying);
      }, 2000);
    }
    else {
      setIsPlaying(!isPlaying);
    }
  };


  const navigatetoFullScreen = () => {
    setIsPlaying(false);
    /* pathname: "/pages/FullScreen",
     params: {
       originalText: mySimplify?.originalText,
       easyRead: mySimplify?.easyRead,
       easyLanguage: mySimplify?.easyLanguage,
       simpleLanguage: mySimplify?.simpleLanguage
     }*/
    router.push({
      pathname: "/pages/FullScreen", params: {
        originalText: mySimplify?.originalText,
        easyRead: mySimplify?.easyRead,
        easyLanguage: mySimplify?.easyLanguage,
        simpleLanguage: mySimplify?.simpleLanguage
      }
    });
  }
  // Effect to handle setting text when results change
  useEffect(() => {
    console.log("state " + voicestate.isRecording);

    if (voicestate.results.length > 0) {
      console.log(text + " " + voicestate.results[0]);
      if(text != voicestate.results[0])
      setText(voicestate.results[0]); // Set the first result as the text
    }else{
      if (voicestate.partialResults.length > 0) {
        setText(voicestate.partialResults[0]); // Set the first result as the text

      }
    }
  }, [voicestate.results,voicestate.partialResults]); // Depend on results and setText function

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

  // Temporary placement for OCR functionality
  useEffect(() => 
  {
    (async () => 
      {
        try
        {
        //  console.log("Image from main menu gallery button. Current imageSource:", imageSource);
          if(recognisedText){
          if (recognisedText.length > 0)
          {
            console.log("HOME ", recognisedText);
            setText(recognisedText);
            
          }}
        }

        catch (e) {console.error(e);}
    })();
  },[recognisedText]);


  //Dark Mode Context
  const theme = useThemeContext();

  return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        
        <SafeAreaView style={styles.page}>
              <Stack.Screen options={{ headerShown: false }} />
              <StatusBar style={theme === 'light'?  "dark" : "light"} />
              <DismissKeyboard>
                <View style={styles.banner}>
                  <Image style={{ width: 140, height: 45 }} source={{ uri: bannerImageUri }} />
                </View>
              </DismissKeyboard>
              <DismissKeyboard>
                <View style={styles.header}>
                  <Text style={styles.title}>{i18n?.translate('aitextsimplify')}</Text>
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
                    if (isPlaying == false) {
                      setTimeout(() => {

                        requestAnimationFrame(() => {
                          console.log("requestAnimationFrame");
                          if (inputRef.current !== null) {
                            inputRef.current.focus(); // Attempt to focus within the next frame
                          }
                        });

                      }, 500);
                      setHideControls(true);
                      setOverlayVisible(false);
                    } else {
                      console.log("AUDIO IS PLAYING  !!!!!");
                    }
                  }, 100);


                }}
                activeOpacity={1} // Make it visually "invisible" as an overlay
              >
                <HighlightSpeech
                  text={text.length > 0 ? text : 'Type here'}
                  isPlaying={isPlaying}
                  onStart={() => setIsPlaying(true)}
                  onStop={() => setIsPlaying(false)}
                  textStyle={text.length > 0 ? styles.textInputOver : styles.textInputOverEmpty}
                  highlightStyle={{ backgroundColor: Colors.lightBlue, fontFamily: 'InterSemi' }}
                  scroll={true}
                />

                {translate && (
                  <>
                    <View style={[styles.bottomColumn, { zIndex: overlayVisible ? 0 : 1 }]}>

                      <Pressable onPress={navigatetoFullScreen}>

                        <Ionicons name="resize-outline" size={35} color={Colors.lightBlue} />

                      </Pressable>
                      <Pressable onPress={saveToFavourites}>
                        <Ionicons name="star" size={35} color={Colors.lightBlue} />
                      </Pressable>
                      <Pressable onPress={onShare}>
                        <Ionicons name="share-social-sharp" size={35} color={Colors.lightBlue} />
                      </Pressable>
                      <Pressable onPress={togglePlay}>
                        {isPlaying ? (
                          <Ionicons name="stop-circle-outline" size={35} color={Colors.lightBlue} />
                        ) : (
                          <Ionicons name="play-circle-outline" size={35} color={Colors.lightBlue} />
                        )}



                      </Pressable>
                    </View>
                    <View style={styles.rightTopColumn}>
                      {(!mySimplify || (mySimplify && mySimplify.originalText !== text)) && (
                        <Pressable onPress={showOriginalText}>
                          <Ionicons name="arrow-undo-circle-outline" size={35} color={Colors.lightBlue} />
                        </Pressable>
                      )}
                    </View>
                  </>
                )}
                {text.length > 0 && (
                  <View style={styles.rightColumn}>
                    <Pressable
                      onPress={() => {
                        setIsPlaying(false);
                        setText('');
                        setTranslate(false);
                        setMySimplify(null);
                      }}
                    >
                      <Ionicons name="close-circle" size={35} color={Colors.lightBlue} />
                    </Pressable>
                  </View>
                )}

              </TouchableOpacity>
            )}
            
            <TextInput
              ref={inputRef}
              editable={true} //   editable
              style={[styles.textInput, { zIndex: overlayVisible ? 0 : 1 },
              hideControls ? text.length != 0 ? { maxHeight: 360, paddingTop: 35, paddingBottom: 0, fontSize: 17, fontFamily: 'InterSemi' } : { fontSize: 15, fontFamily: 'InterSemi' } : { maxHeight: 360, paddingTop: 35, paddingBottom: 0, fontSize: 17, fontFamily: 'InterSemi' }
              ]}
              multiline={true}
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
                        originalText: mySimplify?.originalText, 
                        easyRead: mySimplify?.easyRead,
                        easyLanguage: mySimplify?.easyLanguage, 
                        simpleLanguage: mySimplify?.simpleLanguage
                      },
                    }}
                  >

                    <Ionicons name="resize-outline" size={35} color={Colors.lightBlue} />
                  </Link>
                  <Pressable onPress={saveToFavourites}>
                    <Ionicons name="star" size={35} color={Colors.lightBlue} />
                  </Pressable>
                  <Pressable onPress={onShare}>
                    <Ionicons name="share-social-sharp" size={35} color={Colors.lightBlue} />
                  </Pressable>
                  <Pressable onPress={togglePlay}>
                    {isPlaying ? (
                      <Ionicons name="stop-circle-outline" size={35} color={Colors.lightBlue} />
                    ) : (
                      <Ionicons name="play-circle-outline" size={35} color={Colors.lightBlue} />
                    )}



                  </Pressable>
                </View>
                <View
                  style={[styles.rightTopColumn, { zIndex: overlayVisible ? 0 : 1 }]}
                >
                  {(!mySimplify || (mySimplify && mySimplify.originalText !== text)) && (
                    <Pressable onPress={showOriginalText}>
                      <Ionicons name="arrow-undo-circle-outline" size={35} color={Colors.lightBlue} />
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
                    //  cancelRecognizing();
                  }}
                >
                  <Ionicons name="close-circle" size={35} color={Colors.lightBlue} />
                </Pressable>
              </View>
            )}

          </View>
          {text === null || (text.length === 0 || hideControls === false || Platform.OS === 'ios') && (
            <DismissKeyboard>
              <View style={styles.buttonToolbar}>

              <AnimatedProgressBar
                percentage={50}
                colors={[Colors.lightRed, Colors.yellow, Colors.lightGreen]}
                duration={500}
              />
                {/* Row of Buttons */}
                <View style={styles.buttonToolbar}>
                  <View style={styles.buttonsAIRow}>
                    {/* First Button-Text Pair */}
                    <View style={styles.buttonTextContainer}>
                      <CustomButtonComponent 
                        iconUri={b1ImageUri} 
                        shadowColor={ "grey" } // ***
                        onPress={() => simplifyText('b1')} 
                      />
                      <Text style={styles.buttonAIText}>
                        {i18n?.translate('simplelanguage') || 'Easiest'}
                      </Text>
                    </View>


                    {/* Second Button-Text Pair */}
                    <View style={styles.buttonTextContainer}>
                      <CustomButtonComponent 
                        iconUri={a2ImageUri} 
                        shadowColor="grey" 
                        onPress={() => simplifyText('a2')} 
                      />
                      <Text style={styles.buttonAIText}>
                        {' ' + (i18n?.translate('easylanguage') || 'Easier') + ' '}
                      </Text>
                    </View>

                    {/* Third Button-Text Pair */}
                    <View style={styles.buttonTextContainer}>
                      <CustomButtonComponent 
                        iconUri={a1ImageUri} 
                        shadowColor="grey" 
                        onPress={() => simplifyText('a1')} 
                      />
                      <Text style={styles.buttonAIText}>
                        {i18n?.translate('easyread') || 'Very Easy'}
                      </Text>
                    </View>
                  </View>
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
                <Pressable onPress={() => {openGallery();}} /*style={styles.iconAlignCenter}*/ >
                  <Ionicons name="images" size={40} color={Colors.lightBlue} />
                </Pressable>
            </View>

            {/* Icon and Text Container 2 (Middle and Larger) */}
            <View style={[styles.buttonContainer, /*styles.middleButtonContainer*/]} >
              <Pressable
                style={styles.toolbar}
                onPress={() => {
                  if (voicestate.isRecording) {
                    stopRecognizing();
                  } else {
                    setText(''); // Clear the text before starting new recognition
                    startRecognizing();
                  }
                }}
              >
                <Ionicons
                  name={voicestate.isRecording ? "stop-circle-outline" : "mic-circle-outline"}
                  size={90}
                  color={Colors.lightBlue}
                />
              </Pressable>
            </View>
            
            {/* Icon and Text Container 3 */}
            <View style={styles.buttonContainer}>
              <Pressable onPress={() => {toggleCamera();}} /*style={styles.iconAlignCenter}*/ >
                  <Ionicons name="camera" size={48} color={Colors.lightBlue} />
              </Pressable>
            </View>
          </Animated.View>

          {(isSimplify|| isRecognising) && (
            <View style={styles.activityIndicatorStyle}>
              <ActivityIndicator size="large" color={Colors.lightBlue} />
            </View>
          )}
    
      
        </SafeAreaView>

      </KeyboardAvoidingView>
  );

}
