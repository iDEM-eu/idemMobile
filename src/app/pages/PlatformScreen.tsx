import React, { useContext, useEffect } from "react";
import { SafeAreaView } from "react-native";
import { Stack } from "expo-router";
import PlatformList from "@components/platform/PlatformList";
import PlatformModal from "@components/platform/PlatformModal";
import Header from "@components/platform/Header";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { usePlatformContext } from "@context/PlatformContextProvider";
import { colorTheme } from "@styles/ColorTheme";
import { LanguageContext } from "@context/LanguageContextProvider";
import { I18nContext } from "@app/_layout";

const PlatformScreen = () => {
  useEffect(() => {
    // screen loaded
  }, []);

  const styles = platformScreenStyles();
  const themeColors = colorTheme();
  useContext(LanguageContext); // not currently used, but kept for future i18n
  useContext(I18nContext);     // not currently used, but kept for future i18n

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
  } = usePlatformContext();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <Header
        onAdd={isDeleteMode ? deleteSelectedPlatforms : toggleModal}
        onCancel={cancelDeleteMode}
        isDeleteMode={isDeleteMode}
        selectedPlatform={selectedPlatform}
      />
<PlatformList
  platforms={platforms}
  onSelectPlatform={handleSelectPlatform}
  onLongPress={handleLongPress}
  onSelectForDelete={handleSelectForDelete}
  selectedForDelete={selectedForDelete}
  isDeleteMode={isDeleteMode}
  selectedPlatform={selectedPlatform}
  onAdd={toggleModal}            // ⬅️ NEW: wire footer button to open modal
/>


    <PlatformModal
  isVisible={isModalVisible}
  onClose={toggleModal}
  onSubmit={addPlatform}
  platforms={platforms}
/>
    </SafeAreaView>
  );
};

export default PlatformScreen;
