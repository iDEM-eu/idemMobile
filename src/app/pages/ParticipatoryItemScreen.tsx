import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
  Button,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Stack, useLocalSearchParams, useNavigation } from "expo-router";
import useDecidimData from "@hooks/useDecidimData";
import { participatoryItemStyles } from "@styles/ParticipatoryItemStyles";
import FeatherIcon from "@expo/vector-icons/Feather";
import { MaterialIcons } from "@expo/vector-icons";
import CustomButtonComponent from "@/components/screen/CustomButtonComponent";
import a1Image from "@assets/iconLanguages/a1.png";
import a2Image from "@assets/iconLanguages/a2.png";
import b1Image from "@assets/iconLanguages/b1.png";
import uuid from "react-native-uuid";
import { franc } from "franc";
import * as Speech from "expo-speech";
import Colors from "@styles/Colors";

const ParticipatoryItemScreen = () => {
  const styles = participatoryItemStyles();
  const navigation = useNavigation<any>();
  const { id } = useLocalSearchParams();
  const {
    components,
    loading,
    error,
    getParticipatoryProcessComponents,
    updateComponentsInStorage,
  } = useDecidimData();
  const [modalVisible, setModalVisible] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [selectedNode, setSelectedNode] = useState(null);
  const [localComponents, setLocalComponents] = useState([]);
  const [translatedItems, setTranslatedItems] = useState({});
  const [simplifiedItems, setSimplifiedItems] = useState({});
  const [isMounted, setIsMounted] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTextToSpeak, setCurrentTextToSpeak] = useState("");
  const scrollViewRef = useRef(null);
  const scrollToEndRef = useRef(false);
  const [currentPosition, setCurrentPosition] = useState(0);

  const a1ImageUri = Image.resolveAssetSource(a1Image).uri;
  const a2ImageUri = Image.resolveAssetSource(a2Image).uri;
  const b1ImageUri = Image.resolveAssetSource(b1Image).uri;

  console.log("ParticipatoryItemScreen ID:", id);

  useEffect(() => {
    if (id && isMounted) {
      console.log("Fetching participatory process components for ID:", id);
      getParticipatoryProcessComponents(id);
    }
  }, [id, isMounted]);

  useEffect(() => {
    if (components.length > 0) {
      console.log(
        "Setting local components with fetched components:",
        components
      );
      setLocalComponents(components);
    }
  }, [components]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const removeHtmlTags = (text: any) => {
    return text.replace(/<\/?[^>]+(>|$)/g, "");
  };

  const translateText = async (text: any, languageFrom: any) => {
    try {
      text = removeHtmlTags(text);
      console.log("Translating text:", text, "Language:", languageFrom);

      const blockSize = 500;
      const textBlocks = [];

      // Split the text into blocks of less than 500 characters
      for (let i = 0; i < text.length; i += blockSize) {
        textBlocks.push(text.substring(i, i + blockSize));
      }

      const translatedBlocks = await Promise.all(
        textBlocks.map(async (block) => {
          const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${languageFrom}|en`;
          const response = await fetch(apiUrl);
          const data = await response.json();
          const translatedBlock = data.responseData.translatedText;
          console.log(
            `Translated block: "${block}" from ${languageFrom} to "${translatedBlock}"`
          );
          return translatedBlock;
        })
      );

      const translatedText = translatedBlocks.join(" ");
      console.log(`Reconstructed translated text: "${translatedText}"`);
      return translatedText;
    } catch (error) {
      console.error("Translation error:", error);
      return text; // Fallback to original text if translation fails
    }
  };

  const handleTranslate = async (id: any, title: any, body: any) => {
    setIsTranslating(true);
    const langCodeTitle = franc(title);
    const langCodeBody = franc(body);
    console.log("Detected language code for title:", langCodeTitle);
    console.log("Detected language code for body:", langCodeBody);

    const languageMapping = {
      cat: "ca",
      spa: "es",
      eng: "en",
      // Add other languages as necessary
    };

    const detectedLangTitle = languageMapping[langCodeTitle] || "en";
    const detectedLangBody = languageMapping[langCodeBody] || "en";

    try {
      const translatedTitle = await translateText(title, detectedLangTitle);
      const translatedBody = await translateText(body, detectedLangBody);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedBody,
        },
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSimplify = (id: any, level: any) => {
    setIsSimplifying(true);
    const simplifiedTextMap = {
      a1: "Simplified A1 text",
      a2: "Simplified A2 text",
      b1: "Simplified B1 text",
    };
    setSimplifiedItems((prev) => ({
      ...prev,
      [id]: {
        simplifiedTitle: `Simplified ${level} Title`,
        simplifiedBody: simplifiedTextMap[level] || "Simplified text",
      },
    }));
    setIsSimplifying(false);
  };

  const handleSpeechDone = () => {
    setIsPlaying(false);
  };

  const handleSpeechError = (error: any) => {
    console.error("Speech error:", error);
    setIsPlaying(false);
  };

  const handlePlayStop = (textToSpeak: any) => {
    setCurrentTextToSpeak(textToSpeak);
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      const options = {
        onDone: handleSpeechDone,
        onError: handleSpeechError,
        language: "en-US",
      };
      console.log("Speaking:", currentTextToSpeak);
      Speech.speak(currentTextToSpeak, options);
    } else {
      Speech.stop();
    }
  }, [isPlaying, currentTextToSpeak]);

  const handlePressComments = (node: any) => {
    console.log("Navigating to comments for node:", node.id);
    navigation.navigate("pages/ParticipatoryCommentScreen", {
      proposal: JSON.stringify(node),
    });
  };

  const handlePublish = (node: any) => {
    console.log("Publishing comment for node:", node.id);
    setSelectedNode(node);
    setModalVisible(true);
  };

  const handleSubmitComment = async () => {
    if (newComment.trim()) {
      console.log("Submitting new comment:", newComment);
      const newCommentObject = {
        body: newComment,
        id: uuid.v4().toString(),
        createdAt: new Date().toISOString(),
      };

      const updatedComments = [...selectedNode.comments, newCommentObject];
      console.log(
        "Updated comments:",
        JSON.stringify(updatedComments, null, 2)
      );

      const updatedNode = {
        ...selectedNode,
        comments: updatedComments,
      };

      console.log("Updated node:", JSON.stringify(updatedNode, null, 2));

      // Update the local state immediately
      setLocalComponents((prevComponents: any) =>
        prevComponents.map((component: any) =>
          component.proposals.edges.some(
            (edge: any) => edge.node.id === selectedNode.id
          )
            ? {
                ...component,
                proposals: {
                  ...component.proposals,
                  edges: component.proposals.edges.map((edge: any) =>
                    edge.node.id === selectedNode.id
                      ? { ...edge, node: updatedNode }
                      : edge
                  ),
                },
              }
            : component
        )
      );

      console.log(
        "Updated local components:",
        JSON.stringify(localComponents, null, 2)
      );

      // Update AsyncStorage with the new comment
      await updateComponentsInStorage(updatedNode, id);

      setNewComment("");
      setModalVisible(false);
    } else {
      console.log("New comment is empty, not submitting.");
    }
  };

  const renderItem = ({ item }: any) => {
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

    return (
      <View style={styles.itemContainer}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemDescription}>{description}</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handleTranslate(node.id, title, description)}
          >
            <MaterialIcons name="translate" size={38} color="black" />
          </TouchableOpacity>
          <View style={styles.buttonGroup}>
            <CustomButtonComponent
              iconUri={b1ImageUri}
              onPress={() => handleSimplify(node.id, "b1")}
            />
            <CustomButtonComponent
              iconUri={a2ImageUri}
              onPress={() => handleSimplify(node.id, "a2")}
            />
            <CustomButtonComponent
              iconUri={a1ImageUri}
              onPress={() => handleSimplify(node.id, "a1")}
            />
          </View>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handlePlayStop(`${title}. ${description}`)}
          >
            <MaterialIcons
              name={isPlaying ? "stop-circle" : "play-circle"}
              size={38}
              color="black"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        <View style={styles.footerContainer}>
          <TouchableOpacity onPress={() => handlePressComments(node)}>
            <Text style={styles.commentButton}>Comments: {commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.publishButton}
            onPress={() => handlePublish(node)}
          >
            <Text style={styles.publishButtonText}>Publish</Text>
          </TouchableOpacity>
        </View>
        {(isTranslating || isSimplifying) && (
          <View style={styles.activityIndicatorContainer}>
            <ActivityIndicator size="small" color={Colors.lightBlue} />
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <FeatherIcon name="chevron-left" size={36} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Let's Participate</Text>
        </View>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color={Colors.lightBlue} />
      ) : error ? (
        <Text>Error loading data</Text>
      ) : (
        <FlatList
          data={localComponents[0]?.proposals?.edges || []}
          keyExtractor={(item) => item.node.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TextInput
              style={styles.textInput}
              placeholder="Enter your comment"
              placeholderTextColor={Colors.grey}
              value={newComment}
              onChangeText={setNewComment}
            />
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} />
              <Button title="Submit" onPress={handleSubmitComment} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};


export default ParticipatoryItemScreen;
