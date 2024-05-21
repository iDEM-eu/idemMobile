import React from 'react';
import { FlatList, TouchableOpacity, Text, Image } from 'react-native';
import { RadioButton } from 'react-native-paper';
import { platformScreenStyles } from '@styles/SettingsStyles';
import flagCat from '@assets/flags/icon-flag-catalonia.png';
import flagMad from '@assets/flags/icon-flag-madrid.png';
import website from '@assets/flags/website.png';
import Platform  from '@customTypes/platform';

interface PlatformListProps {
  platforms: Platform[];
  selectedPlatform: string;
  onSelectPlatform: (id: string) => void;
}

const PlatformList: React.FC<PlatformListProps> = ({ platforms, selectedPlatform, onSelectPlatform }) => {
  const styles = platformScreenStyles();

  const getFlag = (label: string) => {
    switch (label) {
      case 'Decide Madrid':
        return flagMad;
      case 'Decidim Barcelona':
        return flagCat;
      default:
        return website;
    }
  };

  const renderItem = ({ item }: { item: Platform }) => (
    <TouchableOpacity style={styles.radioButton} onPress={() => onSelectPlatform(item.id)}>
      <RadioButton
        value={item.id}
        status={selectedPlatform === item.id ? 'checked' : 'unchecked'}
        onPress={() => onSelectPlatform(item.id)}
      />
      <Text style={styles.radioLabel}>{item.label}</Text>
      <Image source={getFlag(item.label)} style={styles.flag} />
    </TouchableOpacity>
  );

  return (
    <FlatList
      data={platforms}
      renderItem={renderItem}
      keyExtractor={item => item.id}
    />
  );
};

export default PlatformList;
