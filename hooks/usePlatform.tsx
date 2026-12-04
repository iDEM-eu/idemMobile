import { useState, useEffect } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";
import Platform from "@customTypes/platform";

const BARCELONA_LABEL = "Decidim Barcelona";
const BARCELONA_URL = "https://www.decidim.barcelona";
const BARCELONA_UC3_LABEL = "Decidim Barcelona UC3";
const BARCELONA_UC3_URL = "https://www.decidim.barcelona/processes/projecteidem";
const BOLOGNA_LABEL = "Decidim Bologna";
const BOLOGNA_URL = "https://idem.it.participer.voca.city/";
const LAS_ROZAS_LABEL = "Las Rozas UC1";
const LAS_ROZAS_URL = "https://idemproject.eu/es/use-cases/las-rozas";

const normalizeText = (value?: string | null) => value?.trim().toLowerCase() || "";

const isBarcelonaUc3Platform = (platform: Partial<Platform>) => {
  const label = normalizeText(platform.label);
  const url = normalizeText(platform.url);
  return (
    label.includes("decidim barcelona uc3") ||
    url.includes("decidim.barcelona/processes/projecteidem")
  );
};

const isBarcelonaPlatform = (platform: Partial<Platform>) => {
  const label = normalizeText(platform.label);
  const url = normalizeText(platform.url);
  return (
    label === normalizeText(BARCELONA_LABEL) ||
    url === normalizeText(BARCELONA_URL)
  );
};

const isBolognaPlatform = (platform: Partial<Platform>) => {
  const label = normalizeText(platform.label);
  const url = normalizeText(platform.url);
  return label.includes("decidim bologna") || url.includes("voca.city");
};

const normalizePlatform = (platform: Platform): Platform => {
  if (isBarcelonaUc3Platform(platform)) {
    return {
      ...platform,
      label: BARCELONA_UC3_LABEL,
      url: BARCELONA_UC3_URL,
      webview: true,
    };
  }

  if (isBarcelonaPlatform(platform)) {
    return {
      ...platform,
      label: BARCELONA_LABEL,
      url: BARCELONA_URL,
      webview: false,
    };
  }

  if (isBolognaPlatform(platform)) {
    return {
      ...platform,
      label: BOLOGNA_LABEL,
      url: BOLOGNA_URL,
      webview: false,
    };
  }

  return {
    ...platform,
    webview: true,
  };
};

export const defaultPlatforms: Platform[] = [
  { id: uuid.v4().toString(), label: BARCELONA_LABEL, url: BARCELONA_URL, webview: false },
  { id: uuid.v4().toString(), label: BARCELONA_UC3_LABEL, url: BARCELONA_UC3_URL, webview: true },
  { id: uuid.v4().toString(), label: BOLOGNA_LABEL, url: BOLOGNA_URL, webview: false },
  { id: uuid.v4().toString(), label: LAS_ROZAS_LABEL, url: LAS_ROZAS_URL, webview: true },
];

export const usePlatform = () => {
  const [platforms, setPlatforms] = useState<Platform[]>(defaultPlatforms);
  const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);

  useEffect(() => {
    const loadPlatforms = async () => {
      try {
        const storedPlatforms = await AsyncStorage.getItem("platforms");
        if (storedPlatforms) {
          const parsed: Platform[] = JSON.parse(storedPlatforms);
          const normalized = parsed.map((p) => normalizePlatform(p));
          const existingLabels = new Set(normalized.map((p) => normalizeText(p.label)));
          const missingDefaults = defaultPlatforms.filter(
            (p) => !existingLabels.has(normalizeText(p.label))
          );
          const merged = [...normalized, ...missingDefaults];
          setPlatforms(merged);
          // persist the corrected flags and any missing defaults
          await AsyncStorage.setItem("platforms", JSON.stringify(merged));
        } else {
          setPlatforms(defaultPlatforms);
        }
      } catch (error: any) {
        Alert.alert("Error loading platforms", error.message);
        console.error("Failed to load platforms from storage", error);
      }
    };

    const loadSelectedPlatform = async () => {
      try {
        const stored = await AsyncStorage.getItem("selectedPlatform");
        if (stored) {
          const parsed: Platform = JSON.parse(stored);
          const normalized = normalizePlatform(parsed);
          setSelectedPlatform(normalized);
          // persist the corrected flag
          await AsyncStorage.setItem("selectedPlatform", JSON.stringify(normalized));
        } else if (platforms.length > 0) {
          const first = normalizePlatform(platforms[0]);
          setSelectedPlatform(first);
          await AsyncStorage.setItem("selectedPlatform", JSON.stringify(first));
        }
      } catch (error: any) {
        Alert.alert("Error loading selected platform", error.message);
        console.error("Failed to load selected platform from storage", error);
      }
    };

    loadPlatforms().then(loadSelectedPlatform);
  }, []);

  const savePlatforms = async (newPlatforms: Platform[]) => {
    try {
      await AsyncStorage.setItem("platforms", JSON.stringify(newPlatforms));
    } catch (error: any) {
      Alert.alert("Error saving platforms", error.message);
      console.error("Failed to save platforms to storage", error);
    }
  };

  const saveSelectedPlatform = async (platform: Platform) => {
    try {
      await AsyncStorage.setItem("selectedPlatform", JSON.stringify(platform));
    } catch (error: any) {
      Alert.alert("Error saving selected platform", error.message);
      console.error("Failed to save selected platform to storage", error);
    }
  };

  const toggleModal = () => setModalVisible((v) => !v);

  const addPlatform = (values: { label: string; url: string }) => {
    const newPlatform = normalizePlatform({
      id: uuid.v4().toString(),
      label: values.label,
      url: values.url,
      webview: true,
    });
    const next = [...platforms, newPlatform];
    setPlatforms(next);
    savePlatforms(next);
    toggleModal();
  };

  const handleLongPress = (platformId: string) => {
    setIsDeleteMode(true);
    setSelectedForDelete([platformId]);
  };

  const handleSelectForDelete = (platformId: string) => {
    setSelectedForDelete((prev) =>
      prev.includes(platformId) ? prev.filter((id) => id !== platformId) : [...prev, platformId]
    );
  };

  const deleteSelectedPlatforms = () => {
    const next = platforms.filter((p) => !selectedForDelete.includes(p.id));
    setPlatforms(next);
    savePlatforms(next);
    setIsDeleteMode(false);
    setSelectedForDelete([]);
  };

  const cancelDeleteMode = () => {
    setIsDeleteMode(false);
    setSelectedForDelete([]);
  };

  const handleSelectPlatform = (platform: Platform) => {
    const updated = normalizePlatform(platform);
    setSelectedPlatform(updated);
    saveSelectedPlatform(updated);

    const next = platforms.map((p) => (p.id === platform.id ? updated : p));
    setPlatforms(next);
    savePlatforms(next);
  };

  // NOTE: toggle removed from public API (no longer used)
  return {
    platforms,
    selectedForDelete,
    isDeleteMode,
    isModalVisible,
    selectedPlatform,
    toggleModal,
    setPlatforms,
    addPlatform,
    handleLongPress,
    handleSelectForDelete,
    deleteSelectedPlatforms,
    cancelDeleteMode,
    handleSelectPlatform,
  };
};
