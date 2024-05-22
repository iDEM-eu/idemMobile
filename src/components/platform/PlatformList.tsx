import React from 'react';
import { FlatList, TouchableOpacity, Text, Image, View } from 'react-native';
import { Checkbox, RadioButton } from 'react-native-paper';
import { platformScreenStyles } from '@styles/SettingsStyles';
import flagCat from '@assets/flags/icon-flag-catalonia.png';
import flagMad from '@assets/flags/icon-flag-madrid.png';
import website from '@assets/flags/website.png';
import Platform from '@customTypes/platform';
import Colors from '@styles/Colors';
import { colorTheme } from '@/app/styles/ColorTheme';

interface PlatformListProps {
  platforms: Platform[];
  selectedPlatform: string;
  onSelectPlatform: (id: string) => void;
  onLongPress: (id: string) => void;
  onSelectForDelete: (id: string) => void;
  selectedForDelete: string[];
  isDeleteMode: boolean;
}

const PlatformList: React.FC<PlatformListProps> = ({
  platforms,
  selectedPlatform,
  onSelectPlatform,
  onLongPress,
  onSelectForDelete,
  selectedForDelete,
  isDeleteMode
}) => {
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
    <View style={styles.flatListContainer}>
      <TouchableOpacity
        style={styles.radioButton}
        onPress={() => isDeleteMode ? onSelectForDelete(item.id) : onSelectPlatform(item.id)}
        onLongPress={() => onLongPress(item.id)}
      >
        {isDeleteMode ? (
          <Checkbox
            status={selectedForDelete.includes(item.id) ? 'checked' : 'unchecked'}
            onPress={() => onSelectForDelete(item.id)}
            color={Colors.lightBlue}
            uncheckedColor={styles.radioUnchecked.color}
          />
        ) : (
          <RadioButton
            value={item.id}
            status={selectedPlatform === item.id ? 'checked' : 'unchecked'}
            onPress={() => onSelectPlatform(item.id)}
            color={styles.radioChecked.color}
            uncheckedColor={styles.radioUnchecked.color}
          />
        )}
        <Text style={styles.radioLabel}>{item.label}</Text>
        <Image source={getFlag(item.label)} style={styles.flag} />
      </TouchableOpacity>
    </View>
  );

  return (
    
        <FlatList
          data={platforms}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={[styles.emptyArrayText, styles.flatListContainer]}>No platforms available</Text>}
        />
  
  );
};

export default PlatformList;
