import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  Pressable,
  StatusBar,
  ImageBackground,
  Image,
  Alert,
  LogBox,
} from "react-native";
import { Link, router } from "expo-router";
import Spinner from "react-native-loading-spinner-overlay";
import { useSignIn } from "@clerk/clerk-expo";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Importar AsyncStorage
import { Ionicons } from "@expo/vector-icons";

LogBox.ignoreAllLogs(); // Ignorar problema de defaultProps

const Login = () => {
  const { signIn, setActive, isLoaded } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignInPress = async () => {
    if (!isLoaded) {
      return;
    }
    setLoading(true);
    try {
      const completeSignIn = await signIn.create({
        identifier: email,
        password,
      });

      // Esto indica que el usuario ha iniciado sesión
      await setActive({ session: completeSignIn.createdSessionId });

      // Guardar el ID de la sesión en AsyncStorage
      await AsyncStorage.setItem(
        "@session_id",
        completeSignIn.createdSessionId
      );

      alert("Sesion iniciada correctamente!");
      router.push("/successfulLogin");
    } catch (err: any) {
      alert(err.errors[0].message);
    } finally {
      setLoading(false);
    }
  };

  const backToMainMenu = async () => {
    router.push("/startUpScreen");
  };

  return (
    <ImageBackground
      source={require("@assets/images/lake.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay} />
      <TouchableOpacity style={styles.backToMenu} onPress={backToMainMenu}>
        <Ionicons
          name={"arrow-back-circle-outline"}
          size={40}
          color={"white"}
        />
      </TouchableOpacity>
      <StatusBar barStyle="light-content" />
      <Spinner visible={loading} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Image
            source={require("@assets/images/bannerlogo.png")}
            style={styles.logo}
          />
          <Text style={styles.headerText}>Sign into iDEM Mobile</Text>
          <Text style={styles.subHeaderText}>
            Welcome back! Please sign in to continue
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.labelText}>Email Address</Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.inputField}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#000"
          />

          <Text style={styles.labelText}>Password</Text>
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.inputField}
            placeholderTextColor="#000"
          />

          <TouchableOpacity onPress={onSignInPress} style={styles.signUpButton}>
            <Text style={styles.signUpButtonText}>Login</Text>
          </TouchableOpacity>
          <Link href="/register" asChild>
            <Pressable style={styles.link}>
              <Text style={styles.linkText}>
                Don’t have an account? Sign up
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    padding: 20,
  },
  header: {
    marginBottom: 40,
    alignItems: "center",
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 20,
  },
  subHeaderText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginTop: 8,
  },
  form: {
    width: "80%",
  },
  logo: {
    width: 150,
    height: 100,
    resizeMode: "contain",
  },
  labelText: {
    fontSize: 14,
    color: "#fff",
    marginBottom: 5,
  },
  inputField: {
    height: 50,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 25,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    marginBottom: 20,
    color: "#333",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  signUpButton: {
    backgroundColor: "#a9d9f1",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 20,
    width: "65%",
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  signUpButtonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    alignItems: "center",
  },
  linkText: {
    color: "#fff",
    fontSize: 16,
  },
  backToMenu: {
    top: 50,
    left: 20,
    alignSelf: "flex-start",
  },
});

export default Login;
