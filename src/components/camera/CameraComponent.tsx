// React 
import React, { useEffect } from 'react';

// React Native
import { View, Pressable, Text, Image, ActivityIndicator, StyleSheet, StatusBar, Dimensions } from 'react-native';

// Camera Hook
import { useCameraOCR } from '@hooks/useCameraOCR';

// React Native Vision Camera
import { Camera } from 'react-native-vision-camera';

// Icons
import { Ionicons } from '@expo/vector-icons';

// OCR
import TextRecognition from '@react-native-ml-kit/text-recognition';

interface CameraComponentProps 
{
    onFinished: () => void;  // This assumes onFinished is a function that takes no arguments and returns nothing
    callbackCamera: (show: boolean) => void;  // Function to set the visibility of the camera
    setText: (text: string) => void;  // Function to set the text from the parent component
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onFinished, callbackCamera, setText }) => 
{
  console.log("CameraComponent rendering"); // Debugging: Check if this component is rendered
  const { width, height } = Dimensions.get('window');
  const cameraHeight = (width * 16) / 9; // for a 16:9 aspect ratio
  const {
      cameraRef,
      backCamera,
      takePicture,
      openGallery,
      savePictureToGallery,
      imageSource,
      imageSourceFromCamera,
      setImageSourceFromCamera,
      resetImage,
      showCamera,
      setShowCamera,
      hasPermission,
      hasMediaLibraryPermission,
      isCameraAvailable,
      flashMode,
      setFlashMode,
      setRecognisedText
  } = useCameraOCR();

  if (!hasPermission) {
      return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (!isCameraAvailable || !backCamera) {
      return <Text>Camera not available</Text>;
  }

  useEffect(() => {
    (async () => {
        try{
        console.log("CameraComponent mounted. Current imageSource:", imageSource);
        if(imageSource.length > 0){
          const resultFromUri = await TextRecognition.recognize(`file://${imageSource}`);
          console.log(resultFromUri.text);
          setRecognisedText(resultFromUri.text);
          setText(resultFromUri.text);
          
        }
        //console.log("CameraComponent mounted. Current showCamera:", showCamera);
          if(showCamera == false){
              callbackCamera(false);
          }
    
        }
        catch(e){
            console.error(e);
        }
    
    })();
  },[showCamera,imageSource]);
    
  // Camera View
  return (
    <View style={cameraStyles.container}>
      <StatusBar backgroundColor="black" barStyle="light-content" />
      {showCamera && !imageSource ? (
        <>
          {/* Don't show the header title screen */}
          {/* <Stack.Screen options = {{ headerShown: false }}/> */}

          {/* Camera props */}
          <Camera
            ref = {cameraRef}
            style={{ width: width, height: cameraHeight, alignSelf: 'center' }}
            device = {backCamera}
            isActive = {showCamera}
            photo = {true}
            // frameProcessor={frameProcessor} 
          />

          {/* Take picture */}
          <View style = {cameraStyles.cameraButtonsContainer}>
            <Pressable style={({ pressed }) => [cameraStyles.camButton, { opacity: pressed ? 0.3 : 1.0 }]} onPress = {takePicture}/>
          </View>

          {/* Gallery button */}
          <View style = {cameraStyles.gallery}>
              <Ionicons 
                  name = {"images-outline"}
                  onPress = {openGallery}
                  size = {38} 
                  color = {"white"}
              />
          </View>

          {/* Back to main menu button */}
          <View style = {cameraStyles.backToMainMenu}>
              <Ionicons 
                  name = {"arrow-back-circle-outline"}
                  onPress = {() => {setShowCamera(false);}}
                  size = {40} 
                  color = {"white"}
              />
          </View>

          {/* Flash button */}
          <View style = {[cameraStyles.flash, {backgroundColor: flashMode === 'off' ? "rgba(255, 255, 255, 0.5)" : "rgba(249, 201, 20, 0.5)"}]}>
              <Ionicons 
                  name = {flashMode === 'off' ? "flash-off-outline" : "flash"}
                  onPress = {() => setFlashMode((curValue) => curValue === 'off' ? 'on' : 'off')}
                  size = {30} 
                  color = {flashMode === 'off' ? "#f1f1f1" : "rgba(249, 201, 20, 1)"}
              />
          </View>
        </>
      ) : (
        <>
          {/* If the image source isn't empty, shows the image from the file location */}
          {imageSource !== '' ? 
          (
            <>
              <Image 
                source={{ uri: `file://${imageSource}` }}
                style={cameraStyles.image}
              />
              <View style={photoOptionStyles.buttonOptionsContainer}>
                {/* Change views depending on the source image */}
                {imageSourceFromCamera === false ? 
                (
                  <>
                    <Pressable onPress={() => { resetImage(); setShowCamera(true); }} style={({ pressed }) => [photoOptionStyles.galleryIconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                      <Ionicons name="camera-reverse-outline" size={25} color="white" />
                      <Text style={photoOptionStyles.iconText}>Switch to Camera</Text>
                    </Pressable>

                    <Pressable onPress={() => { setShowCamera(false); }} style={({ pressed }) => [photoOptionStyles.galleryIconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                      <Ionicons name="bookmark" size={20} color="white" />
                      <Text style={photoOptionStyles.iconText}>Use this picture</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Pressable onPress={() => { resetImage(); setShowCamera(true); }} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                      <Ionicons name="reload" size={20} color="white" />
                      <Text style={photoOptionStyles.iconText}>Re-take</Text>
                    </Pressable>
                      
                    <Pressable onPress={() => { setShowCamera(false); }} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                      <Ionicons name="bookmark" size={20} color="white" />
                      <Text style={photoOptionStyles.iconText}>Use this picture</Text>
                    </Pressable>
                      
                    <Pressable onPress={() => { savePictureToGallery(); resetImage(); setShowCamera(true); }} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                      <Ionicons name="images" size={20} color="white" />
                      <Text style={photoOptionStyles.iconText}>Save to Gallery</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </>
          ) : null}
        </>
      )}
    </View>
  );
}

const cameraStyles = StyleSheet.create({
    container: {
      justifyContent: 'center', // This centers the camera view in the container vertically
      alignItems: 'center',
      backgroundColor: 'black',
    },
  
    cameraButtonsContainer: 
    {
      backgroundColor: 'rgba(0, 0, 0, 1)',
      position: 'absolute',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '17%',
      bottom: -30,
      paddingHorizontal: 20, 
      borderColor: 'white',
      borderTopWidth: 3,
    },
  
    gallery:
    {
      position: 'absolute',
      bottom: -2,
      left: 45,
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
  
    backToMainMenu:
    {
      position: 'absolute',
      top: 5,
      left: 10,
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
  
    flash: 
    {
      position: 'absolute',
      bottom: 0, 
      right: 50, 
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
  
    camButton: 
    {
      height: 70, 
      width: 70, 
      borderRadius: 35, 
      backgroundColor: 'black',
      alignSelf: 'center',
      borderWidth: 3,
      borderColor: 'white',
    },
  
    image: 
    {
      width: '100%',
      height: '100%',
      aspectRatio: 9 / 16,
    },
  });
  
  
  const photoOptionStyles = StyleSheet.create({
    buttonOptionsContainer: 
    {
      backgroundColor: 'rgba(0, 0, 0, 1)',
      position: 'absolute',
      width: '100%',
      height: '17%',
      bottom: 0,
      paddingBottom: 10,
      paddingTop: 2,
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderColor: 'white',
      borderTopWidth: 4,
    },
  
    iconContainer: 
    {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: '2%', 
    },
  
    iconText: 
    {
      color: 'white',
      marginLeft: '4%',
    },

    galleryIconContainer:
    {
      flexDirection: 'row',
      alignItems: 'center', 
      marginTop: '4%', 
      marginBottom: '3%', 
    }
  });

export default CameraComponent;