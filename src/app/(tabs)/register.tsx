import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  Pressable,
  StatusBar,
  ImageBackground,
} from "react-native";
import { Link, router } from "expo-router";
import Spinner from "react-native-loading-spinner-overlay";
import { useSignUp, useClerk } from "@clerk/clerk-expo"; // Import useClerk
import CountryPicker from "react-native-country-picker-modal";
import { Country, CountryCode } from "react-native-country-picker-modal";
import { Ionicons } from "@expo/vector-icons";

const Register = () => {
  const { isLoaded, signUp } = useSignUp();
  const { signOut } = useClerk(); // Use useClerk to access signOut
  const [email, setEmail] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState<CountryCode>("US");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState<Country | null>(null);
  const [isCountryPickerVisible, setIsCountryPickerVisible] = useState(false);

  const onSelect = (selectedCountry: Country) => {
    setPhoneCountryCode(selectedCountry.cca2);
    setCountry(selectedCountry);
    setIsCountryPickerVisible(false);
  };

  const toggleCountryPicker = () => {
    setIsCountryPickerVisible(!isCountryPickerVisible);
  };

  const onSignUpPress = async () => {
    if (!isLoaded) {
      return;
    }
    setLoading(true);

    try {
      const user = await signUp.create({
        emailAddress: email,
        password,
      });

      if (phoneNumber && country?.callingCode[0]) {
        await signUp.update({
          phoneNumber: `+${country.callingCode[0]}${phoneNumber}`,
        });
      }

      await signUp.prepareEmailAddressVerification();
      setPendingVerification(true);
    } catch (err: any) {
      alert(err.errors[0].message);
    } finally {
      setLoading(false);
    }
  };

  const onPressVerify = async () => {
    if (!isLoaded) {
      return;
    }
    setLoading(true);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      // No activar la sesión automáticamente
      // await setActive({ session: completeSignUp.createdSessionId });

      alert("Account created successfully!");
      await signOut(); // Cierra la sesión actual si se crea automáticamente
      setTimeout(() => {
        router.push("/login"); // Redirigir al login
      }, 1500);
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
    <View style={styles.container}>
      <ImageBackground
        source={require("@assets/images/lake.jpg")}
        style={styles.backgroundImage}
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
        <View style={styles.header}>
          <Text style={styles.headerText}>Create an Account</Text>
          <Text style={styles.subHeaderText}>
            Create your account to get started
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.labelText}>Email Address</Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.inputField}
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

          <Text style={styles.labelText}>Phone Number (Optional)</Text>
          <View style={styles.phoneContainer}>
            <View style={styles.inputFieldPrefix}>
              <CountryPicker
                countryCode={phoneCountryCode}
                withFilter
                withFlag
                withAlphaFilter={true}
                withCallingCode
                withCallingCodeButton
                withEmoji
                onSelect={onSelect}
              />
            </View>
            <View style={styles.phoneInputContainer}>
              <TextInput
                placeholder="Phone number"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                style={styles.inputFieldPhone}
                placeholderTextColor="#000"
              />
            </View>
          </View>

          {!pendingVerification ? (
            <TouchableOpacity
              onPress={onSignUpPress}
              style={styles.signUpButton}
            >
              <Text style={styles.signUpButtonText}>Sign Up</Text>
            </TouchableOpacity>
          ) : (
            <>
              <View style={styles.header}>
                <Text style={styles.headerText}>Verify</Text>
                <Text style={styles.subHeaderText}>
                  Enter the code sent to your email
                </Text>
              </View>
              <TextInput
                value={code}
                placeholder="Code..."
                style={styles.inputField}
                onChangeText={setCode}
                placeholderTextColor="#000"
              />
              <TouchableOpacity
                onPress={onPressVerify}
                style={styles.signUpButton}
              >
                <Text style={styles.signUpButtonText}>Verify</Text>
              </TouchableOpacity>
            </>
          )}

          <Link href="/login" asChild>
            <Pressable style={styles.link}>
              <Text style={styles.linkText}>
                Already have an account? Login
              </Text>
            </Pressable>
          </Link>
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
  labelText: {
    fontSize: 14,
    color: "#fff",
    marginBottom: 5,
  },
  phoneContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  phoneInputContainer: {
    flex: 1,
    justifyContent: "center",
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
    elevation: 2, // Solo necesario para Android
  },

  inputFieldPrefix: {
    height: 50,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 25,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    justifyContent: "center",
    marginRight: 10,
  },
  inputFieldPhone: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 25,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    color: "#333",
  },
  signUpButton: {
    backgroundColor: "#a9d9f1",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 20,
    width: "65%",
    alignSelf: "center",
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
    top: -60,
    left: 20,
    alignSelf: "flex-start",
  },
});

export default Register;
