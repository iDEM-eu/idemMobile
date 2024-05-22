import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import PlatformList from '@components/platform/PlatformList';
import PlatformModal from '@components/platform/PlatformModal';
import Header from '@components/platform/Header';
import { platformScreenStyles } from '@styles/SettingsStyles';
import Platform from '@customTypes/platform';

const PlatformScreen = () => {
  const styles = platformScreenStyles();

  // Default platforms
  const defaultPlatforms: Platform[] = [
    { id: '1', label: 'Decide Madrid', url: 'https://decide.madrid.es' },
    { id: '2', label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona' }
  ];

  // State for platforms
  const [platforms, setPlatforms] = useState<Platform[]>(defaultPlatforms);

  // State for selected platform
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');

  // State for selected platforms in delete mode
  const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);

  // State for delete mode
  const [isDeleteMode, setIsDeleteMode] = useState(false);

  // Modal state
  const [isModalVisible, setModalVisible] = useState(false);

  // Load platforms from AsyncStorage
  useEffect(() => {
    const loadPlatforms = async () => {
      try {
        const storedPlatforms = await AsyncStorage.getItem('platforms');
        if (storedPlatforms) {
          setPlatforms(JSON.parse(storedPlatforms));
        } else {
          setPlatforms(defaultPlatforms); // If no stored platforms, use defaults
        }
      } catch (error) {
        console.error('Failed to load platforms from storage', error);
      }
    };

    loadPlatforms();
  }, []);

  // Save platforms to AsyncStorage
  const savePlatforms = async (newPlatforms: Platform[]) => {
    try {
      await AsyncStorage.setItem('platforms', JSON.stringify(newPlatforms));
    } catch (error) {
      console.error('Failed to save platforms to storage', error);
    }
  };

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const addPlatform = (values: { label: string; url: string }) => {
    const newPlatform: Platform = {
      id: (platforms.length + 1).toString(),
      label: values.label,
      url: values.url,
    };
    const updatedPlatforms = [...platforms, newPlatform];
    setPlatforms(updatedPlatforms);
    savePlatforms(updatedPlatforms);
    toggleModal();
  };

  const handleLongPress = (platformId: string) => {
    setIsDeleteMode(true);
    setSelectedForDelete([platformId]);
  };

  const handleSelectForDelete = (platformId: string) => {
    setSelectedForDelete(prev => {
      if (prev.includes(platformId)) {
        return prev.filter(id => id !== platformId);
      } else {
        return [...prev, platformId];
      }
    });
  };

  const deleteSelectedPlatforms = () => {
    const updatedPlatforms = platforms.filter(platform => !selectedForDelete.includes(platform.id));
    setPlatforms(updatedPlatforms);
    savePlatforms(updatedPlatforms);
    setIsDeleteMode(false);
    setSelectedForDelete([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header 
        onAdd={isDeleteMode ? deleteSelectedPlatforms : toggleModal} 
        isDeleteMode={isDeleteMode} 
      />
      
      <PlatformList 
        platforms={platforms} 
        selectedPlatform={selectedPlatform} 
        onSelectPlatform={setSelectedPlatform} 
        onLongPress={handleLongPress}
        onSelectForDelete={handleSelectForDelete}
        selectedForDelete={selectedForDelete}
        isDeleteMode={isDeleteMode}
      />
      <PlatformModal 
        isVisible={isModalVisible} 
        onClose={toggleModal} 
        onSubmit={addPlatform} 
        platforms={platforms} // Pasar la lista de plataformas al modal para la validación
      />
    </SafeAreaView>
  );
};

export default PlatformScreen;
