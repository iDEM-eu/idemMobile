// CameraComponent.js
import React, { useEffect } from 'react';
import { View, Pressable, Text, Image, ActivityIndicator, StyleSheet, StatusBar } from 'react-native';

import { useCameraOCR } from '@hooks/useCameraOCR';

// React Native Vision Camera
import { Camera } from 'react-native-vision-camera';

// Icons
import { Ionicons } from '@expo/vector-icons';

interface CameraComponentProps {
    onFinished: () => void;  // This assumes onFinished is a function that takes no arguments and returns nothing
    callbackCamera: (show: boolean) => void;  // Function to set the visibility of the camera
}

const CameraComponent: React.FC<CameraComponentProps> = ({ onFinished, callbackCamera }) => {
    console.log("CameraComponent rendering"); // Debugging: Check if this component is rendered

    const {
        cameraRef,
        backCamera,
        takePicture,
        openGallery,
        savePictureToGallery,
        openFileManager,
        imageSource,
        resetImage,
        showCamera,
        setShowCamera,
        hasPermission,
        isCameraAvailable,
        flashMode,
        setFlashMode,
    } = useCameraOCR();

    if (!hasPermission) {
        return <ActivityIndicator size="large" color="#0000ff" />;
    }

    if (!isCameraAvailable || !backCamera) {
        return <Text>Camera not available</Text>;
    }
    useEffect(() => {
      console.log("CameraComponent mounted. Current imageSource:", imageSource);
      console.log("CameraComponent mounted. Current showCamera:", showCamera);
        if(showCamera == false){
            callbackCamera(false);
        }
      }, [showCamera,imageSource]); // Depend on results and setText function
    
    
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
            style = {StyleSheet.absoluteFill}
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

          {/* File Manager button */}
          {/* <View style = {cameraStyles.fileManager}>
              <Ionicons 
                  name = {"folder-open-outline"}
                  onPress = {openFileManager}
                  size = {38} 
                  color = {"white"}
              />
          </View> */}

          {/* Back to main menu button */}
          <View style = {cameraStyles.backToMainMenu}>
              <Ionicons 
                  name = {"folder-open-outline"}
                  onPress = {openFileManager}
                  size = {38} 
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
            <Image 
              source = {{uri: `file://${imageSource}`}}
              style={cameraStyles.image}/>
          ) : null}

          <View style={photoOptionStyles.buttonOptionsContainer}>
            {/* Retake a photo */}
            <Pressable onPress={() => {resetImage(), setShowCamera(true);}} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="reload" size={20} color="white" />
              <Text style={photoOptionStyles.iconText}>Re-take</Text>
            </Pressable>

            {/* Use the taken photo */}
            <Pressable onPress = {() => {setShowCamera(false);}} style = {({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="bookmark" size={20} color="white" />
              <Text style = {photoOptionStyles.iconText}>Use this Picture</Text>
            </Pressable>

            {/* Save the taken photo to the gallery */}
            <Pressable onPress = {() => {savePictureToGallery(), resetImage(), setShowCamera(true);}} style = {({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="images" size={20} color="white" />
              <Text style = {photoOptionStyles.iconText}>Save to Gallery</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const cameraStyles = StyleSheet.create({
    container: {
        flex: 1, // Ensure the container takes up all available space
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'black', // Set a background color to see the component area
    },
  
    cameraButtonsContainer: 
    {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      position: 'absolute',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '15%',
      bottom: 0,
      paddingHorizontal: 20, 
      borderColor: 'white',
      borderTopWidth: 4,
    },
  
    gallery:
    {
      position: 'absolute',
      bottom: 23,
      left: 45,
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
  
    backToMainMenu:
    {
      position: 'absolute',
      bottom: 130,
      left: 150,
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
  
    flash: 
    {
      position: 'absolute',
      bottom: 25, 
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
      height: '15%',
      bottom: 0,
      paddingBottom: 5,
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
  });

export default CameraComponent;
