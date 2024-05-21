import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { platformScreenStyles } from '@styles/SettingsStyles';
import { colorTheme } from '@styles/ColorTheme';

interface HeaderProps {
  onAdd: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAdd }) => {
  const navigation = useNavigation();
  const styles = platformScreenStyles();

  return (
    <View>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Feather name="chevron-left" size={36} color={colorTheme().border} />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        <Text style={styles.headerText}> Choose a platform</Text>
        <TouchableOpacity style={[styles.addIcon, styles.icons]} onPress={onAdd}>
          <Ionicons name='add-outline' color={styles.icons.color} size={30} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
