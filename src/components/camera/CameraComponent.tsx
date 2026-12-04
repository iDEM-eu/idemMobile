import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Pressable,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Camera } from "react-native-vision-camera";
import { Ionicons } from "@expo/vector-icons";
import { useCamera } from "@context/OCRContextProvider";
import { I18nContext } from "@app/_layout";
import { useSafeAreaInsets } from "react-native-safe-area-context";
interface CameraComponentProps {
  allowNavigation: boolean;
}
const CameraComponent: React.FC<CameraComponentProps> = ({ allowNavigation}) => {
  const navigation = useNavigation();
  const { i18n } = useContext(I18nContext) || {} as I18nType;
  const { width, height } = Dimensions.get("window");
  const cameraHeight = (width * 16) / 9; // for a 16:9 aspect ratio
  const [cameraActive, setCameraActive] = useState(false);
  const { bottom } = useSafeAreaInsets();
  const handleCameraError = (e: any) => {
    console.log("Error ->", e);
  };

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
    setFlashMode,
  } = useCamera(); // Access state and functions from context

  if (!hasPermission) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (!isCameraAvailable || !backCamera) {
    return <Text>Camera not available</Text>;
  }

  useEffect(() => {
    console.log("Camera " + photoSource + "show " + showCamera);
  }, [showCamera, photoSource]);

  // Camera View
  return (
    <View style={cameraStyles.container}>
      <StatusBar backgroundColor="black" barStyle="light-content" />
      {showCamera && (!photoSource || photoSource.length === 0) ? (
        <>
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={backCamera}
            isActive={showCamera}
            photo={true}
            orientation="portrait"
            onError={handleCameraError}
            onInitialized={() => setCameraActive(true)}
          />
          <View
            style={[
              cameraStyles.cameraButtonsContainer,
              { paddingBottom: Math.max(bottom, 12), height: 100 + Math.max(bottom, 12) },
            ]}
          >
            <Ionicons
              name="images-outline"
              onPress={openGallery}
              size={38}
              color="white"
              style={cameraStyles.galleryIcon}
            />
            <Pressable style={cameraStyles.camButton} onPress={takePicture} />
            <Ionicons
              name={flashMode === "off" ? "flash-off-outline" : "flash"}
              onPress={() =>
                setFlashMode((curValue: string) =>
                  curValue === "off" ? "on" : "off"
                )
              }
              size={30}
              color={flashMode === "off" ? "#f1f1f1" : "rgba(249, 201, 20, 1)"}
              style={cameraStyles.flashIcon}
            />
          </View>
          <View style={cameraStyles.backToMainMenu}>
            <Ionicons
              name="arrow-back-circle-outline"
              onPress={() => {
                setEnableCamera(false);
                if(allowNavigation)
                navigation.goBack();
              }}
              size={40}
              color="white"
            />
          </View>
        </>
      ) : (
        <>
          <View style={cameraStyles.backToMainMenu}>
            <Ionicons
              name="arrow-back-circle-outline"
              onPress={() => {
                setEnableCamera(false);
                if(allowNavigation)
                navigation.goBack();
              }}
              size={40}
              color="white"
            />
          </View>
          {photoSource !== "" && (
            <>
              <Image source={{ uri: photoSource }} style={cameraStyles.image} />
              <View
                style={[
                  photoOptionStyles.buttonOptionsContainer,
                  {
                    paddingBottom: Math.max(bottom, 12),
                    minHeight: 150 + Math.max(bottom, 12),
                  },
                ]}
              >
                <Pressable
                  onPress={() => {
                    resetPhotoPath();
                    setEnableCamera(true);
                  }}
                  style={({ pressed }) => [
                    photoOptionStyles.iconContainer,
                    { opacity: pressed ? 0.3 : 1.0 },
                  ]}
                >
                  <Ionicons name="reload" size={20} color="white" />
                  <Text style={photoOptionStyles.iconText}>{i18n("camera_retake")}</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    usePhoto();
                  }}
                  style={({ pressed }) => [
                    photoOptionStyles.iconContainer,
                    { opacity: pressed ? 0.3 : 1.0 },
                  ]}
                >
                  <Ionicons name="bookmark" size={20} color="white" />
                  <Text style={photoOptionStyles.iconText}>
                    {i18n("camera_use_picture")}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    savePictureToGallery();
                    setEnableCamera(true);
                    resetPhotoPath();
                  }}
                  style={({ pressed }) => [
                    photoOptionStyles.iconContainer,
                    { opacity: pressed ? 0.3 : 1.0 },
                  ]}
                >
                  <Ionicons name="images" size={20} color="white" />
                  <Text style={photoOptionStyles.iconText}>
                    {i18n("camera_save_gallery")}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </>
      )}
    </View>
  );
};

const cameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
  },
  cameraButtonsContainer: {
    backgroundColor: "rgba(0, 0, 0, 1)",
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 100,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 50,
    borderColor: "white",
    borderTopWidth: 3,
  },
  camButton: {
    height: 70,
    width: 70,
    borderRadius: 35,
    backgroundColor: "black",
    borderWidth: 3,
    borderColor: "white",
  },
  galleryIcon: {
    padding: 10,
    borderRadius: 50,
  },
  flashIcon: {
    padding: 10,
    borderRadius: 50,
  },
  backToMainMenu: {
    position: "absolute",
    top: 35,
    left: 10,
    paddingTop: 10,
    borderRadius: 50,
    backgroundColor: "transparent",
    zIndex: 1,
  },
  image: {
    width: "100%",
    height: "100%",
    aspectRatio: 9 / 16,
  },
});

const photoOptionStyles = StyleSheet.create({
  buttonOptionsContainer: {
    backgroundColor: "rgba(0, 0, 0, 1)",
    position: "absolute",
    width: "100%",
    bottom: 0,
    paddingBottom: 10,
    paddingTop: 2,
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    borderColor: "white",
    borderTopWidth: 3,
  },
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: "2%",
  },
  iconText: {
    color: "white",
    marginLeft: "4%",
  },
});

export default CameraComponent;
