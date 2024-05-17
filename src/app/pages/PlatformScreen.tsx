import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { platformScreenStyles } from '@styles/SettingsStyles';
import { colorTheme } from '@styles/ColorTheme';
import { RadioButton } from 'react-native-paper';
import Colors from '@styles/Colors';
import flagCat from '@assets/flags/icon-flag-catalonia.png';
import flagMad from '@assets/flags/icon-flag-madrid.png';

const PlatformScreen = () => {
  // Variables
  const navigation = useNavigation();

  // Styles
  const styles = platformScreenStyles();

  const [checked, setChecked] = useState('first');
  const [endPoint, setEndPoint] = useState('Madrid');

  return (
    <SafeAreaView style={styles.container} >
      <Stack.Screen options={{ headerShown: false }} />
      <View>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FeatherIcon name="chevron-left" size={36} color={colorTheme().border} />
        </TouchableOpacity>

        <Text style={styles.headerText}> Choose a platform</Text>

        <View style={styles.radioGroup}>
            <TouchableOpacity style={styles.radioButton} onPress={() => setChecked('first')}>
                <RadioButton
                    value = "first"
                    status = { checked === 'first' ? 'checked' : 'unchecked' }
                    onPress = {() => setChecked('first')}
                    color = {Colors.lightBlue}
                    uncheckedColor = {Colors.lightGrey}
                />
                <Text style = {styles.radioLabel}>Decide Madrid</Text>
                <Image source={flagMad}  style={styles.flag} />
            </TouchableOpacity>

            <TouchableOpacity style = {styles.radioButton} onPress={() => setChecked('second')}>
                <RadioButton
                    value="second"
                    status={ checked === 'second' ? 'checked' : 'unchecked' }
                    onPress={() => setChecked('second')}
                    color= {Colors.lightBlue}
                    uncheckedColor={Colors.lightGrey}
                />
                <Text style={styles.radioLabel}>Decidim Barcelona</Text>
                <Image source={flagCat} style={styles.flag} />
            </TouchableOpacity>
        </View>

      </View>

    </SafeAreaView>
  );
};

export default PlatformScreen;
