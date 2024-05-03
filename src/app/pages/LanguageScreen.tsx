import React from 'react';
import LanguageItem from '../../components/settings/languageItemComponent';
import { View, FlatList, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';

const languages = [
  { id: 'en', value: 'en', label: 'English', flag: require('@assets/flags/en.png') },
  { id: 'es', value: 'es', label: 'Español', flag: require('@assets/flags/es.png') },
  { id: 'ca', value: 'ca', label: 'Català', flag: require('@assets/flags/ca.png') },
  { id: 'it', value: 'it', label: 'Italian', flag: require('@assets/flags/it.png') },
  { id: 'de', value: 'de', label: 'Deutsch', flag: require('@assets/flags/de.png') },
];

const LanguageScreen = () => {

    const [loaded] = useFonts({
      'Archivo-Regular': require('@assets/fonts/Archivo-Regular.ttf')
    });
  
    if (!loaded) {return <ActivityIndicator/>;}
  
  return (
    <View style={styles.container}>
      <Stack.Screen
      options={{
        title: 'Language Settings',
        headerStyle: { backgroundColor: '#d8e0e5'}, // #fff4e5 -> Blanched Almond
        headerTitleAlign: 'center'
      }}/>

      <Text style={styles.titleDefaultAppLanguage}>Default Language</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListDefaultAppLanguage}
      />

      <Text style={styles.titleChangeLanguages}>Input Language ⬅️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListChangeLanguages}
        horizontal={true}
      />

      <Text style={styles.titleChangeLanguages}>Output Language ➡️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListChangeLanguages}
        horizontal={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: 
  {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#d8e0e5',
  },

  titleDefaultAppLanguage: 
  {
    fontSize: 18,
    fontFamily: 'Archivo-Regular',
    marginBottom: 10,
    marginTop: 10,
  },

  titleChangeLanguages: 
  {
    fontSize: 18,
    fontFamily: 'Archivo-Regular',
    marginTop: 10,
    marginBottom: 10,
  },

  flatListDefaultAppLanguage: 
  {
    flexDirection: 'row',
    flexWrap: 'wrap', 
    justifyContent: 'center', 
    fontFamily: 'Archivo-Regular',
  },

  flatListChangeLanguages: 
  {
    flexDirection: 'row',
    flexWrap: 'wrap', 
    justifyContent: 'center', 
    fontFamily: 'Archivo-Regular',
    gap: 5
  },

});

export default LanguageScreen;