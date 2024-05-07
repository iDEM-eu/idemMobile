import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';

const LanguageItem = ({ language, isSelected, onSelect } : {language: any, isSelected: any, onSelect: any}) => {
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.container,
        isSelected && styles.selectedContainer,
        pressed && { backgroundColor: 'lightgrey' }, 
      ]}
    >
      <View style={styles.background}>
        <Image source={language.flag} style={styles.flag} />
        <Text style={styles.label}>{language.label}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 95,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    marginHorizontal: 3,
    backgroundColor: 'white',
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'black',
    shadowColor: 'black',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  selectedContainer: {
    backgroundColor: 'blanchedalmond',
  },

  background: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },

  flag: {
    width: 40,
    height: 40,
    marginBottom: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'black',
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
  },
});

export default LanguageItem;