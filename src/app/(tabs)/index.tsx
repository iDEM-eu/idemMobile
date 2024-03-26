import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState,useContext } from 'react';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { ImageBackground, StyleSheet, View, Text, TextInput, Pressable, TouchableOpacity, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { Recording } from 'expo-av/build/Audio';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import bannerImage from '@assets/bannerlogo.png';
import { I18nContext } from '@app/_layout';

function LogoTitle() {
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  return (
    <Image
      style={{ width: 140, height:45 }}
      source={{ uri: bannerImageUri }}
    />
  );
}
export default function HomeScreen() {
  const i18n = useContext(I18nContext);
  const [text, setText] = useState('');
  const [showRecord, setShowRecord] = useState(false);
  const [recording, setRecording] = useState<Recording>();
  const [audioMetering, setAudioMetering] = useState<number[]>([]);
  const metering = useSharedValue(-100);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  const { height } = useWindowDimensions();
  async function startRecording() {
    try {
      setAudioMetering([]);

      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        undefined,
        100
      );
      setRecording(recording);

      recording.setOnRecordingStatusUpdate((status) => {
        if (status.metering) {
          metering.value = status.metering;
          setAudioMetering((curVal) => [...curVal, status.metering || -100]);
        }
      });
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  }

  async function stopRecording() {
    if (!recording) {
      return;
    }

    console.log('Stopping recording..');
    setRecording(undefined);
    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });
    const uri = recording.getURI();
    console.log('Recording stopped and stored at', uri);
    metering.value = -100;
    if (uri) {
      /*setMemos((existingMemos) => [
        { uri, metering: audioMetering },
        ...existingMemos,
      ]);*/
    }
  }


  const animatedRedCircle = useAnimatedStyle(() => ({
    width: withTiming(recording ? '60%' : '100%'),
    borderRadius: withTiming(recording ? 5 : 35),
  }));

  const animatedRecordWave = useAnimatedStyle(() => {
    const size = withTiming(
      interpolate(metering.value, [-160, -60, 0], [0, 0, -30]),
      { duration: 100 }
    );
    return {
      top: size,
      bottom: size,
      left: size,
      right: size,
      backgroundColor: `rgba(24, 198, 89, ${interpolate(
        metering.value,
        [-160, -60, -10],
        [0.7, 0.3, 0.7]
      )})`,
    };
  });
  return (
    <View style={[styles.page]}>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: '#8bd3ca'
       },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          // https://reactnavigation.org/docs/headers#replacing-the-title-with-a-custom-component
          headerTitle: props => <LogoTitle {...props} />,
        }}
      />
      <StatusBar style="dark" />
   

        <View style={styles.header}>
          <Text
            style={styles.title}
          > {i18n?.translate('aitextsimplify')}
          </Text>
        </View>
        <View style={styles.containerInput}>
          <TextInput
            style={styles.textInput}
            multiline={true}
            placeholder="Type here..."
            value={text}
            onChangeText={setText}
          />
          {text.length > 0 ? (

            <View style={styles.rightColumnBottom}>
              <Pressable onPress={() => setText('')}>

                <Ionicons name="close-circle-outline" size={48} color="#03c194" />
              </Pressable>
            </View>
          ) : (
            <View style={[styles.rightColumn]}>
    
              <Pressable onPress={() => setShowRecord(true)}>
                <Ionicons name="mic-circle-outline" size={48} color="#03c194" />
              </Pressable>

   
                        <Pressable onPress={() => setShowRecord(true)}>
                          <Ionicons name="camera-outline" size={48} color="#03c194" />
                        </Pressable>

                      </View>
          )}
        </View>
<View style={styles.buttonsRow}>
  {/* Icon and Text Container 1 */}
  <View style={styles.iconAndTextContainer}>
    <Pressable onPress={() => setShowRecord(true)} style={styles.toolbar}>
      <Ionicons name="reorder-two-outline" size={32} color="#03c194" />
    </Pressable>
    <Text style={styles.iconText}>{i18n?.translate('easyread')}</Text>
  </View>

  {/* Icon and Text Container 2 */}
  <View style={styles.iconAndTextContainer}>
    <Pressable onPress={() => setShowRecord(true)} style={styles.toolbar}>
      <Ionicons name="reorder-three-outline" size={32} color="#03c194" />
    </Pressable>
    <Text style={styles.iconText}>Easy Language</Text>
  </View>

  {/* Icon and Text Container 3 */}
  <View style={styles.iconAndTextContainer}>
    <Pressable onPress={() => setShowRecord(true)} style={styles.toolbar}>
      <Ionicons name="reorder-four-outline" size={32} color="#03c194" />
    </Pressable>
    <Text style={styles.iconText}>Simple Language</Text>
  </View>
