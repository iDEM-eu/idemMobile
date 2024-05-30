import React, { useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '@styles/SubscriptionStyles'; // Make sure you have styles

const ParticipatoryItemScreen = () => {
  const navigation = useNavigation<any>();
  const { id } = useLocalSearchParams(); // Correct way to extract id

  const { components, loading, error, getParticipatoryProcessComponents } = useDecidimData();
  console.log('ParticipatoryItemScreen ID:', id);

  useEffect(() => {
    if (id) {
      getParticipatoryProcessComponents(id);
    }
  }, [id]);
  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };
  const renderItem = ({ item }) => {
    const node = item.node;
  
    const title = removeHtmlTags(node?.title?.translations?.[0]?.text) || 'No title available';
    const description = removeHtmlTags(node?.body?.translations?.[0]?.text) || 'No description available';
    const commentCount = node?.comments?.length || 0;
  
    return (
      <View style={styles.itemContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemDescription}>{description}</Text>
  
        <View style={styles.divider} />
  
        <View style={styles.footerContainer}>
          <TouchableOpacity onPress={() => handlePressComments(node)}>
            <Text style={styles.commentButton}>Comments: {commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.publishButton} onPress={() => console.log('Publish pressed')}>
            <Text style={styles.publishButtonText}>Publish</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const handlePressComments = (node) => {
    navigation.navigate('pages/ParticipatoryCommentScreen', { proposal: JSON.stringify(node) });
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#48cee1" />;
  }

  if (error) {
    return <Text>Error loading data</Text>;
  }

  return (
    <FlatList
      data={components[0]?.proposals?.edges || []}
      keyExtractor={(item) => item.node.id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const styles = subsciptionStyles();

export default ParticipatoryItemScreen;
