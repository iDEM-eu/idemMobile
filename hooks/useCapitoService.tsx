import React, { useCallback, useState } from "react";
import { Alert } from "react-native";
import axios from "axios";

export const API_URL = "https://api.capito.ai/";
const CAPITO_API_TOKEN = "";
const NO_CACHE_HEADERS = {
  "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const requestNonce = () => ({ _t: Date.now() });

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

  const getToken = useCallback(async () => {
    try {
      if (!CAPITO_API_TOKEN) {
        console.log("🔐 [CapitoAuth] API token missing");
        return null;
      }
      console.log(`🔐 [CapitoAuth] API token loaded (len=${CAPITO_API_TOKEN.length})`);
      setState({ isAuthenticated: true });
      return CAPITO_API_TOKEN;
    } catch (error) {
      console.error("❌ [CapitoAuth] Error getting token:", error);
      return null;
    }
  }, []);

  

  const capitoAuthentication = useCallback(async () => {
    try {
      console.log("🔐 [CapitoAuth] Starting authentication using API token");
      if (CAPITO_API_TOKEN) {
        axios.defaults.headers.common["Authorization"] = `Token ${CAPITO_API_TOKEN}`;
        console.log(`🔐 [CapitoAuth] Authorization header set to Token (len=${CAPITO_API_TOKEN.length})`);
        console.log("✅ [CapitoAuth] Authentication configured successfully");
        setState({ isAuthenticated: true });
      } else {
        setState({ isAuthenticated: false });
        console.warn("❌ [CapitoAuth] Authentication failed: API token missing");
        Alert.alert("Authentication Failed", "Capito API token is missing.");
      }
    } catch (error) {
      console.error("❌ [CapitoAuth] Error in authentication:", error);
      Alert.alert("Authentication Error", "An error occurred during authentication.");
    }
  }, []);

  const capitoSimplify = useCallback(async (message: string, locale: string, proficiency: string) => {
    try {
      console.log("🔵 [CapitoSimplify] Preparing authenticated simplify request");
      const token = await getToken();
      if (!token) {
        console.warn("❌ [CapitoSimplify] No token available, aborting request");
        Alert.alert("Authentication Required", "Please log in before simplifying text.");
        return { content: message };
      }

      axios.defaults.headers.common["Authorization"] = `Token ${token}`;
      const url = `${API_URL}v2/translation/me`;

      console.log(`🔵 [CapitoSimplify] Authorization=Token len=${token.length}`);
      console.log(`🔄 Simplifying: "${message}" | Locale: "${locale}" | Proficiency: "${proficiency}"`);

      const response = await axios.put(url, { content: trimMessage(message), locale, proficiency }, {
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
          ...NO_CACHE_HEADERS,
        },
        params: requestNonce(),
      });

      console.log(`✅ [CapitoSimplify] Request succeeded status=${response.status}`);
      console.log("✅ Simplified Response:", response.data);
      return response.data;
    } catch (error) {
      const status = (error as any)?.response?.status;
      const body = (error as any)?.response?.data;
      console.error(`❌ [CapitoSimplify] Request failed status=${status ?? "unknown"}`, body || error);
      if (status === 402) {
        console.warn("⚠️ [CapitoSimplify] Capito quota reached");
        return { content: message, error: "capito_quota" };
      }
      if (status === 401) {
        console.warn("❌ [CapitoSimplify] Unauthorized. Check API token / account permissions.");
      }
      Alert.alert("Simplification Error", "Failed to simplify text.");
      return { content: message, error: "capito_error" };
    }
  }, [getToken]);

  const capitoAssistanceScores = useCallback(async (message: string, locale: string) => {
    try {
      console.log("🟣 [CapitoScores] Preparing authenticated score request");
      const token = await getToken();
      if (!token) {
        console.warn("❌ [CapitoScores] No token available, aborting request");
        Alert.alert("Authentication Required", "Please log in before getting scores.");
        return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
      }
      if(locale == "und"){
         console.log("🟣 [CapitoScores] Locale und, returning default scores");
         return { a1: { combined: 100 }, a2: { combined: 100 }, b1: { combined: 100 } };
      }
      axios.defaults.headers.common["Authorization"] = `Token ${token}`;
      const url = `${API_URL}v2/assistance/me/scores`;

      console.log(`🟣 [CapitoScores] Authorization=Token len=${token.length}`);
      console.log(`🔢 Fetching Scores for: "${message}" | Locale: "${locale}"`);

      const response = await axios.put(url, { content: trimMessage(message), locale }, {
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
          ...NO_CACHE_HEADERS,
        },
        params: requestNonce(),
      });

      console.log(`✅ [CapitoScores] Request succeeded status=${response.status}`);
      console.log("✅ Score Response:", response.data);
      return response.data;
    } catch (error) {
      const status = (error as any)?.response?.status;
      const body = (error as any)?.response?.data;
      console.error(`❌ [CapitoScores] Request failed status=${status ?? "unknown"}`, body || error);
     // Alert.alert("Score Error", "Failed to retrieve text scores.");
      return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
    }
  }, [getToken]);

  return {
    capitostate,
    capitoAuthentication,  // ✅ Now included!
    // capitoLogin,
    capitoSimplify,
    capitoAssistanceScores,
  };
};
