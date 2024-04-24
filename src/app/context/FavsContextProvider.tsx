import {
    PropsWithChildren,
    createContext,
    useContext,
    useEffect,
    useState,
  } from 'react';

import { v4 as uuidv4 } from 'uuid';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Starred } from '@customTypes/index';

type FavsContext = {
    favs: Starred[];
    setFavs: React.Dispatch<React.SetStateAction<Starred[]>>;
    deleteFav: (id: string) => void;
    addFav: (favs: Starred) => Starred | undefined;
    numberOfFavs: number;
  };

  const FavsContext = createContext<FavsContext>({
    favs: [],
    setFavs: () => {},
    deleteFav: () => {},
    addFav: () => undefined,
    numberOfFavs: 0,
  });
  const FavsContextProvider = ({ children }: PropsWithChildren) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [favs, setFavs] = useState<Starred[]>([]);

    const numberOfFavs = favs.length;
    console.log('FavsContextProvider');
  
    useEffect(() => {
      loadData();
    }, []);
  
    useEffect(() => {
      saveData();
    }, [favs]);
  
    const saveData = async () => {
      if (!isLoaded) {
        // If data hasn't loaded yet, trying to save data might overwrite it
        return;
      }
      try {
        const jsonValue = JSON.stringify(favs);
        await AsyncStorage.setItem('favs', jsonValue);
      } catch (e) {
        Alert.alert('Error saving data');
      }
    };
  
    const loadData = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('favs');
        if (jsonValue) {
          const loadedTasks = JSON.parse(jsonValue);
          console.log(jsonValue);
          setFavs(loadedTasks);
        }
      } catch (e) {
        Alert.alert('Error reading data');
      } finally {
        setIsLoaded(true);
      }
    };
  
  
    const deleteFav= (id: string) => {
      setFavs((currentFavs) => currentFavs.filter((t) => t.id !== id));
    };
  

  
    const addFav = (fav: Starred) => {
      console.log("Add Favs" + " " + JSON.stringify(fav));
      setFavs((currentFavs) => {
        // Check if the favorite with the given id already exists
        const index = currentFavs.findIndex(item => item.id === fav.id);

        if (index !== -1) {
            // If it exists, update the existing item
            return currentFavs.map((item, i) => 
                i === index ? fav : item
            );
        } else {
            // If it doesn't exist, add the new favorite
            return [...currentFavs, fav];
        }
    });
    return fav;
    };
  
    return (
      <FavsContext.Provider
        value={{
          favs,
          setFavs,
          deleteFav,
          addFav,
          numberOfFavs,
        }}
      >
        {children}
      </FavsContext.Provider>
    );
  };
  
  export default FavsContextProvider;
  
  export const useFavs = () => useContext(FavsContext);