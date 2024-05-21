import React, { useState } from 'react';
import { SafeAreaView } from 'react-native';
import { Stack } from 'expo-router';
import PlatformList from '@components/platform/PlatformList';
import PlatformModal from '@components/platform/PlatformModal';
import Header from '@components/platform/Header';
import { platformScreenStyles } from '@styles/SettingsStyles';
import Platform from '@customTypes/platform';

const PlatformScreen = () => {
  const styles = platformScreenStyles();

  // State for platforms
  const [platforms, setPlatforms] = useState<Platform[]>([
    { id: '1', label: 'Decide Madrid', url: 'https://decide.madrid.es' },
    { id: '2', label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona' }
  ]);

  // State for selected platform
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');

  // Modal state
  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const addPlatform = (values: { label: string; url: string }) => {
    const newPlatform: Platform = {
      id: (platforms.length + 1).toString(),
      label: values.label,
      url: values.url,
    };
    setPlatforms([...platforms, newPlatform]);
    toggleModal();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header onAdd={toggleModal} />
      <PlatformList platforms={platforms} selectedPlatform={selectedPlatform} onSelectPlatform={setSelectedPlatform} />
      <PlatformModal isVisible={isModalVisible} onClose={toggleModal} onSubmit={addPlatform} />
    </SafeAreaView>
  );
};

export default PlatformScreen;
