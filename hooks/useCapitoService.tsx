import React, { useCallback, useState } from "react";
import { Alert } from "react-native";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "capito_v3-token";
const TOKEN_EXPIRE = "capito_v3-expires";
export const API_URL = "https://api.capito.ai/";

interface ICapitoState {
  isAuthenticated: boolean;
}

export const useCapitoService = () => {
  const [capitostate, setState] = useState<ICapitoState>({
    isAuthenticated: false,
  });

  const trimMessage = (message: string) => {
    return message.length > 5300 ? message.substring(0, 5300) : message;
  };

  const saveTokenData = async (tokenData: any) => {
    try {
      const { access_token, expires_in } = tokenData;
      console.log("🔐 SaveToken access:", access_token);
      console.log("🕒 SaveToken expires:", expires_in);

      const expirationTimestamp = new Date().getTime() + expires_in * 1000;

      axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
      await SecureStore.setItemAsync(TOKEN_KEY, access_token);
      await SecureStore.setItemAsync(TOKEN_EXPIRE, expirationTimestamp.toString());
    } catch (error) {
      console.error("❌ Error saving token data:", error);
      Alert.alert("Authentication Error", "Failed to save authentication token.");
    }
  };

  const isTokenExpired = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!accessToken) return true;

      const expirationTimestampString = await SecureStore.getItemAsync(TOKEN_EXPIRE);
      if (!expirationTimestampString) return true;

      const expirationTimestamp = parseInt(expirationTimestampString, 10);
      const currentTime = new Date().getTime();

      return currentTime >= expirationTimestamp;
    } catch (error) {
      console.error("❌ Error checking token expiration:", error);
      return true; // Assume expired if any error occurs
    }
  };

  const getToken = useCallback(async () => {
    try {
      const expired = await isTokenExpired();
      if (expired) {
        console.log("🔑 Token expired, please re-authenticate.");
        return null;
      } else {
        const accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
        setState({ isAuthenticated: true });
        return accessToken;
      }
    } catch (error) {
      console.error("❌ Error getting token:", error);
      return null;
    }
  }, []);

  const capitoLogin = async () => {
    try {
      const url = "https://auth.capito.eu/oauth/token";
      const data = new URLSearchParams({
        grant_type: "password",
        username: "j.oflaherty@mac.ie",
        password: "MACltd1",
        audience: "https://api.capito.ai",
        scope:
          "read:simplification:me:v2 read:purchases:me:v2 update:purchases:me:v2 read:shop:v2",
        client_id: "Q3Qa1dnsHJIIPwRxcMfWHMFpAz1tXxv8",
      });

      const response = await axios.post(url, data.toString(), {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      console.log("✅ Login Success:", response.data);
      await saveTokenData(response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Login Error:", error.response?.data?.msg || error.message);
      Alert.alert("Login Error", "Failed to authenticate with Capito.");
      return { error: true, msg: error.response?.data?.msg || "Login failed" };
    }
  };

  const capitoAuthentication = useCallback(async () => {
    try {
      const expired = await isTokenExpired();
      if (expired) {
        console.log("🔑 Token expired, re-authenticating...");
        const loginResult = await capitoLogin();
        if (loginResult && !loginResult.error) {
          setState({ isAuthenticated: true });
          console.log("✅ Authentication Successful");
          return;
        } else {
          setState({ isAuthenticated: false });
          console.error("❌ Authentication Failed");
          Alert.alert("Authentication Failed", "Please log in again.");
        }
      } else {
        console.log("🔐 Token is valid, user is authenticated.");
        setState({ isAuthenticated: true });
      }
    } catch (error) {
      console.error("❌ Error in authentication:", error);
      Alert.alert("Authentication Error", "An error occurred during authentication.");
    }
  }, []);

  const capitoSimplify = useCallback(async (message: string, locale: string, proficiency: string) => {
    try {
      const token = await getToken();
      if (!token) {
        Alert.alert("Authentication Required", "Please log in before simplifying text.");
        return { content: message };
      }

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      const url = `${API_URL}v2/translation/me`;

      console.log(`🔄 Simplifying: "${message}" | Locale: "${locale}" | Proficiency: "${proficiency}"`);

      const response = await axios.put(url, { content: trimMessage(message), locale, proficiency }, {
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
      });

      console.log("✅ Simplified Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error in capitoSimplify:", error);
      Alert.alert("Simplification Error", "Failed to simplify text.");
      return { content: message };
    }
  }, [getToken]);

  const capitoAssistanceScores = useCallback(async (message: string, locale: string) => {
    try {
      const token = await getToken();
      if (!token) {
        Alert.alert("Authentication Required", "Please log in before getting scores.");
        return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
      }

      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      const url = `${API_URL}v2/assistance/me/scores`;

      console.log(`🔢 Fetching Scores for: "${message}" | Locale: "${locale}"`);

      const response = await axios.put(url, { content: trimMessage(message), locale }, {
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
      });

      console.log("✅ Score Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error in capitoAssistanceScores:", error);
      Alert.alert("Score Error", "Failed to retrieve text scores.");
      return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
    }
  }, [getToken]);

  return {
    capitostate,
    capitoAuthentication,  // ✅ Now included!
    capitoLogin,
    capitoSimplify,
    capitoAssistanceScores,
  };
};
