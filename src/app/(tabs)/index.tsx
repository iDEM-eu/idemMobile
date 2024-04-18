import { Link, Stack, router } from 'expo-router';
import React, { useContext, useEffect, useState } from 'react';
import {
  Text, View, StyleSheet, SafeAreaView,
  Pressable, TouchableWithoutFeedback,
  Image, TextInput, useWindowDimensions, Button, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard, Share
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import Toast from 'react-native-root-toast';
import { StatusBar } from 'expo-status-bar';
import bannerImage from '@assets/bannerlogo.png';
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



Audio.setAudioModeAsync({
  allowsRecordingIOS: false,
  staysActiveInBackground: false,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true,
  playThroughEarpieceAndroid: false,
});

export default function HomeScreen() {


  const { state, startRecognizing, stopRecognizing, cancelRecognizing, destroyRecognizer, resetState } =
    useVoiceRecognition();
  const { capitostate, capitoSimplify } = useCapitoService();
  const { addFav } = useFavs();
  const [textInputKey, setTextInputKey] = useState(0);

  const [showSize, SetSize] = useState(false);
  const [isSimplify, setIsSimplify] = useState(false);
  const [mySimplify, setMySimplify] = useState<Starred | null>(null);
  const [favs, setFavs] = useState<Starred[]>([]);

  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const i18n = useContext(I18nContext);
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [text, setText] = useState('');
  const [translate, setTranslate] = useState(false);
  const [record, setRecord] = useState(false);
  const [stopping, setStopping] = useState(false);
  const router = useRouter();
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


  const simplifyText = async (proficiency:string) => {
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
        date:new Date(),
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
    Keyboard.dismiss()
  }
  const DismissKeyboard = ({ children }) => (
    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} accessible={false}>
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

  const playText = () => {
    Speech.speak(state.results[0] ? state.results[0] : text ? text : 'Please, write or say something to play the message',
      { language: 'en-US' },
    );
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
  


  return (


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
    <TextInput
      style={[
        styles.textInput,
        {
          maxHeight: height - (bottom * 13.5),
        },
        translate ? { paddingTop: 40 } : {},
      ]}
      key={textInputKey}
      multiline={true}
      placeholder="Type here..."
      value={text}
      onChangeText={setText}
    />
    {translate && (
      <>
        <View style={styles.bottomColumn}>
          
        <Link
        href={{
          pathname: "/pages/FullScreen",
          // /* 1. Navigate to the details route with query params */
          params: { originalText: mySimplify?.originalText, easyRead:mySimplify?.easyRead,
            easyLanguage:mySimplify?.easyLanguage,simpleLanguage:mySimplify?.simpleLanguage},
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
  <DismissKeyboard>
        <View style={styles.buttonToolbar}>

          {/* Row of Buttons */}
          <View style={styles.buttonsAIRow}>
            <View style={styles.iconAndTextContainer}>
              <Pressable style={styles.toolbar} onPress={() => {
                simplifyText('a1');
              }}>
                <Ionicons name="reorder-two-outline" size={45} color="#48cee1" />
              </Pressable>
              <Text style={styles.iconText}>{i18n?.translate('easyread')}</Text>
            </View>

            {/* Icon and Text Container 2 */}

            <View style={styles.iconAndTextContainer}>
              <Pressable style={styles.toolbar} onPress={() => {
                simplifyText('a2');
              }}>
                <Ionicons name="reorder-three-outline" size={45} color="#48cee1" />
              </Pressable>
              <Text style={styles.iconText}>{i18n?.translate('easylanguage')}</Text>
            </View>

            {/* Icon and Text Container 3 */}
            <View style={styles.iconAndTextContainer}>
              <Pressable style={styles.toolbar} onPress={() => {
                simplifyText('b1');
              }}>
                <Ionicons name="reorder-four-outline" size={45} color="#48cee1" />
              </Pressable>
              <Text style={styles.iconText}>{i18n?.translate('simplelanguage')}</Text>
            </View>
          </View>
        </View>
      </DismissKeyboard>
      <View style={styles.buttonsRow}>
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
      </View>


      {isSimplify && (
        <View style={styles.activityIndicatorStyle}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}

    </SafeAreaView>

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
    paddingTop: 10,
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
  textInput: {
    flex: 1,
    paddingTop: 10,
    paddingLeft: 10,
    fontSize: 18,
    fontFamily: 'InterSemi',
    minHeight: 100, // Starting height of the TextInput
    maxHeight: 300, // Max height to allow growth
    paddingBottom: 30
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
    backgroundColor: 'rgba(242, 243, 248, 0.9)', // Optional: Semi-transparent background for the button row
    padding: 0, // Padding around buttons for aesthetics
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
});