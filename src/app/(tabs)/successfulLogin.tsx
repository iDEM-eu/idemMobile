import {
  StyleSheet,
  Text,
  View,
  Image,
  Alert,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { useClerk } from "@clerk/clerk-expo";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SuccessfulLogin = () => {
  const { signOut, session } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Bloquear el botón de atrás
        return true;
      };

      BackHandler.addEventListener("hardwareBackPress", onBackPress);

      return () => {
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
      };
    }, [])
  );

  const handleSignOut = async () => {
    if (!session) {
      Alert.alert(
        "Sesión no activa",
        "No hay ninguna sesión activa para cerrar."
      );
      return;
    }

    try {
      setIsSigningOut(true);
      await signOut();

      // Eliminar el ID de la sesión de AsyncStorage
      await AsyncStorage.removeItem("@session_id");

      Alert.alert("Sesión cerrada", "La sesión ha sido cerrada correctamente.");
      setIsSigningOut(false);
      router.push("/login");
    } catch (error) {
      setIsSigningOut(false);
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Buen Inicio de sesion fiera</Text>
      </View>
      <Image
        source={require("@assets/images/emoji.png")}
        style={styles.image}
      />

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleSignOut}
        disabled={isSigningOut}
      >
        <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SuccessfulLogin;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: "#333",
  },
  image: {
    width: "80%",
    height: 200,
    resizeMode: "cover",
  },
  logoutButton: {
    width: "65%",
    height: 50,
    backgroundColor: "#ff6666",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
