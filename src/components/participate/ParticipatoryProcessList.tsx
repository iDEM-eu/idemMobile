// ParticipatoryProcessList.js
import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useRouter } from 'expo-router'; // Adjust based on your setup
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '@styles/SubscriptionStyles';

const ParticipatoryProcessList = () => {
  const { processes, loading, error, getParticipatoryProcesses } = useDecidimData();
  const locale = 'es'; // Set the locale to 'es' for now
  const router = useRouter();
  
  useEffect(() => {
    getParticipatoryProcesses(locale);
  }, []);

  const calculateDaysToGo = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const differenceInTime = end.getTime() - now.getTime();
    return Math.ceil(differenceInTime / (1000 * 3600 * 24));
  };

  const sortedProcesses = processes
    .map(process => ({
      ...process,
      daysToGo: calculateDaysToGo(process.endDate),
    }))
    .sort((a, b) => a.daysToGo - b.daysToGo);

    const navigation = useNavigation<any>();
    const handlePressNav = (item) => {
        console.log(' !!!!!!!!!' + item.id)
        navigation.navigate('pages/ParticipatoryItemScreen', {
          id: item.id
  
        });
    };
  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={ () => {
        handlePressNav(item)
      }}>
      <View style={styles.itemContainer}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{item.translatedTitle}</Text>
          <Text style={styles.daysToGo}>{item.daysToGo} days to Participate</Text>
        </View>
        <Text style={styles.itemDescription}>
          {item.translatedShortDescription.replace(/<\/?[^>]+(>|$)/g, "")}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return <ActivityIndicator size="large" color="#48cee1" />;
  }

  if (error) {
    return <Text>Error loading data</Text>;
  }

  return (
    <FlatList
      data={sortedProcesses}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const styles = subsciptionStyles();

export default ParticipatoryProcessList;
