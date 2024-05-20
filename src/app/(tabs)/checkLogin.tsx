import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CheckLogin = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const sessionId = await AsyncStorage.getItem("@session_id");
      if (sessionId) {
        // Redirigir a la pantalla de inicio si hay una sesión activa
        router.push("/successfulLogin");
      } else {
        // Redirigir a la pantalla de inicio de sesión si no hay una sesión activa
        router.push("/startUpScreen");
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return null; // La pantalla no muestra nada mientras carga
};

export default CheckLogin;