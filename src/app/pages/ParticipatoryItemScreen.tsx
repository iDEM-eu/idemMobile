import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Modal, TextInput, Button } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import useDecidimData from '@hooks/useDecidimData';
import { subsciptionStyles } from '@styles/SubscriptionStyles';
import uuid from 'react-native-uuid';

const ParticipatoryItemScreen = () => {
  const navigation = useNavigation<any>();
  const { id } = useLocalSearchParams();

  const { components, loading, error, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();
  const [modalVisible, setModalVisible] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [localComponents, setLocalComponents] = useState([]);

  console.log('ParticipatoryItemScreen ID:', id);

  useEffect(() => {
    if (id) {
      console.log('Fetching participatory process components for ID:', id);
      getParticipatoryProcessComponents(id);
    }
  }, [id]);

  useEffect(() => {
    if (components.length > 0) {
      console.log('Setting local components with fetched components:', components);
      setLocalComponents(components);
    }
  }, [components]);

  const removeHtmlTags = (text) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };

  const handlePressComments = (node) => {
    console.log('Navigating to comments for node:', node.id);
    navigation.navigate('pages/ParticipatoryCommentScreen', { proposal: JSON.stringify(node) });
  };

  const handlePublish = (node) => {
    console.log('Publishing comment for node:', node.id);
    setSelectedNode(node);
    setModalVisible(true);
  };

  const handleSubmitComment = async () => {
    if (newComment.trim()) {
      console.log('Submitting new comment:', newComment);
      const newCommentObject = {
        body: newComment,
        id: uuid.v4().toString(),
        createdAt: new Date().toISOString(),
      };

      const updatedComments = [...selectedNode.comments, newCommentObject];
      console.log('Updated comments:', JSON.stringify(updatedComments, null, 2));

      const updatedNode = {
        ...selectedNode,
        comments: updatedComments,
      };

      console.log('Updated node:', JSON.stringify(updatedNode, null, 2));

      // Update the local state immediately
      setLocalComponents(prevComponents =>
        prevComponents.map(component =>
          component.proposals.edges.some(edge => edge.node.id === selectedNode.id)
            ? {
                ...component,
                proposals: {
                  ...component.proposals,
                  edges: component.proposals.edges.map(edge =>
                    edge.node.id === selectedNode.id
                      ? { ...edge, node: updatedNode }
                      : edge
                  ),
                },
              }
            : component
        )
      );

      console.log('Updated local components:', JSON.stringify(localComponents, null, 2));

      // Update AsyncStorage with the new comment
      await updateComponentsInStorage(updatedNode, id);

      setNewComment('');
      setModalVisible(false);
    } else {
      console.log('New comment is empty, not submitting.');
    }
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
          <TouchableOpacity style={styles.publishButton} onPress={() => handlePublish(node)}>
            <Text style={styles.publishButtonText}>Publish</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#48cee1" />;
  }

  if (error) {
    return <Text>Error loading data</Text>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={localComponents[0]?.proposals?.edges || []}
        keyExtractor={(item) => item.node.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TextInput
              style={styles.textInput}
              placeholder="Enter your comment"
              value={newComment}
              onChangeText={setNewComment}
            />
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} />
              <Button title="Submit" onPress={handleSubmitComment} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = subsciptionStyles();

export default ParticipatoryItemScreen;
