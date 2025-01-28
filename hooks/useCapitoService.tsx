import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
const TOKEN_KEY = "capito_v2-token";
const TOKEN_EXPIRE = "capito_v2-expires";
//'https://auth.capito.eu/oauth/token';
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
    const { access_token, expires_in } = tokenData;
    console.log("SaveToken access " + access_token);
    console.log("SaveToken expires " + expires_in);
    const expirationTimestamp = new Date().getTime() + expires_in * 1000; // Convert expires_in to milliseconds and add to current time
    axios.defaults.headers.common["Authorization"] = `Bearer $(access_token)`;
    await SecureStore.setItemAsync(TOKEN_KEY, access_token);
    await SecureStore.setItemAsync(
      TOKEN_EXPIRE,
      expirationTimestamp.toString()
    );
  };
  const isTokenExpired = async () => {
    const accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
    if (!accessToken) {
      console.log("No access token found, assuming not authenticated.");
      return true; // Treat as expired if there is no token
    }

    const expirationTimestampString = await SecureStore.getItemAsync(
      TOKEN_EXPIRE
    );
    if (!expirationTimestampString) {
      console.log("No expiration timestamp found, assuming token is expired.");
      return true; // Treat as expired if there is no expiration information
    }

    const expirationTimestamp = parseInt(expirationTimestampString, 10);
    const currentTime = new Date().getTime();

    return currentTime >= expirationTimestamp; // Returns true if expired
  };
  const capitoAccountSearch = async () => {
    try {
      const token = await getToken(); // Retrieve the token (you'll need to implement getToken)
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      const url = "https://auth.capito.eu/v2/account/search"; // Replace with your URL
      const clientID = "Q3Qa1dnsHJIIPwRxcMfWHMFpAz1tXxv8"; // Replace with your CAI-Client-ID
      const query = "email=j.oflaherty@mac.ie"; // Replace with actual query
  
      // Perform the GET request with Authorization and CAI-Client-ID
      const response = await axios.get(url, {
        headers: {
          "Authorization": `Bearer ${token}`, // Include the Bearer token
          "CAI-Client-ID": clientID,
        },
        params: {
          q: query, // Your query
        },
      });
  
      console.log("Account Search Response:", response.data);
      return response.data; // Contains the account data
  
    } catch (e:any) {
      console.error("Error fetching accounts:", e.response ? e.response.data : e.message);
      return { error: true, msg: e.response ? e.response.data.msg : "An error occurred" };
    }
  };
  const capitoLogin = async () => {
    try {
      //,"MACltd1"
      //https://auth.capito.eu/oauth/token
      const url = "https://auth.capito.eu/oauth/token"; // Replace with your URL
      const data = new URLSearchParams({
        grant_type: "password",
        username: "j.oflaherty@mac.ie", // Replace with actual username
        password: "MACltd1", // Replace with actual password
        audience: "https://api.capito.ai",
        scope:
          "delete:account:me:v2 read:account:me:v2 update:account:me:v2 create:affiliation:me:v2 read:affiliation:me:v2 read:communication:me:v2 update:communication:me:v2 create:feedback:issue:v2 read:internationalisation:v2 read:assistance:me:v2 read:simplification:me:v2 read:purchases:me:v2 update:purchases:me:v2 read:shop:v2 read:purchases:me:v2 update:purchases:me:v2",
        client_id: "Q3Qa1dnsHJIIPwRxcMfWHMFpAz1tXxv8",
        // client_secret: '{yourClientSecret}', // Uncomment and replace with your client secret if needed
      });

      const response = await axios.post(url, data.toString(), {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      console.log("Access Token:", response.data);
      await saveTokenData(response.data);
     // await capitoAccountSearch();
      return response.data; // Contains access token and other data
    } catch (e) {
      return { error: true, msg: (e as any).response.data.msg };
    }
  };
  const getToken = useCallback(async () => {
    const expired = await isTokenExpired();
    if (expired) {
      console.log("Token expired, please re-authenticate.");
      return null; // Or handle re-authentication here
    } else {
      const accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
      setState((prevState) => ({ ...prevState, isAuthenticated: true }));
      return accessToken; // Return the retrieved token
    }
  }, [setState]);
  const capitoAuthentication = useCallback(async () => {
    const expired = await isTokenExpired();

    if (expired) {
      console.log("Token expired, logging in again...");
      const loginResult = await capitoLogin(); // Your login function
      if (loginResult && !loginResult.error) {
        console.log("Login successful, saving new token data...");
        setState((prevState) => ({ ...prevState, isAuthenticated: true }));
        await saveTokenData(loginResult);
        // Now proceed with your authenticated action
      } else {
        setState((prevState) => ({ ...prevState, isAuthenticated: false }));
        console.error("Login failed", loginResult?.msg);
      }
    } else {
      console.log("Token valid, proceeding with action...");
     // await capitoAccountSearch();
      setState((prevState) => ({ ...prevState, isAuthenticated: true }));

      // Token is valid, proceed with your authenticated action
    }
  }, [setState]);

  const capitoSimplify = useCallback(
    async (message: string, locale: string, proficiency: string) => {
      const token = await getToken(); // Get your token from wherever it is stored
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      // Set the authorization header for Axios globally
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  
      // Construct the API URL, including the account-id in the path
      const url = `https://api.capito.ai/v2/translation/me`;
  
      try {
        // Define request options, including headers
        const options = {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        };
        console.log(' content ' + message + ' locale ' + locale + ' proficiency ' +proficiency);
        // Perform the PUT request with the required body parameters
        const response = await axios.put(
          url,
          {
            content: trimMessage(message),
            locale: locale,
            proficiency: proficiency,
          },
          options
        );
  
        // Return the response data for further processing
        console.log(' Capito Service ' + response.data);
        //throw new Error('error');
        return response.data;
      } catch (error) {
        console.error("Error in capitoSimplify:", error);
        throw error; // Rethrow or handle the error as needed
      }
    },
    [getToken] // Add getToken to the dependencies array to prevent unnecessary re-renders
  );
  const capitoAssistanceScores = useCallback(
    async (message: string, locale: string) => {
      const token = await getToken(); // Get your token from wherever it is stored
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      // Set the authorization header for Axios globally
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  
      // Construct the API URL, including the account-id in the path
      //https://api.capito.ai/v2/assistance/me/scores
      //console.log('capitoAssistanceScores locale ' + locale);
      const url = `https://api.capito.ai/v2/assistance/me/scores`;
  
      try {
        // Define request options, including headers
        const options = {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        };
  
        // Perform the PUT request with the required body parameters
        const response = await axios.put(
          url,
          {
            content: trimMessage(message),
            locale: locale,
          },
          options
        );
  
        // Return the response data for further processing
      //  console.log("capitoAssistanceScores mesaage " + message + " capitoAssistanceScores:", JSON.stringify(response.data, null, 2));

 
        return response.data;
      } catch (error:any) {
        console.error("Error in capitoAssistanceScores:", error.response ? error.response.data : error.message);
        throw error; // Rethrow or handle the error as needed
      }
    },
    [getToken] // Add getToken to the dependencies array
  );
  const capitoAssistanceTokens = useCallback(
    async ( message: string, locale: string) => {
      const token = await getToken(); // Get your token from wherever it is stored
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      // Set the authorization header for Axios globally
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  
      // Construct the API URL, including the account-id in the path
      const url = `https://api.capito.ai/v2/assistance/me/tokens`;
  
      try {
        // Define request options, including headers
        const options = {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        };
  
        // Perform the PUT request with the required body parameters
        const response = await axios.put(
          url,
          {
            content: trimMessage(message),
            locale: locale,
          },
          options
        );
  
        // Return the response data for further processing
        return response.data;
      } catch (error) {
        console.error("Error in capitoAssistanceTokens:", error.response ? error.response.data : error.message);
        throw error; // Rethrow or handle the error as needed
      }
    },
    [getToken] // Add getToken to the dependencies array
  );  
  const capitoAssistanceLexicon = useCallback(
    async ( message: string, locale: string) => {
      const token = await getToken(); // Get your token from wherever it is stored
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      // Set the authorization header for Axios globally
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  
      // Construct the API URL, including the account-id in the path
      const url = `https://api.capito.ai/v2/assistance/me/lexicon`;
  
      try {
        // Define request options, including headers
        const options = {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        };
  
        // Perform the PUT request with the required body parameters
        const response = await axios.put(
          url,
          {
            content: trimMessage(message),
            locale: locale,
          },
          options
        );
  
        // Return the response data for further processing
        return response.data;
      } catch (error:any) {
        console.error("Error in capitoAssistanceLexicon:", error.response ? error.response.data : error.message);
        throw error; // Rethrow or handle the error as needed
      }
    },
    [getToken] // Add getToken to the dependencies array
  );
  const capitoAssistanceAnalysis = useCallback(
    async ( message: string, locale: string, proficiency: string) => {
      const token = await getToken(); // Get your token from wherever it is stored
      if (!token) {
        console.log("No valid token available.");
        return; // Exit the function or handle accordingly
      }
  
      // Set the authorization header for Axios globally
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  
      // Construct the API URL, including the account-id in the path
      const url = `https://api.capito.ai/v2/assistance/me/analysis`;
  
      try {
        // Define request options, including headers
        const options = {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        };
  
        // Perform the PUT request with the required body parameters
        const response = await axios.put(
          url,
          {
            content: trimMessage(message),
            locale: locale,
            proficiency: proficiency,
          },
          options
        );
  
        // Return the response data for further processing
        return response.data;
      } catch (error) {
        console.error("Error in capitoAssistanceAnalysis:", error.response ? error.response.data : error.message);
        throw error; // Rethrow or handle the error as needed
      }
    },
    [getToken] // Add getToken to the dependencies array
  );  return {
    capitostate,
    capitoAuthentication,
    capitoSimplify,
    capitoAssistanceScores,
    capitoAssistanceTokens,
    capitoAssistanceLexicon,
    capitoAssistanceAnalysis,
  };
};
