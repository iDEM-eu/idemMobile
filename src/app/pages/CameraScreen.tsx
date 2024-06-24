import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import FeatherIcon from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import bannerImage from "@assets/images/idemlogotrans.png";
import { Stack } from "expo-router";
import CameraComponent from "@/components/camera/CameraComponent"; // Adjust the import path accordingly
import { useCamera } from "@context/OCRContextProvider";

const CameraScreen = () => {
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const { showCamera } = useCamera();
  useEffect(() => {
    if (showCamera == false) {
      navigation.goBack();
    }
  }, [showCamera]); // Dependency array, ensures effect runs when imageSource changes

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <CameraComponent allowNavigation={true}/>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "black", // Set the background color for areas outside SafeAreaView
  },
  container: {
    flex: 1,
    backgroundColor: "black",
  },
});

export default CameraScreen;
