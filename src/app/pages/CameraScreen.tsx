import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import bannerImage from '@assets/idemlogotrans.png';
import { Stack } from 'expo-router';
import CameraComponent from '@/components/camera/CameraComponent';  // Adjust the import path accordingly
import { useCamera } from '@context/OCRContextProvider';
import { cameraScreenStyles } from '@styles/CameraStyles';

const CameraScreen = () => {
  const styles = cameraScreenStyles();
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const { showCamera } = useCamera();
  
  useEffect(() => {
    if(showCamera == false){
        navigation.goBack();
    }

}, [showCamera]); // Dependency array, ensures effect runs when imageSource changes

  return (
    
    <View style={styles.outerContainer}>
    <SafeAreaView style={styles.container}>
    <Stack.Screen options={{ headerShown: false }} />
      <CameraComponent />
    </SafeAreaView>
  </View>

  );
};
  

export default CameraScreen;
