import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView, StyleSheet, Image } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import useDecidimData from '@hooks/useDecidimData';
import FeatherIcon from '@expo/vector-icons/Feather';
import CustomButtonComponent from '@/components/screen/CustomButtonComponent';
import Colors from '@styles/Colors';
import Constants from 'expo-constants';
import { MaterialIcons } from '@expo/vector-icons';
import uuid from 'react-native-uuid';
import * as Speech from 'expo-speech';
import caFlag from '@assets/flags/ca.png';
import esFlag from '@assets/flags/es.png';
import enFlag from '@assets/flags/en.png';
import a1Image from '@assets/iconLanguages/a1.png';
import a2Image from '@assets/iconLanguages/a2.png';
import b1Image from '@assets/iconLanguages/b1.png';
import bannerImage from '@assets/images/bannerlogo.png';
import { colorTheme } from "@styles/ColorTheme";
import { useLanguageService } from '@hooks/useLanguageService';

const languages = [
  { id: 'ca', value: 'ca', label: 'Català', flag: Image.resolveAssetSource(caFlag).uri },
  { id: 'es', value: 'es', label: 'Español', flag: Image.resolveAssetSource(esFlag).uri },
  { id: 'en', value: 'en', label: 'English', flag: Image.resolveAssetSource(enFlag).uri },
];

const ParticipatoryItemScreen = () => {
  const navigation = useNavigation();
  const { id } = useLocalSearchParams();
  const { components, loading, getParticipatoryProcessComponents, updateComponentsInStorage } = useDecidimData();


  const [selectedNode, setSelectedNode] = useState(null);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const [newComment, setNewComment] = useState("");
  const [localComponents, setLocalComponents] = useState([]);

  const { isTranslating, isSimplifying, detectLanguage, handleTranslate, handleSimplify, translate, simplify } = useLanguageService();

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  useEffect(() => {
    if (id) {
      getParticipatoryProcessComponents(id);
    }
  }, [id]);

  useEffect(() => {
    if (components.length > 0) {
      setLocalComponents(components);
    }
  }, [components]);

  useFocusEffect(
    useCallback(() => {
      if (id) {
        getParticipatoryProcessComponents(id);
      }
    }, [id])
  );

  const handlePressComments = (node) => {
    navigation.navigate('pages/ParticipatoryCommentScreen', { id, itemId: node.id });
  };

  const handlePublish = (node) => {
    setSelectedNode(node);
    router.push({
      pathname: "/pages/IdemToolsScreen",
      params: {id,
        itemId: node.id
      },  
    });
  };

  const handlePlayStop = (textToSpeak) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      const options = { onDone: () => setIsPlaying(false), language: "en-US" };
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);

  const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, "");

  const renderItem = ({ item }) => {
    const node = item.node;
    const translatedItem = translatedItems[node.id] || {};
    const simplifiedItem = simplifiedItems[node.id] || {};
    const title =
      simplifiedItem.simplifiedTitle ||
      translatedItem.translatedTitle ||
      removeHtmlTags(node?.title?.translations?.[0]?.text) ||
      "No title available";
    const description =
      simplifiedItem.simplifiedBody ||
      translatedItem.translatedBody ||
      removeHtmlTags(node?.body?.translations?.[0]?.text) ||
      "No description available";
    const commentCount = node?.comments?.length || 0;

    const detectedLanguage = detectLanguage(description);
    const language = languages.find(lang => lang.id === detectedLanguage);

    return (
      <View style={participatoryItemStyles.itemContainer}>
        <View style={participatoryItemStyles.itemHeader}>
          <Text style={participatoryItemStyles.itemTitle}>{title}</Text>
          {language && <Image source={{ uri: language.flag }} style={participatoryItemStyles.flagIcon} />}
        </View>
        <Text style={participatoryItemStyles.itemDescription}>{description}</Text>

        <View style={participatoryItemStyles.buttonRow}>
          <TouchableOpacity
            style={participatoryItemStyles.iconButton}
            onPress={() => handleTranslate(node.id, title, description, setTranslatedItems)}
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={participatoryItemStyles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(node.id, 'b1', description, setSimplifiedItems)}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(node.id, 'a2', description, setSimplifiedItems)}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(node.id, 'a1', description, setSimplifiedItems)}
            />
          </View>
          <TouchableOpacity
            style={participatoryItemStyles.iconButton}
            onPress={() => handlePlayStop(`${title}. ${description}`)}
          >
            <MaterialIcons
              name={isPlaying ? "stop-circle" : "play-circle"}
              size={38}
              color="black"
            />
          </TouchableOpacity>
        </View>

        <View style={participatoryItemStyles.divider} />

        <View style={participatoryItemStyles.footerContainer}>
          <TouchableOpacity onPress={() => handlePressComments(node)}>
            <Text style={participatoryItemStyles.commentButton}>Comments: {commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={participatoryItemStyles.publishButton} onPress={() => handlePublish(node)}>
            <Text style={participatoryItemStyles.publishButtonText}>Participate</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={participatoryItemStyles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={participatoryItemStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={participatoryItemStyles.backButton}>
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={participatoryItemStyles.headerTextContainer}>
          <Text style={participatoryItemStyles.headerTitle}>Let's Participate</Text>
        </View>
      </View>
      <FlatList
        data={localComponents[0]?.proposals?.edges || []}
        keyExtractor={(item) => item.node.id}
        renderItem={renderItem}
        contentContainerStyle={participatoryItemStyles.listContainer}
      />
      {(loading || isSimplifying || isTranslating) && (
        <View style={participatoryItemStyles.activityIndicatorOverlay}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
    </SafeAreaView>
  );
};

const participatoryItemStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colorTheme().background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: colorTheme().card,
    height: 45,
  },
  backButton: {
    width: 36,
    marginLeft: 10,
  },
  headerTextContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color:  colorTheme().text,
  },
  listContainer: {
    paddingVertical: 10,
  },
  activityIndicatorOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  itemContainer: {
    backgroundColor:  colorTheme().card,
    padding: 15,
    marginVertical: 8,
    borderRadius: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: "bold",
    flex: 1, // Ensure title text does not overflow
    color:  colorTheme().text,
  },
  flagIcon: {
    width: 24,
    height: 24,
    marginLeft: 10
  },
  itemDescription: {
    fontSize: 14,
    color:  colorTheme().partText,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: "transparent",
  },
  iconButton: {
    alignItems: "center",
    padding: 10,
  },
  buttonGroup: {
    flexDirection: "row",
    position: "relative",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginVertical: 10,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  commentButton: {
    color: "blue",
    fontSize: 16,
  },
  publishButton: {
    backgroundColor: "blue",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  publishButtonText: {
    color: "white",
    fontSize: 16,
  },
});

export default ParticipatoryItemScreen;
