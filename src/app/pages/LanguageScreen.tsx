import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Text, ActivityIndicator } from 'react-native';
import LanguageItem from '@components/settings/languageItemComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';

const languages = [
  { id: 'en', value: 'en', label: 'English', flag: require('@assets/flags/en.png') },
  { id: 'es', value: 'es', label: 'Español', flag: require('@assets/flags/es.png') },
  { id: 'ca', value: 'ca', label: 'Català', flag: require('@assets/flags/ca.png') },
  { id: 'it', value: 'it', label: 'Italiano', flag: require('@assets/flags/it.png') },
  { id: 'de', value: 'de', label: 'Deutsch', flag: require('@assets/flags/de.png') },
];

const LanguageScreen = () => {
  const [selectedDefaultLanguage, setSelectedDefaultLanguage] = useState('');
  const [selectedInputLanguage, setSelectedInputLanguage] = useState('');
  const [selectedOutputLanguage, setSelectedOutputLanguage] = useState('');
  const [loadedLanguages, setLoadedLanguages] = useState(false);

  useEffect(() => 
  {
    const loadData = async () => 
    {
      try 
      {
        const defaultLanguage = await AsyncStorage.getItem('selectedDefaultLanguage') || '';
        const inputLanguage = await AsyncStorage.getItem('selectedInputLanguage') || ''; 
        const outputLanguage = await AsyncStorage.getItem('selectedOutputLanguage') || '';
        setSelectedDefaultLanguage(defaultLanguage);
        setSelectedInputLanguage(inputLanguage);
        setSelectedOutputLanguage(outputLanguage);
        setLoadedLanguages(true);
      } 
      
      catch (error) {console.error('Error loading data:', error);}
    };
    loadData();
  }, []);

  const saveData = async () => 
  {
    try 
    {
      await AsyncStorage.setItem('selectedDefaultLanguage', selectedDefaultLanguage);
      await AsyncStorage.setItem('selectedInputLanguage', selectedInputLanguage);
      await AsyncStorage.setItem('selectedOutputLanguage', selectedOutputLanguage);
    } 
    
    catch (error) {console.error('Error saving data:', error);}
  };

  useEffect(() => {
    saveData();
  }, [selectedDefaultLanguage, selectedInputLanguage, selectedOutputLanguage]);

  const [loadedFonts] = useFonts({
    'Archivo-Regular': require('@assets/fonts/Archivo-Regular.ttf')
  });

  if (!loadedFonts || !loadedLanguages) {
    return <ActivityIndicator/>;
  }
  
  return (
    <View style={styles.container}>
      <Stack.Screen
      options={{
        title: 'Language Settings',
        headerStyle: { backgroundColor: '#d8e0e5'}, // #fff4e5 -> Blanched Almond
        headerTitleAlign: 'center',
        // headerShown: false
      }}/>

      <Text style={styles.titleDefaultAppLanguage}>Default Language</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} isSelected={selectedDefaultLanguage === item.id} onSelect={() => setSelectedDefaultLanguage(item.id)} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListDefaultAppLanguage}
      />

      <Text style={styles.titleChangeLanguages}>Input Language ⬅️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} isSelected={selectedInputLanguage === item.id} onSelect={() => setSelectedInputLanguage(item.id)} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListChangeLanguages}
        horizontal={true}
      />

      <Text style={styles.titleChangeLanguages}>Output Language ➡️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} isSelected={selectedOutputLanguage === item.id} onSelect={() => setSelectedOutputLanguage(item.id)} />}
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