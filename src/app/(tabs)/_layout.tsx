import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import FavsContextProvider from '@context/FavsContextProvider';
import { KeyboardAvoidingView, Platform } from 'react-native';
export default function TabLayout() {
  return (
    <KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{flex: 1}}
>
    <FavsContextProvider>
    <Tabs screenOptions={{ tabBarActiveTintColor: '#48cee1',tabBarActiveBackgroundColor: '#f3f2fa',tabBarInactiveBackgroundColor: '#f3f2fa' }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
        }}
      />
      < Tabs.Screen
        name="star"
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="star" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="cog" color={color} />,
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: 'Subscription',
          tabBarIcon: ({ color }) =>< MaterialIcons name="subscriptions" size={28} color={color} />,
        }}
      />
    </Tabs>
    </FavsContextProvider>
    </KeyboardAvoidingView>
  );
}
