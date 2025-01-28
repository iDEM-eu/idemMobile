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
  //console.log("StarFiltersContextProvider");

  /* ----------------------------------------- Buttons variables ----------------------------------------- */
  const [pressedButtons, setPressedButtons] = useState<string[]>([]);

  const handleButtonPress = (buttonName: string) => {
    if (pressedButtons.includes(buttonName)) {
      setPressedButtons(pressedButtons.filter((name) => name !== buttonName));
    } else {
      setPressedButtons([...pressedButtons, buttonName]);
    }
  };

  /* ----------------------------------------- Date variables ----------------------------------------- */

  const [date, setDate] = useState(new Date());
  const [hasSelectedDate, setHasSelectedDate] = useState(false);

  const handleDateChange = (newDate: Date) => {
    setHasSelectedDate(true);
    setDate(newDate);
    console.log("Handle Date Change: " + formattedDate(newDate));
  };

  const formattedDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const [minDate, setMinDate] = useState(new Date());

  function sortByDate(items: Starred[]): Starred[] {
    return items
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  const { favs, deleteFav } = useFavs();
  const [userInput, setUserInput] = useState("");
  let favsSorted = sortByDate(favs);
  const [filteredData, setFilteredData] = useState<Starred[]>(favsSorted);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshFavsScreen();
    setIsRefreshing(false);
  };

  const refreshFavsScreen = async () => {
    try {
      await favs;
      const sortedFavs = sortByDate(favs);
      setFilteredData(sortedFavs);
      favsSorted = sortedFavs; // Update the sorted favs list
      filterData(); // Ensure filters are reapplied after refreshing the data
    } catch (error) {
      console.error("Error refreshing favourite:", error);
    }
  };

  const onDeleteHandler = async (id: string) => {
    try {
      await deleteFav(id);
      console.log("Deleted fav:", id);
      const updatedFavs = favs.filter((item) => item.id !== id);
      const sortedUpdatedFavs = sortByDate(updatedFavs);
      favsSorted = sortedUpdatedFavs; // Update the sorted favs list
      setFilteredData(sortedUpdatedFavs);
      filterData(); // Reapply filters after deletion
    } catch (error) {
      console.error("Error deleting favourite:", error);
    }
  };

  useEffect(() => {
    filterData();
  }, [favs, userInput]);

  /* ----------------------------------------- Favourites Handler Filters ----------------------------------------- */
  const filterData = () => {
    let filteredList = favsSorted;

    if (userInput !== "") {
      filteredList = filteredList.filter((item) => {
        const allText = [
          item.originalText.text,
          item.easyRead.text,
          item.easyLanguage.text,
          item.simpleLanguage.text,
        ]
          .join(" ")
          .toLowerCase();
        return allText.includes(userInput.toLowerCase());
      });
    }

    if (pressedButtons.length > 0) {
      filteredList = filteredList.filter((item) => {
        const itemKeys = Object.keys(item).filter((key) => {
          if (key !== "originalText") {
            const textWithScores = item[key as keyof Starred] as TextWithScores;
            return !!textWithScores?.text;
          }
          return false;
        });

        return (
          itemKeys.length === pressedButtons.length &&
          itemKeys.every((key) => pressedButtons.includes(key))
        );
      });
    }

    if (hasSelectedDate) {
      filteredList = filteredList.filter((item) => {
        const itemDate = formattedDate(new Date(item.date));
        return itemDate === formattedDate(date);
      });
    }

    if (!userInput && pressedButtons.length === 0 && !hasSelectedDate) {
      filteredList = favsSorted;
    }

    setFilteredData(filteredList);
  };

  const resetData = () => {
    setPressedButtons([]);
    setUserInput("");
    setDate(minDate);
    setHasSelectedDate(false);
    setFilteredData(favsSorted);
  };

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
