import React from "react";
import { PropsWithChildren, createContext, useContext } from "react";
import { useFavs } from "@/app/context/FavsContextProvider";
import { useState, useEffect } from "react";
import { Starred, TextWithScores } from "@customTypes/starred";

type StarFiltersContextType = {
  pressedButtons: string[];
  handleButtonPress: (buttonName: string) => void;
  date: Date;
  setDate: (date: Date) => void;
  handleDateChange: (newDate: Date) => void;
  hasSelectedDate: boolean;
  formattedDate: (date: Date) => string;
  minDate: Date;
  sortByDate: (items: Starred[]) => Starred[];
  userInput: string;
  setUserInput: (input: string) => void;
  filteredData: Starred[];
  setFilteredData: (data: Starred[]) => void;
  filterData: () => void;
  resetData: () => void;
  isRefreshing: boolean;
  setIsRefreshing: (isRefreshing: boolean) => void;
  handleRefresh: () => void;
  refreshFavsScreen: () => void;
  onDeleteHandler: (id: string) => void;
};

const StarFiltersContext = createContext<StarFiltersContextType>({
  pressedButtons: [],
  handleButtonPress: () => {},
  date: new Date(),
  setDate: () => {},
  handleDateChange: () => {},
  hasSelectedDate: false,
  formattedDate: () => "",
  minDate: new Date(),
  sortByDate: () => [],
  userInput: "",
  setUserInput: () => {},
  filteredData: [],
  setFilteredData: () => {},
  filterData: () => [],
  resetData: () => {},
  isRefreshing: true,
  setIsRefreshing: () => {},
  handleRefresh: () => {},
  refreshFavsScreen: () => {},
  onDeleteHandler: () => {},
});

const StarFiltersContextProvider = ({ children }: PropsWithChildren) => {
  console.log("StarFiltersContextProvider");

  /* ----------------------------------------- Buttons variables ----------------------------------------- */
  /* Buttons -> Pressed */
  const [pressedButtons, setPressedButtons] = useState<string[]>([]);

  /* Add or Delete name button */
  const handleButtonPress = (buttonName: string) => {
    if (pressedButtons.includes(buttonName)) {
      setPressedButtons(pressedButtons.filter((name) => name !== buttonName));
    } else {
      setPressedButtons([...pressedButtons, buttonName]);
    }
  };

  /* ----------------------------------------- Date variables ----------------------------------------- */

  // Variables to handle the date
  const [date, setDate] = useState(new Date());
  // A flag to track if the user has interacted with the DatePicker
  const [hasSelectedDate, setHasSelectedDate] = useState(false);

  const handleDateChange = (newDate: Date) => {
    setHasSelectedDate(true); // Set the flag when the user interacts with the DatePicker
    setDate(newDate);
    console.log("Handle Date Change: " + formattedDate(newDate));
  };

  // Format to display the date
  const formattedDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Variables to determine the date range
  const [minDate, setMinDate] = useState(new Date()); // Default DATE

  // Sort Favs by date
  function sortByDate(items: Starred[]): Starred[] {
    return items
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  // -------- Using the CRUD methods --------
  const { favs, deleteFav } = useFavs();
  const [userInput, setUserInput] = useState("");
  let favsSorted = sortByDate(favs); // We use this as the BASE for the filtered data
  const [filteredData, setFilteredData] = useState<Starred[]>(favsSorted);

  // -------- Refreshing functions -------
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true); // Show refreshing indicator
    await refreshFavsScreen();
    setIsRefreshing(false); // Hide refreshing indicator after fetching
  };

  const refreshFavsScreen = async () => {
    try {
      await favs;
      setFilteredData(sortByDate(favs)); // Update state with refreshed Favs
    } catch (error) {
      console.error("Error refreshing favourite:", error);
    }
  };

  // -------- Delete Handler for Favs --------
  const onDeleteHandler = async (id: string) => {
    try {
      await deleteFav(id); // Call the delete function from useFavourites
      console.log("Deleted fav:", id);
      // Filter the data immediately after deletion to update the list
      const filterListDeletedItem = favs.filter((item) => item.id !== id);
      setFilteredData(filterListDeletedItem); // Update state with filtered data
    } catch (error) {
      console.error("Error deleting favourite:", error);
    }
  };

  useEffect(() => {
    // Fetch or retrieve initial favorite data on component mount
    refreshFavsScreen();
  }, [favs]);

  /* ----------------------------------------- Favourites Handler Filters ----------------------------------------- */
  const filterData = () => {
    let filteredList = favsSorted;

    // a) Filter by the user input at the search bar

    if (userInput != "") {
      filteredList = filteredList.filter((item) => {
        // Combine all text fields into a single string
        const allText = [
          item.originalText.text,
          item.easyRead.text,
          item.easyLanguage.text,
          item.simpleLanguage.text,
        ]
          .join(" ")
          .toLowerCase();

        // Check if the combined text contains the user input
        return allText.includes(userInput.toLowerCase());
      });
    }

    // b) Filter by the language level
    if (pressedButtons.length > 0) {
      filteredList = filteredList.filter((item) => {
        // Obtener las keys de los atributos que tienen contenido y no son 'originalText'
        const itemKeys = Object.keys(item).filter((key) => {
          if (key !== 'originalText') {
            const textWithScores = item[key as keyof Starred] as TextWithScores;
            return !!textWithScores?.text;
          }
          return false;
        });
    
        // Verificar si las keys del elemento coinciden con los botones presionados
        return itemKeys.length === pressedButtons.length && 
               itemKeys.every((key) => pressedButtons.includes(key));
      });
    }

    

    // c) Filter by Date
    console.log("Has selected date: " + hasSelectedDate);

    if (hasSelectedDate == true) {
      filteredList = filteredList.filter((item) => {
        const itemDate = formattedDate(new Date(item.date));
        console.log("Item Date: " + itemDate);
        console.log("Date picker Date: " + formattedDate(date));
        return itemDate === formattedDate(date);
      });
    }

    // d) If there is no user input, no language level selected and no date selected, then we show all the data
    if (!userInput && pressedButtons.length === 0 && !hasSelectedDate) {
      filteredList = favsSorted;
    }

    // e) Now we set the filtered data to be used in the FlatList
    setFilteredData(filteredList);
  };

  useEffect(() => {
    filterData();
  }, [userInput]);

  useEffect(() => {
    filterData();
  }, [userInput, pressedButtons, hasSelectedDate]);

  // -------- Reset all the filters --------
  const resetData = () => {
    // Reset pressed buttons
    setPressedButtons([]);

    // Reset the user input at the search bar
    setUserInput("");

    // Reset Date to the minimum
    setDate(minDate);

    // Reset the reactive variable of the date
    setHasSelectedDate(false);

    // Reset back to the original data
    setFilteredData(favsSorted);
  };

  console.log("FROM STAR FILTERS: " + filteredData.length);

  return (
    <StarFiltersContext.Provider
      value={{
        pressedButtons,
        handleButtonPress,

        date,
        setDate,
        handleDateChange,
        hasSelectedDate,
        formattedDate,
        minDate,
        sortByDate,

        userInput,
        setUserInput,

        filteredData,
        setFilteredData,
        filterData,

        resetData,

        isRefreshing,
        setIsRefreshing,
        handleRefresh,
        refreshFavsScreen,

        onDeleteHandler,
      }}
    >
      {children}
    </StarFiltersContext.Provider>
  );
};

export default StarFiltersContextProvider;
export const useStarFilters = () => useContext(StarFiltersContext);
