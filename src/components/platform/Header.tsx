import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { platformScreenStyles } from '@styles/SettingsStyles';
import { colorTheme } from '@styles/ColorTheme';

interface HeaderProps {
  onAdd: () => void;
  onCancel: () => void;
  isDeleteMode: boolean;
}

const Header: React.FC<HeaderProps> = ({ onAdd, onCancel, isDeleteMode }) => {
  const navigation = useNavigation();
  const styles = platformScreenStyles();

  return (
    <View>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Feather name="chevron-left" size={36} color={colorTheme().border} />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
      {isDeleteMode ? (
        <TouchableOpacity style={[styles.addIcon, styles.icons]} onPress={onCancel}>
          <Ionicons 
            name='close'
            color={styles.icons.color} 
            size={30} 
          />
        </TouchableOpacity>
      ) : (
        <Text style={styles.headerText}>Choose a platform</Text>
      )}

        <TouchableOpacity style={[styles.addIcon, styles.icons]} onPress={onAdd}>
          <Ionicons 
            name={isDeleteMode ? 'trash-outline' : 'add-outline'} 
            color={styles.icons.color} 
            size={30} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
