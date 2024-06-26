import React, { useEffect } from "react";
import { SafeAreaView, Text, View, Alert } from "react-native";
import { Stack } from "expo-router";
import PlatformList from "@components/platform/PlatformList";
import PlatformModal from "@components/platform/PlatformModal";
import Header from "@components/platform/Header";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { usePlatformContext } from "@context/PlatformContextProvider";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";

const PlatformScreen = () => {
  useEffect(() => {
   // Alert.alert("Platform Screen Loaded");
  }, []);

  const styles = platformScreenStyles();
  const themeColors = colorTheme();
  const {
    platforms,
    selectedForDelete,
    isDeleteMode,
    isModalVisible,
    toggleModal,
    addPlatform,
    handleLongPress,
    handleSelectForDelete,
    deleteSelectedPlatforms,
    cancelDeleteMode,
    handleSelectPlatform,
    selectedPlatform,
    handleWebViewToggle,
  } = usePlatformContext();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header
        onAdd={isDeleteMode ? deleteSelectedPlatforms : toggleModal}
        onCancel={cancelDeleteMode}
        isDeleteMode={isDeleteMode}
        selectedPlatform={selectedPlatform}
        handleWebViewToggle={handleWebViewToggle}
      />

      {selectedPlatform?.webview ? (
        <>
          <PlatformList
            platforms={platforms}
            onSelectPlatform={handleSelectPlatform}
            onLongPress={handleLongPress}
            onSelectForDelete={handleSelectForDelete}
            selectedForDelete={selectedForDelete}
            isDeleteMode={isDeleteMode}
            selectedPlatform={selectedPlatform}
          />
          <PlatformModal
            isVisible={isModalVisible}
            onClose={toggleModal}
            onSubmit={addPlatform}
            platforms={platforms}
          />
        </>
      ) : (
        <View style={styles.noWebViewContainer}>
          <Text style={styles.noWebViewText}>Using the Decidim Interface</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default PlatformScreen;
