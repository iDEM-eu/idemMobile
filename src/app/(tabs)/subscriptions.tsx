import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useDecidimData } from '@hooks/useDecidimData'; // Adjust the path as needed
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import {useThemeContext} from '@context/ThemeContextProvider'

const SubscriptionScreen: React.FC = () => {
  const theme = useThemeContext();
  const { loading, error, data } = useDecidimData();

  if (loading) return <ActivityIndicator size="large" />;
  if (error) return <Text>Error fetching data: {error.message}</Text>;

  const languageStats: Record<string, number> = {};

  const titles = data?.participatoryProcesses.flatMap((process: any) =>
    process.title.translations.map((t: any) => {
      languageStats[t.locale] = (languageStats[t.locale] || 0) + 1;
      return t;
    })
  ) || [];

  const totalCount = titles.length;
  const languages = Object.keys(languageStats).map(key => ({
    locale: key,
    count: languageStats[key],
    percentage: ((languageStats[key] / totalCount) * 100).toFixed(2)
  }));

  // Filter titles by language
  const titlesCA = data?.participatoryProcesses.map((process: any) =>
    process.title.translations.find((t: any) => t.locale === 'ca')?.text || 'No Catalan title'
  );

  const titlesES = data?.participatoryProcesses.map((process: any) =>
    process.title.translations.find((t: any) => t.locale === 'es')?.text || 'No Spanish title'
  );

  return (
    <View style={styles.container}>
            <Stack.Screen
      options={{
        // https://reactnavigation.org/docs/headers#setting-the-header-title
        title: 'Participate',
        // https://reactnavigation.org/docs/headers#adjusting-header-styles
        headerStyle: { backgroundColor: '#d8e0e5' },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        // https://reactnavigation.org/docs/headers#replacing-the-title-with-a-custom-component
      }}
    />
      <Text style={styles.mainHeader}>Participatory Processes: {totalCount}</Text>
      <View style={styles.columnsContainer}>
        <View style={styles.column}>
          <Text style={styles.header}>Catalan Titles ({languages.find(l => l.locale === 'ca')?.percentage || 0}%)</Text>
          <ScrollView style={styles.scrollView}>
            {titlesCA.map((title: string, index: number) => (
              <Text key={`ca-${index}`} style={styles.item}>{title}</Text>
            ))}
          </ScrollView>
        </View>
        <View style={styles.column}>
          <Text style={styles.header}>Spanish Titles ({languages.find(l => l.locale === 'es')?.percentage || 0}%)</Text>
          <ScrollView style={styles.scrollView}>
            {titlesES.map((title: string, index: number) => (
              <Text key={`es-${index}`} style={styles.item}>{title}</Text>
            ))}
          </ScrollView>
        </View>
      </View>
      <StatusBar style={theme === 'light'?  "dark" : "light"} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d8e0e5',
    padding: 10,
  },
  mainHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color:'navy',
    padding: 10,
  },
  columnsContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  column: {
    flex: 1,
    padding: 5,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color:'navy',
  },
  item: {
    fontSize: 16,
    marginTop: 5,
  },
  scrollView: {
    height: '80%',
  },
  stats: {
    fontSize: 14,
    marginTop: 5,
    fontWeight: '500',
  },
});

export default SubscriptionScreen;
