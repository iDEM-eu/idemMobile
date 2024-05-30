import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { participatoryCommentStyles } from '@styles/ParticipatoryCommentStyles';

const ParticipatoryCommentScreen = () => {
  const { proposal: proposalJson } = useLocalSearchParams();
  const proposal = JSON.parse(proposalJson);
  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };
  const renderComment = ({ item }) => (
    <View style={styles.commentContainer}>
      <Text style={styles.commentBody}>{item.body}</Text>
      <Text style={styles.commentDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{removeHtmlTags(proposal.title.translations[0].text)}</Text>
      <Text style={styles.description}>{removeHtmlTags(proposal.body.translations[0].text)}</Text>

      <View style={styles.divider} />

      <FlatList
        data={proposal.comments}
        keyExtractor={(item) => item.id}
        renderItem={renderComment}
        contentContainerStyle={styles.listContainer}
      />

      <View style={styles.footerContainer}>
        <TouchableOpacity style={styles.publishButton} onPress={() => console.log('Publish pressed')}>
          <Text style={styles.publishButtonText}>Publish</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = participatoryCommentStyles();

export default ParticipatoryCommentScreen;
