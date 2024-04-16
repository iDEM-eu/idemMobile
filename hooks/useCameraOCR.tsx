// Expo
// import { Stack } from 'expo-router'; --> STACK SCREEN
// import Constants from 'expo-constants'; --> STACK SCREEN
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

// React
import React, { useEffect, useState, useRef } from 'react';

// React Native 
import { StatusBar, View, StyleSheet, Pressable, Text, Image, ActivityIndicator } from 'react-native';

// React Native Vision Camera
import { Camera, TakePhotoOptions, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

// React Native Vision Camera - Cropper
// import { crop } from 'vision-camera-cropper';

// Icons
import { Ionicons } from '@expo/vector-icons';

// ------------------------------------------------------------------------------------------------------------- //
const CameraScreen = () => 
{
  const camera = useRef<Camera | null>(null); 
  const backCamera = useCameraDevice('back');
  const frontCamera = useCameraDevice('front');

  const { hasPermission, requestPermission } = useCameraPermission(); // Permissions
  const [showCamera, setShowCamera] = useState(true); // Show camera 
  const [imageSource, setImageSource] = useState(''); // Image source
  const [flash, setFlash] = useState<TakePhotoOptions["flash"]>("off"); // Flash

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  // If the app doesn't have permission, return the box with the activity indicator
  if (!hasPermission) {return <ActivityIndicator/>;}

  // If the camera front or back camera isn't available
  if (frontCamera == null || backCamera == null) {return <Text>Camera not available.</Text>;}

  // Take a Picture
  const takePicture = async () => 
  {
    try 
    {
      if (camera.current) 
      {
        const photo = await camera.current.takePhoto({ flash });
        setImageSource(photo.path);
        setShowCamera(false);
        console.log(photo.path);
      } 
      
      else {console.log("Camera isn't available or has been disconnected.");}
    } 
    
      catch (error: any) 
      {
        if (error.code === 'CAMERA_IS_DISABLED_BY_ANDROID') {console.error("Camera isn't ready yet.");} 
        else {console.error('There was an error taking the picture:', error);}
      }
  };

  // const frameProcessor = useFrameProcessor(async (frame) => {
  //   'worklet';
  
  //   // Coordenadas en porcentaje para la región de recorte
  //   const cropRegion = {
  //     left: 10,
  //     top: 10,
  //     width: 80,
  //     height: 30
  //   }
  
  //   // Utiliza la función crop para recortar la región de interés del fotograma
  //   const result = crop(frame, { cropRegion: cropRegion, includeImageBase64: true, saveAsFile: false });
  //   console.log(result.base64);
  // }, []);  

  // Open the gallery of the device (ONLY PHOTOS)
  const openGallery = async () => 
  {
    try 
    {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
      if (!permissionResult.granted) 
      {
        alert('iDEM Mobile needs permission to access your gallery.');
        return;
      }
  
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, // Set to true if you want to allow users to edit the selected image
        aspect: [1, 1], // Optional aspect ratio for the selected image
        quality: 1,
      });
  
      if (!pickerResult.canceled) 
      {
        // Handle the selected image here
        console.log('Selected Photo:', pickerResult.assets[0].uri);
      }
    } 

    catch (error) {console.error('Error opening the gallery:', error);}
  };    

  // Save the picture to the gallery
  const savePictureToGallery = async () => 
  {
    if (imageSource) 
    {
      try 
      {
        await MediaLibrary.createAssetAsync(imageSource);
        alert("Picture saved successfully.");
      } 

      catch (e) {console.log("Error saving picture:", e);}
    }
  };  

  // Open file manager (Only PDF's)
  const openFileManager = async () => 
  {
    try 
    {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf", // Media Type
        multiple: false, // Only 1 file per scan
      });
  
      if (!result.canceled && result.assets && result.assets.length > 0) 
      {
        const uri = result.assets[0].uri;
        console.log('Selected Document:', uri);
      } 
      
      else {console.log("[OCR Camera] Document selection was cancelled or a document wasn't selected.");}
    } 
    
    catch (error) {console.error('Error picking a document:', error);}
  }
   
  // Camera View
  return (
    <View style={cameraStyles.container}>
      <StatusBar backgroundColor="black" barStyle="light-content" />
      {showCamera || !imageSource ? (
        <>
          {/* Don't show the header title screen */}
          {/* <Stack.Screen options = {{ headerShown: false }}/> */}

          {/* Camera props */}
          <Camera
            ref = {camera}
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
          <View style = {cameraStyles.fileManager}>
              <Ionicons 
                  name = {"folder-open-outline"}
                  onPress = {openFileManager}
                  size = {38} 
                  color = {"white"}
              />
          </View>

          {/* Flash button */}
          <View style = {[cameraStyles.flash, {backgroundColor: flash === 'off' ? "rgba(255, 255, 255, 0.5)" : "rgba(249, 201, 20, 0.5)"}]}>
              <Ionicons 
                  name = {flash === 'off' ? "flash-off-outline" : "flash"}
                  onPress = {() => setFlash((curValue) => curValue === 'off' ? 'on' : 'off')}
                  size = {30} 
                  color = {flash === 'off' ? "#f1f1f1" : "rgba(249, 201, 20, 1)"}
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
            <Pressable onPress={() => setShowCamera(true)} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="reload" size={20} color="white" />
              <Text style={photoOptionStyles.iconText}>Re-take</Text>
            </Pressable>

            {/* Use the taken photo */}
            <Pressable style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="bookmark" size={20} color="white" />
              <Text style={photoOptionStyles.iconText}>Use this Picture</Text>
            </Pressable>

            {/* Save the taken photo to the gallery */}
            <Pressable onPress={() => {savePictureToGallery(); setShowCamera(true);}} style={({ pressed }) => [photoOptionStyles.iconContainer, { opacity: pressed ? 0.3 : 1.0 }]}>
              <Ionicons name="images" size={20} color="white" />
              <Text style={photoOptionStyles.iconText}>Save to Gallery</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const cameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    // marginTop: Constants.statusBarHeight, --> This is to hide the stack screen 
    overflow: 'hidden'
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

  fileManager:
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

export default CameraScreen;