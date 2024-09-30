import { useThemeContext } from "@context/ThemeContextProvider";
import Colors from "@styles/Colors";

const darkTheme = {
  background: Colors.bgColorAppDark,
  card: Colors.bgColorRowDark,
  text: Colors.white,
  border: Colors.lightGrey,
  tabBar: Colors.lightBlack,
  tabBarActive: Colors.bgColorRowDark,
  tabBarColor: Colors.white,
  stackScreen: Colors.lightBlack,
  bgDatePicker: Colors.darkGrey,
  lvlButton: Colors.darkGrey,
  lvlButtonPress: Colors.grey,
  addButtonPress: Colors.tGrey,
  textInput: Colors.darkGrey,
  actIndicator: Colors.tGrey,
  progressBar: Colors.white,
  partText: Colors.lightGrey,
  pModalBg: Colors.lightBlack,
  link:Colors.coolBlue
};

const lightTheme = {
  background: Colors.bgColorApp,
  card: Colors.bgColorRow,
  text: Colors.black,
  border: Colors.grey,
  tabBar: Colors.bgColorRow,
  tabBarActive: Colors.white,
  tabBarColor: Colors.lightBlue,
  stackScreen: Colors.bgColorRow,
  bgDatePicker: Colors.white,
  lvlButton: Colors.white,
  lvlButtonPress: Colors.lightGrey,
  addButtonPress: Colors.tWhite,
  textInput: Colors.white,
  actIndicator: Colors.tWhite,
  progressBar: Colors.midGrey,
  partText: Colors.darkGrey,
  pModalBg: Colors.white,
  link:Colors.coolBlue
};

export const colorTheme = () => {
  const theme = useThemeContext();
  return theme === "light" ? lightTheme : darkTheme;
};
