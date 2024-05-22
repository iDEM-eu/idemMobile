import React from 'react';
import { PropsWithChildren, createContext, useContext } from 'react';
import { useFavs } from '@/app/context/FavsContextProvider';
import { useState, useEffect } from 'react';
import { Starred } from '@customTypes/starred';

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
  setFilteredData: (data:Starred []) => void,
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
  formattedDate: () => '',
  minDate: new Date(),
  sortByDate: () => [],
  userInput: '',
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