import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';

const languages = [
  { id: 'en', value: 'en', label: 'English' },
  { id: 'es', value: 'es', label: 'Español' },
  { id: 'ca', value: 'ca', label: 'Catalan' },
];

const MyScreen = () => {
  const [defaultLanguage, setDefaultLanguage] = useState('en');
  const [inputLanguage, setInputLanguage] = useState('en');
  const [outputLanguage, setOutputLanguage] = useState('es');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Language Settings</Text>

      {/* Default Language Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Default Language</Text>
        <Dropdown
          data={languages}
          value={defaultLanguage}
          onChange={item => setDefaultLanguage(item.value)} // Use item.value for the selected value
          style={styles.selector}
          placeholderStyle={styles.placeholder} // Optional for placeholder styling
          selectedTextStyle={styles.selectedText} // Optional for selected text styling
          labelField="label" // Specify the field name for the label
          valueField="value" // Specify the field name for the value
          // Other optional props like multiSelect, renderItem, etc.
        />
      </View>

      {/* Translation Language Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Translation Languages</Text>
        <View style={styles.languageRow}>
          <Text style={styles.label}>Input Language:</Text>
          <Dropdown
            data={languages}
            value={inputLanguage}
            onChange={item => setInputLanguage(item.value)}
            style={styles.selectorInput}
            placeholderStyle={styles.placeholder}
            selectedTextStyle={styles.selectedText}
            labelField="label"
            valueField="value"
          />
        </View>
        <View style={styles.languageRow}>
          <Text style={styles.label}>Output Language:</Text>
          <Dropdown
            data={languages}
            value={outputLanguage}
            onChange={item => setOutputLanguage(item.value)}
            style={styles.selectorOutput}
            placeholderStyle={styles.placeholder}
            selectedTextStyle={styles.selectedText}
            labelField="label"
            valueField="value"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: '5%', // Use percentages for padding
  },
  
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  section: {
    marginBottom: 20,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  selector: {
    height: 50,
    width: '100%', // Keep width at 100%
    borderRadius: 10,
    backgroundColor: 'lightgrey',
    padding: 10,
    marginBottom: 10
  },

  selectorInput: {
    height: 50,
    width: '66%', // Keep width at 100%
    borderRadius: 10,
    backgroundColor: 'lightblue',
    padding: 10,
  },

  selectorOutput: {
    height: 50,
    width: '62%', // Keep width at 100%
    borderRadius: 10,
    backgroundColor: 'lightgreen',
    padding: 10
  },

  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  label: {
    marginRight: 10,
  },

  placeholder: { // Optional styles for placeholder text
    color: 'gray',
  },

  selectedText: { // Optional styles for placeholder text
    color: 'black',
  },
});

export default MyScreen;