</View>

<View style={styles.containerOutput}>
<TextInput
            style={styles.textInput}
            multiline={true}
          />
  </View>
        {showRecord && (
          <View style={styles.footer}>
            <View>
              <Animated.View style={[styles.recordWave, animatedRecordWave]} />
              <Pressable
                style={styles.recordButton}
                onPress={recording ? stopRecording : startRecording}
              >
                <Animated.View style={[styles.redCircle, animatedRedCircle]} />
              </Pressable>
            </View>
          </View>
        )}
    </View>
  );
}

// Styles remain largely the same, with `iconButton` potentially added or adjusted for alignment


const styles = StyleSheet.create({
  page: {
    // alignItems: 'center',
    // justifyContent: 'center',
    flex: 1,
    backgroundColor: '#8bd3ca',
  },
  image: {
    flex: 1.0,
    opacity: 0.5,

  },
  containerInput: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderWidth: 3,
    borderColor: 'dimgray',
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,

  },
  containerOutput: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 3,
    borderColor: 'dimgray',
    borderRadius: 10,
    marginTop:20,
    marginLeft: 10,
    marginRight: 10,

  },
  textInput: {
    flex: 1,
    paddingTop: 10,
    paddingLeft: 10,
    fontSize: 18,
    fontFamily: 'InterBlack',
    minHeight: 150, // Starting height of the TextInput
    maxHeight: 300, // Max height to allow growth
  },
  clearButton: {
    alignSelf: 'center',

  },
  centeredIcon: {
    alignSelf: 'center',
    paddingRight: 10,


  },
  footer: {
    marginTop: 'auto',
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    width: 70,
    height: 70,
    borderRadius: 35,

    borderWidth: 3,
    borderColor: 'gray',
    padding: 3,

    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  recordWave: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    left: -20,
    right: -20,
    borderRadius: 1000,
  },
  redCircle: {
    backgroundColor: '#03c194',
    aspectRatio: 1,
  },
  overlay: {
    top: '10%',
  },
  title: {
    color: '#000',
    fontSize: 30,
    backgroundColor:'#8bd3ca',
    fontFamily: 'InterSemi',
    letterSpacing: 3.0,
    paddingTop: 10
  },
  header: {
    backgroundColor: 'transparent',
    marginTop: 5,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',

  },
  buttonsRow: {
    marginTop: 20,
    marginLeft: 10,
    marginRight: 10,
    padding: 10,
    flexDirection: 'row',
    backgroundColor: 'white',
    borderColor:'#03c194',
    borderWidth:2,
    opacity: 0.90,
    borderRadius: 20,
    justifyContent: 'space-between',
    gap:10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.44,
    shadowRadius: 10.32,
    
    elevation: 10,
  },
  toolbar: {
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#03c194",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
   alignItems: 'center', // Center align items horizontally in the container
    flexDirection: 'column', // Stack items vertically
    shadowOpacity: 0.29,
    shadowRadius: 4.65,

    elevation: 7,
  },
  iconAndTextContainer: {
    alignItems: 'center', // Center align items horizontally in the container
    flexDirection: 'column', // Stack items vertically
    flex: 1, // This ensures equal spacing

  },
  

  iconText: {
    color: 'black', // Text color
    marginTop: 4, // Space between icon and text
    fontSize:13,
    fontFamily: 'InterBold',
     
    // Any additional text styling (font size, etc.)
  },
  rightColumn: {
    backgroundColor:'#fff',
    flexDirection: 'column',
    borderRadius:20,
    marginVertical:10


  },
  rightColumnBottom:{
    backgroundColor:'#fff',
    flexDirection: 'column',
    marginTop:'auto'
  }

});