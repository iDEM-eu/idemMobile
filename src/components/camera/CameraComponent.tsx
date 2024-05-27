// React 
import React, { useEffect, useState } from 'react';

// React Native
import { View, Pressable, Text, Image, ActivityIndicator, StyleSheet, StatusBar, Dimensions } from 'react-native';

import { useNavigation } from '@react-navigation/native';

// React Native Vision Camera
import { Camera } from 'react-native-vision-camera';

// Icons
import { Ionicons } from '@expo/vector-icons';

import { useCamera } from '@context/OCRContextProvider';
import Colors from '@styles/Colors';
import { photoOpStyles, cameraCompStyles } from '@styles/CameraStyles';

interface CameraComponentProps 
{
}

const CameraComponent: React.FC<CameraComponentProps> = ({  }) => 
{
  console.log("CameraComponent rendering"); // Debugging: Check if this component is rendered
  const navigation = useNavigation();
  const { width, height } = Dimensions.get('window');
  const cameraHeight = (width * 16) / 9; // for a 16:9 aspect ratio
  const [aspect, setAspectRatio] = useState(16/9);
  const handleCameraError = (e: any) => { console.log('Error ->', e); };
  const {
      cameraRef,
      backCamera,
      showCamera,
      setEnableCamera,
      photoSource,
      imageSource,
      takePicture,
      resetImageSource,
      resetPhotoPath,
      openGallery,
      savePictureToGallery,
      usePhoto,
      hasPermission,
      hasMediaLibraryPermission,
      isCameraAvailable,
      flashMode,
      setFlashMode
  } = useCamera(); // Access state and functions from context

  if (!hasPermission) {
      return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (!isCameraAvailable || !backCamera) {
      return <Text>Camera not available</Text>;
  }
  
  useEffect(() => {
    console.log("Camera " + photoSource + "show " + showCamera);
  }, [showCamera,photoSource]); // Dependency array, ensures effect runs when imageSource changes

  const cameraStyles = cameraCompStyles();
  const photoOptionStyles = photoOpStyles();

  // Camera View
  return (
    <View style={cameraStyles.container}>
  
      <StatusBar backgroundColor="black" barStyle="light-content" />
      {showCamera && (!photoSource || photoSource.length === 0) ? (
        <>
          {/* Don't show the header title screen */}
          {/* <Stack.Screen options = {{ headerShown: false }}/> */}

          {/* Camera props */}
          <Camera
            ref = {cameraRef}
            style={{ width:'100%',height:'100%',aspectRatio:9/16,top:0,  position: 'absolute' }}
            device = {backCamera}
            isActive = {showCamera}
            photo = {true}
            onError={handleCameraError}
          />
          
          <View style={cameraStyles.cameraButtonsContainer}>
            {/* Gallery button to the left */}
            <Ionicons
              name="images-outline"
              onPress={openGallery}
              size={38}
              color="white"
              style={cameraStyles.galleryIcon}
            />

            {/* Central camera button */}
            <Pressable
              style={cameraStyles.camButton}
              onPress={takePicture}
            />

            {/* Flash button to the right */}
            <Ionicons
              name={flashMode === 'off' ? "flash-off-outline" : "flash"}
              onPress={() => setFlashMode((curValue:string) => curValue === 'off' ? 'on' : 'off')}
              size={30}
              color={flashMode === 'off' ? Colors.white : Colors.flashYellow}
              style={cameraStyles.flashIcon}
            />
          </View>
              {/* Back to main menu button */}
              <View style = {cameraStyles.backToMainMenu}>
              <Ionicons 
                  name = {"arrow-back-circle-outline"}
                  onPress = {() => {setEnableCamera(false);navigation.goBack();}}
                  size = {40} 
                  color = {"white"}
              />
          </View>
        </>
      ) : (
        <>
          {/* If the image source isn't empty, shows the image from the file location */}
          <View style = {cameraStyles.backToMainMenu}>
              <Ionicons 
                  name = {"arrow-back-circle-outline"}
                  onPress = {() => {setEnableCamera(false);navigation.goBack();}}
                  size = {40} 
                  color = {"white"}
              />
          </View>
          {photoSource !== '' ? 
          (
            <>
              <Image 
                source = {{uri: photoSource}}
                style={cameraStyles.image}
              />
              <View style={photoOptionStyles.buttonOptionsContainer}>
                <Pressable onPress={() => { resetPhotoPath(), setEnableCamera(true); } } style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                  <Ionicons name="reload" size={20} color={Colors.white} />
                  <Text style={photoOptionStyles.iconText}>Re-take</Text>
                </Pressable>
                  
                <Pressable onPress={() => { usePhoto(); } } style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                  <Ionicons name="bookmark" size={20} color={Colors.white} />
                  <Text style={photoOptionStyles.iconText}>Use this Picture</Text>
                </Pressable>
                  
                <Pressable onPress={() => { savePictureToGallery(), setEnableCamera(true), resetPhotoPath(); } } style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                  <Ionicons name="images" size={20} color={Colors.white} />
                  <Text style={photoOptionStyles.iconText}>Save to Gallery</Text>
                </Pressable>
              </View>
            </>
          ) : null}
        </>
      )}
    </View>
  );
}

export default CameraComponent;