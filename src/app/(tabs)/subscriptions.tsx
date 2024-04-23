// src/components/SubscriptionScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Button } from 'react-native';
import { useDecidimData } from '@hooks/useDecidimData'; // Adjust the path as needed


const PostsScreen = () => {
  const { getPosts } = useDecidimData();
  const [posts, setPosts] = useState([]);

  const fetchPosts = async () => {
    try {
      const fetchedPosts = await getPosts('7', 'es');
      if (fetchedPosts) {
        setPosts(fetchedPosts);
      } else {
        setPosts([]);
        console.log('No posts found or component is not a Blog');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };
 
  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <View>
      <Button title="Reload Posts" onPress={fetchPosts} />
      {posts && posts.map((post) => (
        <View key={post.node.id}>
          <Text>Title: {post.node.title.translation}</Text>
          <Text>Body: {post.node.body.translation}</Text>
        </View>
      ))}
    </View>
  );
};

export default PostsScreen;