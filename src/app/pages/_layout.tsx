import React from 'react';
import { Stack } from 'expo-router';

const Layout = () => {
  return (
    <Stack>
      <Stack.Screen name="CameraScreen" options={{ headerShown: false }} />
      {/* Add other screens here */}
    </Stack>
  );
};