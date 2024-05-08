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
              onPress={() => setFlashMode((curValue: string) => curValue === 'off' ? 'on' : 'off')}
              size={30}
              color={flashMode === 'off' ? "#f1f1f1" : "rgba(249, 201, 20, 1)"}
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
                  <Ionicons name="reload" size={20} color="white" />
                  <Text style={photoOptionStyles.iconText}>Re-take</Text>
                </Pressable>
                  
                <Pressable onPress={() => { usePhoto(); } } style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                  <Ionicons name="bookmark" size={20} color="white" />
                  <Text style={photoOptionStyles.iconText}>Use this Picture</Text>
                </Pressable>
                  
                <Pressable onPress={() => { savePictureToGallery(), setEnableCamera(true), resetPhotoPath(); } } style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
                  <Ionicons name="images" size={20} color="white" />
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

const cameraStyles = StyleSheet.create({
    container: {
      flex:1,
      justifyContent: 'center', // This centers the camera view in the container vertically
      alignItems: 'center',
      backgroundColor: 'black',
    },
  
    cameraButtonsContainer: {
      backgroundColor: 'rgba(0, 0, 0, 1)',  // Red for visibility, adjust as needed
      position: 'absolute',
      bottom: 0,  // Positioned at the bottom
      width: '100%',  // Full width of the screen
      height: 100,  // Adjust based on your design preference
      flexDirection: 'row',  // Align children in a row
      justifyContent: 'space-between',  // Distribute children evenly
      alignItems: 'center',  // Center items vertically
      paddingHorizontal: 50,  // Padding on the sides
      borderColor: 'white',
      borderTopWidth: 3,
    }, 
    gallery:
    {
      position: 'absolute',
      bottom: -86,
      left: 45,
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
    },
    camButton: {
      height: 70, 
      width: 70, 
      borderRadius: 35, 
      backgroundColor: 'black',
      borderWidth: 3,
      borderColor: 'white',
    },
    
    // Make sure gallery and flash icons do not have positioning styles that conflict with the container
    galleryIcon: {
      padding: 10,
      borderRadius: 50,
    },
    
    flashIcon: {
      padding: 10,
      borderRadius: 50,
    },
    
    backToMainMenu:
    {
      position: 'absolute',
      top: 35,
      left: 10,
      paddingTop: 10, 
      borderRadius: 50, 
      backgroundColor:'transparent',
      zIndex: 1
    },
  
    flash: 
    {
      position: 'absolute',
      bottom: -86, 
      right: 50, 
      padding: 10, 
      borderRadius: 50, 
      zIndex: 1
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
      borderTopWidth: 3,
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