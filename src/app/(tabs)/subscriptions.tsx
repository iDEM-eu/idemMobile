import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, View, Text} from 'react-native';


export default function SubscriptionScreen() {
    return (

        <View style={styles.container}>
           <Text>Subscriptions</Text>
             <StatusBar style="auto" />
        </View>
      );

}
const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
  
    },
    content:{
      gap:10,
      padding:10,
    },
    column:{
      gap:10,
    },
  
  });