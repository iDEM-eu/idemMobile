import React from 'react';
import { SafeAreaView } from 'react-native';
import { Stack } from 'expo-router';
import PlatformList from '@components/platform/PlatformList';
import PlatformModal from '@components/platform/PlatformModal';
import Header from '@components/platform/Header';
import { platformScreenStyles } from '@styles/SettingsStyles';
import { usePlatform } from '@hooks/usePlatform';
import { usePlatformContext } from '@context/PlatformContextProvider';

const PlatformScreen = () => {
  const styles = platformScreenStyles();
  const {
    platforms,
    selectedForDelete,
    isDeleteMode,
    isModalVisible,
    selectedPlatform,
    toggleModal,
    addPlatform,
    handleLongPress,
    handleSelectForDelete,
    deleteSelectedPlatforms,
    cancelDeleteMode,
    handleSelectPlatform
  } = usePlatform();

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header 
        onAdd={isDeleteMode ? deleteSelectedPlatforms : toggleModal}
        onCancel={cancelDeleteMode}
        isDeleteMode={isDeleteMode} 
      />
      
      <PlatformList 
        platforms={platforms} 
        onSelectPlatform={handleSelectPlatform} 
        onLongPress={handleLongPress}
        onSelectForDelete={handleSelectForDelete}
        selectedForDelete={selectedForDelete}
        isDeleteMode={isDeleteMode}
        selectedPlatform={selectedPlatform} // Pass selectedPlatform as a prop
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
