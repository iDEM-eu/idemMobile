import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Alert,
} from "react-native";
import { useClerk } from "@clerk/clerk-react";
import { router } from "expo-router";

const StartUpScreen = () => {
  const { signOut, session } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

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
      Alert.alert("Sesión cerrada", "La sesión ha sido cerrada correctamente.");
      setIsSigningOut(false);
    } catch (error) {
      setIsSigningOut(false);
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("@assets/images/lake.jpg")}
        style={styles.backgroundImage}
      >
        <View style={styles.overlay} />
        <View style={styles.content}>
          <Image
            source={require("@assets/images/bannerlogo.png")}
            style={styles.logo}
          />
          <TouchableOpacity
            style={styles.signUpButton}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.signUpButtonText}>Register</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleSignOut}
            disabled={isSigningOut}
          >
            <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    width: "60%",
    paddingHorizontal: 20,
  },
  logo: {
    width: 200,
    height: 200,
    resizeMode: "contain",
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 40,
  },
  signUpButton: {
    width: "100%",
    height: 50,
    backgroundColor: "transparent",
    borderColor: "#fff",
    borderWidth: 2,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  signUpButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  loginButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  loginButtonText: {
    color: "#012f6a",
    fontSize: 18,
    fontWeight: "bold",
  },
  logoutButton: {
    width: "100%",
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

export default StartUpScreen;
