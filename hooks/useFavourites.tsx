import { useFavs } from "@/app/context/FavsContextProvider";
import { Starred } from "@/customTypes/starred";
import { useState, useEffect, useCallback } from "react";

export const useFavourites = () => {
  /* ----------------------------------------- Buttons variables ----------------------------------------- */
  /* Buttons -> Pressed */
  const [pressedButtons, setPressedButtons] = useState<string[]>([]);

  /* Add or Delete name button */
  const handleButtonPress = (buttonName: string) => {
    if (pressedButtons.includes(buttonName)) {
      setPressedButtons(pressedButtons.filter(name => name !== buttonName));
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
    setDate(newDate);
    setHasSelectedDate(true); // Set the flag when the user interacts with the DatePicker
  };

  //Format to display the date
  const formattedDate = (date:Date) => {
    return(
        date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
  };

  // Variables to determine the date range
  const [minDate, setMinDate] = useState(new Date()); // Default DATE


  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  //Using the CRUD methods
  const { favs, setFavs, deleteFav, addFav, numberOfFavs } = useFavs();
  const [userInput, setUserInput] = useState("");
  const [filteredData, setFilteredData] = useState([]);


  /* ----------------------------------------- Favourites Handler Filters ----------------------------------------- */
  const filterData = () => {
    let filteredList = favs;

    // a) Filter by the user input at the search bar
    if (userInput) {
      filteredList = filteredList.filter(item => item.originalText.toLowerCase().includes(userInput.toLowerCase()));
    }

    // b) Filter by the language level
    if (pressedButtons.length > 0) {
      filteredList = filteredList.filter(item => {
        // Here we obtain the values of the selected attributes (by level -> A1, A2, B1)
        const selectedValues = pressedButtons.map(button => item[button as keyof Starred]);

        // Verify if all the selected values are filled with content
        return selectedValues.every(value => !!value);
      });
    }


    // c) Filter by Date
    if (hasSelectedDate) {
      filteredList = filteredList.filter(item => {
        const itemDate = formattedDate(new Date(item.date));
        return itemDate === formattedDate(date);
      });
    }

    // d) If there is no user input, no language level selected and no date selected, then we show all the data
    if (!userInput && pressedButtons.length === 0 && !hasSelectedDate) {
      filteredList = favs;
    }

    // e) Now we set the filtered data to be used in the FlatList
    setFilteredData(filteredList);
  };

  // As we want to filter the data when the user types something in the search bar, we use the useEffect hook to have it instantly
  useEffect(() => {
    filterData();
  }, [userInput]);

  // Reset all the filters
  const resetData = () => {
    // Reset pressed buttons
    setPressedButtons([]);

    // Reset the user input at the search bar
    setUserInput('');

    // Reset Date to the minimum
    setDate(minDate);

    // Reset the reactive variable of the date
    setHasSelectedDate(false);

    // Reset back to the original data
    setFilteredData(favs);
  }

  return {
    minDate,
    userInput,
    filteredData,
    date,
    hasSelectedDate,
    pressedButtons,
    handleDateChange,
    handleButtonPress,
    formattedDate,
    filterData,
    resetData,
  };
}