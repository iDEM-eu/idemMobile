import React from "react";
import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { v4 as uuidv4 } from "uuid";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Starred } from "@customTypes/index";

type FavsContext = {
  favs: Starred[];
  setFavs: React.Dispatch<React.SetStateAction<Starred[]>>;
  deleteFav: (id: string) => void;
  addFav: (fav: Starred) => void;
  numberOfFavs: number;
  clearFavs: () =>  void;
};

const FavsContext = createContext<FavsContext>({
  favs: [],
  setFavs: () => {},
  deleteFav: () => {},
  addFav: () => undefined,
  numberOfFavs: 0,
  clearFavs: () => {}, // Add this line
});

const FavsContextProvider = ({ children }: PropsWithChildren) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [favs, setFavs] = useState<Starred[]>([]);

  const numberOfFavs = favs.length;
 // console.log("FavsContextProvider");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [favs]);
  const clearFavs = async () => {
    try {
      await AsyncStorage.removeItem("favs");
      setFavs([]);
    } catch (e) {
      Alert.alert("Error clearing favs");
    }
  };
  const saveData = async () => {
    if (!isLoaded) {
      // If data hasn't loaded yet, trying to save data might overwrite it
      return;
    }
    try {
      const jsonValue = JSON.stringify(favs);
      await AsyncStorage.setItem("favs", jsonValue);
    } catch (e) {
      Alert.alert("Error saving data");
    }
  };

  const loadData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("favs");
      if (jsonValue) {
        const loadedTasks = JSON.parse(jsonValue);
        console.log(jsonValue);
        setFavs(loadedTasks);
      }
    } catch (e) {
      Alert.alert("Error reading data");
    } finally {
      setIsLoaded(true);
    }
  };

  const deleteFav = (id: string) => {
    setFavs((currentFavs) => currentFavs.filter((t) => t.id !== id));
  };

  const addFav = useCallback((fav: Starred) => {
    setFavs((currentFavs) => {
      // Check if the favorite with the given id already exists
      console.log("id " + fav.id);
      const existingIndex = currentFavs.findIndex((item) => item.id === fav.id);

      if (existingIndex !== -1) {
        // If it exists, update the existing item
        console.log("add Favs Update");
        const updatedFavs = [...currentFavs];
        updatedFavs[existingIndex] = fav;
        return updatedFavs;
      } else {
        // If it doesn't exist, add the new favorite
        console.log("add Favs new !!!");
        return [...currentFavs, fav];
      }
    });
  }, []);

  return (
    <FavsContext.Provider
      value={{
        favs,
        setFavs,
        deleteFav,
        addFav,
        numberOfFavs,
        clearFavs, // Add this line
      }}
    >
      {children}
    </FavsContext.Provider>
  );
};

export default FavsContextProvider;

export const useFavs = () => useContext(FavsContext);
