import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
const TOKEN_KEY = 'capito-token';
const TOKEN_EXPIRE = 'capito-expires';
//'https://auth.capito.eu/oauth/token';
export const API_URL = 'https://api.capito.ai/';
interface ICapitoState {
    isAuthenticated: boolean;
  }
export const useCapitoService = () => {
    const [capitostate, setState] = useState<ICapitoState>({
        isAuthenticated: false,
      });
    const saveTokenData = async (tokenData) => {
        const { access_token, expires_in } = tokenData;
        console.log("SaveToken access " + access_token);
        console.log("SaveToken expires " + expires_in);
        const expirationTimestamp = new Date().getTime() + expires_in * 1000; // Convert expires_in to milliseconds and add to current time
        axios.defaults.headers.common['Authorization'] = `Bearer $(access_token)`
        await SecureStore.setItemAsync(TOKEN_KEY, access_token);
        await SecureStore.setItemAsync(TOKEN_EXPIRE, expirationTimestamp.toString());
    };
    const isTokenExpired = async () => {
        const accessToken = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!accessToken) {
            console.log('No access token found, assuming not authenticated.');
            return true; // Treat as expired if there is no token
        }

        const expirationTimestampString = await SecureStore.getItemAsync(TOKEN_EXPIRE);
        if (!expirationTimestampString) {
            console.log('No expiration timestamp found, assuming token is expired.');
            return true; // Treat as expired if there is no expiration information
        }

        const expirationTimestamp = parseInt(expirationTimestampString, 10);
        const currentTime = new Date().getTime();
       
        return currentTime >= expirationTimestamp; // Returns true if expired
    };
    const capitoLogin = async () => {


        try {
            //,"MACltd1"
            
            
            const url = 'https://auth.capito.eu/oauth/token'; // Replace with your URL
            const data = new URLSearchParams({
                grant_type: 'password',
                username: 'j.oflaherty@mac.ie', // Replace with actual username
                password: 'MACltd1', // Replace with actual password
                audience: 'https://api.capito.ai',
                scope: 'delete:account:me:v2 read:account:me:v2 update:account:me:v2 create:affiliation:me:v2 read:affiliation:me:v2 read:communication:me:v2 update:communication:me:v2 create:feedback:issue:v2 read:internationalisation:v2 read:assistance:me:v2 read:simplification:me:v2 read:purchases:me:v2 update:purchases:me:v2 read:shop:v2 read:purchases:me:v2 update:purchases:me:v2',
                client_id: 'Q3Qa1dnsHJIIPwRxcMfWHMFpAz1tXxv8',
                // client_secret: '{yourClientSecret}', // Uncomment and replace with your client secret if needed
            });

            const response = await axios.post(url, data.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            console.log('Access Token:', response.data);
            await saveTokenData(response.data);
            return response.data; // Contains access token and other data

        } catch (e) {
            return { error: true, msg: (e as any).response.data.msg }
        }

    };
    const getToken = useCallback(async () => {
        const expired = await isTokenExpired();
        if (expired) {
          console.log('Token expired, please re-authenticate.');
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
            console.log('Token expired, logging in again...');
            const loginResult = await capitoLogin(); // Your login function
            if (loginResult && !loginResult.error) {
                console.log('Login successful, saving new token data...');
                setState((prevState) => ({ ...prevState, isAuthenticated: true }));
                await saveTokenData(loginResult);
                // Now proceed with your authenticated action
            } else {
                setState((prevState) => ({ ...prevState, isAuthenticated: false }));
                console.error('Login failed', loginResult?.msg);
            }
        } else {
            console.log('Token valid, proceeding with action...');
            setState((prevState) => ({ ...prevState, isAuthenticated: true }));

            // Token is valid, proceed with your authenticated action
        }
    }, [setState]);

    const capitoSimplify = useCallback(async (message, locale, proficiency) => {
        const token = await getToken();
        if (!token) {
          console.log('No valid token available.');
          return; // Exit the function or handle accordingly
        }
    
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    

      //  const url =  'https://dev-api.capito.ai/v2/translation/me';
        const url = 'https://api.capito.ai/simplification';
        try {
          const options = {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          };
    
          // Performing the PUT request
          const response = await axios.put(url, {
            content: message,
            locale: locale,
            proficiency: proficiency,
          }, options);
    
          //console.log(response.data);
          return response.data; // Return the response data for further processing
        } catch (error) {
          console.error('Error in capitoSimplify:', error);
          throw error; // Rethrow or handle the error as needed
        }
      }, [getToken]); // Add getToken to the dependencies array

  const capitoAssistanceScores = useCallback(async (message, locale) => {
        const token = await getToken();
        if (!token) {
          console.log('No valid token available.');
          return; // Exit the function or handle accordingly
        }
    
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    

      //  const url =  'https://dev-api.capito.ai/v2/assistance/me/scores';
        const url =  'https://api.capito.ai/assistance/scores';
    
        try {
          const options = {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          };
    
          // Performing the PUT request
          const response = await axios.put(url, {
            content: message,
            locale: locale
          }, options);
    
          //console.log(response.data);
          return response.data; // Return the response data for further processing
        } catch (error) {
          console.error('Error in capitoAssistanceScores:', error);
          throw error; // Rethrow or handle the error as needed
        }
      }, [getToken]); // Add getToken to the dependencies array

      const capitoAssistanceTokens = useCallback(async (message, locale) => {
        const token = await getToken();
        if (!token) {
          console.log('No valid token available.');
          return; // Exit the function or handle accordingly
        }
    
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    

       // const url =  'https://dev-api.capito.ai/v2/assistance/me/tokens';
        const url =  'https://api.capito.ai/assistance/tokens';
        try {
          const options = {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          };
    
          // Performing the PUT request
          const response = await axios.put(url, {
            content: message,
            locale: locale
          }, options);
    
          //console.log(response.data);
          return response.data; // Return the response data for further processing
        } catch (error) {
          console.error('Error in capitoAssistanceTokens:', error);
          throw error; // Rethrow or handle the error as needed
        }
      }, [getToken]); // Add getToken to the dependencies array
      const capitoAssistanceLexicon = useCallback(async (message, locale) => {
        const token = await getToken();
        if (!token) {
          console.log('No valid token available.');
          return; // Exit the function or handle accordingly
        }
    
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    

      //  const url =  'https://dev-api.capito.ai/v2/assistance/me/lexicon';
        const url =  'https://api.capito.ai/assistance/lexicon';
        try {
          const options = {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          };
    
          // Performing the PUT request
          const response = await axios.put(url, {
            content: message,
            locale: locale
          }, options);
    
          //console.log(response.data);
          return response.data; // Return the response data for further processing
        } catch (error) {
          console.error('Error in capitoAssistanceLexicon:', error);
          throw error; // Rethrow or handle the error as needed
        }
      }, [getToken]); // Add getToken to the dependencies array
      const capitoAssistanceAnalysis = useCallback(async (message, locale, proficiency) => {
        const token = await getToken();
        if (!token) {
          console.log('No valid token available.');
          return; // Exit the function or handle accordingly
        }
    
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    

      //  const url =  'https://dev-api.capito.ai/v2/assistance/me/analysis';
        const url =  'https://api.capito.ai/assistance/analysis';
        try {
          const options = {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          };
    
          // Performing the PUT request
          const response = await axios.put(url, {
            content: message,
            locale: locale,
            proficiency: proficiency,
          }, options);
    
          //console.log(response.data);
          return response.data; // Return the response data for further processing
        } catch (error) {
          console.error('Error in capitoAssistanceAnalysis:', error);
          throw error; // Rethrow or handle the error as needed
        }
      }, [getToken]); // Add getToken to the dependencies array
    return {
        capitostate,
        capitoAuthentication,
        capitoSimplify,
        capitoAssistanceScores,
        capitoAssistanceTokens,
        capitoAssistanceLexicon,
        capitoAssistanceAnalysis
    };
};
