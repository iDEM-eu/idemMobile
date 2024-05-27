import React from 'react';
import { View, Text, Image} from 'react-native';
import { Languages } from '@customTypes/languages';
import { languageItemStyles } from '@styles/SettingsStyles';

interface Props {
  language: Languages;
}
const LanguageItem: React.FC<Props> = ({ language }) => {
  const styles = languageItemStyles();
  return (
    <View style={styles.container}>
      <View style={styles.background}>
        <Image source={language.flag} style={styles.flag} />
        <Text style={styles.label}>{language.label}</Text>
      </View>
    </View>
  );
};



export default LanguageItem;
