import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";
import Platform from "@customTypes/platform";

const defaultPlatforms: Platform[] = [
  { id: uuid.v4().toString(), label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona', webview: false },
  { id: uuid.v4().toString(), label: 'Limerick City', url: 'https://www.limerick.ie/', webview: false }
];

export const usePlatform = () => {
  const [platforms, setPlatforms] = useState<Platform[]>(defaultPlatforms);
  const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(
    null
  );

  useEffect(() => {
    const loadPlatforms = async () => {
      try {
        const storedPlatforms = await AsyncStorage.getItem("platforms");
        if (storedPlatforms) {
          const parsedPlatforms = JSON.parse(storedPlatforms);
          const platformsWithWebview = parsedPlatforms.map(
            (platform: Platform) => ({
              ...platform,
              webview: platform.webview ?? false, // Default to false if webview is missing
            })
          );
          setPlatforms(platformsWithWebview);
        } else {
          setPlatforms(defaultPlatforms); // If no stored platforms, use defaults
        }
      } catch (error) {
        console.error("Failed to load platforms from storage", error);
      }
    };

    const loadSelectedPlatform = async () => {
      try {
        const storedSelectedPlatform = await AsyncStorage.getItem(
          "selectedPlatform"
        );
        if (storedSelectedPlatform) {
          const parsedPlatform = JSON.parse(storedSelectedPlatform);
          const platformWithWebview = {
            ...parsedPlatform,
            webview: parsedPlatform.webview ?? false, // Default to false if webview is missing
          };
          setSelectedPlatform(platformWithWebview);
        } else if (platforms.length > 0) {
          // Set the first platform as the default selected platform
          setSelectedPlatform(platforms[0]);
          saveSelectedPlatform(platforms[0]);
        }
      } catch (error) {
        console.error("Failed to load selected platform from storage", error);
      }
    };

    loadPlatforms();
    loadSelectedPlatform();
  }, []);

  const savePlatforms = async (newPlatforms: Platform[]) => {
    try {
      await AsyncStorage.setItem("platforms", JSON.stringify(newPlatforms));
    } catch (error) {
      console.error("Failed to save platforms to storage", error);
    }
  };

  const saveSelectedPlatform = async (platform: Platform) => {
    try {
      await AsyncStorage.setItem("selectedPlatform", JSON.stringify(platform));
    } catch (error) {
      console.error("Failed to save selected platform to storage", error);
    }
  };

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const addPlatform = (values: { label: string; url: string }) => {
    const newPlatform: Platform = {
      id: uuid.v4().toString(), // Generate a unique ID for the new platform
      label: values.label,
      url: values.url,
      webview: true, // Set default value for webview
    };
    const updatedPlatforms = [...platforms, newPlatform];
    setPlatforms(updatedPlatforms);
    savePlatforms(updatedPlatforms);
    toggleModal();
  };

  const handleLongPress = (platformId: string) => {
    setIsDeleteMode(true);
    setSelectedForDelete([platformId]);
  };

  const handleSelectForDelete = (platformId: string) => {
    setSelectedForDelete((prev) => {
      if (prev.includes(platformId)) {
        return prev.filter((id) => id !== platformId);
      } else {
        return [...prev, platformId];
      }
    });
  };

  const deleteSelectedPlatforms = () => {
    const updatedPlatforms = platforms.filter(
      (platform) => !selectedForDelete.includes(platform.id)
    );
    setPlatforms(updatedPlatforms);
    savePlatforms(updatedPlatforms);
    setIsDeleteMode(false);
    setSelectedForDelete([]);
  };

  const cancelDeleteMode = () => {
    setIsDeleteMode(false);
    setSelectedForDelete([]);
  };

  const handleSelectPlatform = (platform: Platform) => {
    const updatedPlatform = {
      ...platform,
      webview: true, // Ensure webview is set to true
    };
    setSelectedPlatform(updatedPlatform);
    saveSelectedPlatform(updatedPlatform);

    const updatedPlatforms = platforms.map((p) =>
      p.id === platform.id ? updatedPlatform : p
    );
    setPlatforms(updatedPlatforms);
    savePlatforms(updatedPlatforms);
  };

  const handleWebViewToggle = (newValue: boolean) => {
    if (selectedPlatform) {
      const updatedPlatform = { ...selectedPlatform, webview: newValue };
      setSelectedPlatform(updatedPlatform);
      saveSelectedPlatform(updatedPlatform);

      const updatedPlatforms = platforms.map((platform) =>
        platform.id === updatedPlatform.id ? updatedPlatform : platform
      );
      setPlatforms(updatedPlatforms);
      savePlatforms(updatedPlatforms);
    }
  };

  return {
    platforms,
    selectedForDelete,
    isDeleteMode,
    isModalVisible,
    selectedPlatform,
    toggleModal,
    addPlatform,
    handleLongPress,
    handleSelectForDelete,
    deleteSelectedPlatforms,
    cancelDeleteMode,
    handleSelectPlatform,
    handleWebViewToggle,
  };
};
