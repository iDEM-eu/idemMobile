import { useState } from "react";
import { gql, useApolloClient } from "@apollo/client";
import AsyncStorage from "@react-native-async-storage/async-storage";

const GET_PARTICIPATORY_PROCESSES = gql`
  query GetParticipatoryProcesses {
participatoryProcesses {
      id
      title {
        translations {
          locale
          text
        }
      }
      shortDescription {
        translations {
          text
          locale
        }
      }
      description {
        translations {
          text
          locale
        }
      }
      localArea {
        translations {
          text
          locale
        }
      }
      endDate
      components(filter: { type: "Proposals" }) {
        id
        ... on Proposals {
          proposals {
            edges {
              node {
                id
              }
            }
          }
        }
      }
    }
  }
`;



const GET_PARTICIPATORY_PROCESS_COMPONENTS = gql`
  query GetParticipatoryProcessComponents($id: ID!) {
    participatoryProcess(id: $id) {
      components(filter: { type: "Proposals" }) {
        id
        ... on Proposals {
          proposals(order: { voteCount: "desc" }) {
            pageInfo {
              endCursor
              startCursor
              hasPreviousPage
              hasNextPage
            }
            edges {
              node {
                title {
                  translations {
                    text
                    locale
                  }
                }
                body {
                  translations {
                    text
                    locale
                  }
                }
                id
                comments {
                  body
                  id
                  createdAt
                }
              }
            }
          }
        }
      }
    }
  }
`;

const translateText = async (text: any, languageFrom: any) => {
  try {
    // const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(languageFrom)}|en`;
    // const response = await fetch(apiUrl);
    // const data = await response.json();
    // const translatedText = decodeURIComponent(data.responseData.translatedText); // Decode the translated text
    // console.log(`Translated "${text}" from ${languageFrom} to "${translatedText}"`);
    // return translatedText;
    return text;
  } catch (error) {
    console.error("Translation error:", error);
    return text; // Fallback to original text if translation fails
  }
};

const useDecidimData = () => {
  const client = useApolloClient();
  const [processes, setProcesses] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getParticipatoryProcesses = async (locale) => {
  setLoading(true);
  setError(null);

  try {
    const { data } = await client.query({
      query: GET_PARTICIPATORY_PROCESSES,
    });

    if (!data || !data.participatoryProcesses) {
      throw new Error("No participatory processes found.");
    }

    const today = new Date().toISOString().split("T")[0];

    // ✅ Ensure components exist before accessing properties
    const processesWithProposals = data.participatoryProcesses.filter(
      (process) =>
        process?.components?.some(
          (component) =>
            component?.__typename === "Proposals" &&
            component?.proposals?.edges?.length > 0
        )
    );

    console.log("Processes with Proposals:", processesWithProposals);

    // ✅ Ensure endDate exists and is valid before filtering
    const filteredProcesses = processesWithProposals.filter(
      (process) => process?.endDate && process.endDate >= today
    );

    console.log("Filtered Processes:", filteredProcesses);

    const storedProcesses = await AsyncStorage.getItem("translatedProcesses");
    const parsedStoredProcesses = storedProcesses
      ? JSON.parse(storedProcesses)
      : [];
    console.log("Stored processes:", parsedStoredProcesses);

    const translatedProcesses = await Promise.all(
      filteredProcesses.map(async (process) => {
        if (!process || !process.title || !process.shortDescription) {
          console.warn("Skipping process due to missing fields:", process);
          return null; // Skip if essential data is missing
        }

        const existingProcess = parsedStoredProcesses.find(
          (p) => p.id === process.id
        );

        if (existingProcess) {
          return existingProcess;
        }

        // ✅ Ensure translations exist before accessing
        const titleTranslation = process.title.translations?.find(
          (t) => t.locale === locale
        );
        const shortDescriptionTranslation =
          process.shortDescription.translations?.find(
            (t) => t.locale === locale
          );

        const translatedTitle = titleTranslation
          ? await translateText(titleTranslation.text, locale)
          : "No title available";
        const translatedShortDescription = shortDescriptionTranslation
          ? await translateText(shortDescriptionTranslation.text, locale)
          : "No description available";

        const translatedProcess = {
          ...process,
          translatedTitle,
          translatedShortDescription,
        };

        parsedStoredProcesses.push(translatedProcess);
        return translatedProcess;
      })
    );

    // Remove any `null` values from processes
    const validTranslatedProcesses = translatedProcesses.filter(Boolean);

    await AsyncStorage.setItem(
      "translatedProcesses",
      JSON.stringify(parsedStoredProcesses)
    );

    setProcesses(validTranslatedProcesses);
  } catch (error) {
    console.error("Error fetching participatory processes:", error);
    setError(error);
  } finally {
    setLoading(false);
  }
};



  const getParticipatoryProcessComponents = async (id: any) => {
    setLoading(true);
    setError(null);
  
    try {
     // console.log('***************  ' + id) ;
      const storedComponents = await AsyncStorage.getItem(`components_${id}`);
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
  
      if (parsedStoredComponents.length > 0) {
       // console.log('Using stored components from AsyncStorage:', parsedStoredComponents);
        setComponents(parsedStoredComponents);
      } else {
        console.log('Fetching components from server for ID:', id);
        const { data } = await client.query({
          query: GET_PARTICIPATORY_PROCESS_COMPONENTS,
          variables: { id },
        });
  
        console.log('Fetched components from server:', data.participatoryProcess.components);
        setComponents(data.participatoryProcess.components);
        await AsyncStorage.setItem(`components_${id}`, JSON.stringify(data.participatoryProcess.components));
      }
    } catch (error) {
      console.error("Error fetching participatory process components:", error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };
  
  
  const updateComponentsInStorage = async (updatedNode, processId) => {
    try {
      console.log('Updating storage for processId:', processId);
  
      // Retrieve the stored components
      const storedComponents = await AsyncStorage.getItem(`components_${processId}`);
      console.log('Stored components raw data:', storedComponents);
  
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
      console.log('Parsed stored components:', parsedStoredComponents);
  
      console.log('Number of components before update:', parsedStoredComponents.length);
  
      // Update the components
      const updatedComponents = parsedStoredComponents.map(component => {
        const matchingEdges = component.proposals.edges.filter(edge => edge.node.id === updatedNode.id);
        if (matchingEdges.length > 0) {
          const updatedProposals = component.proposals.edges.map(edge =>
            edge.node.id === updatedNode.id
              ? { ...edge, node: updatedNode }
              : edge
          );
  
          console.log('Number of comments in matching edge before update:', matchingEdges[0].node.comments.length);
          console.log('Number of comments in updated node:', updatedNode.comments.length);
  
          return {
            ...component,
            proposals: {
              ...component.proposals,
              edges: updatedProposals,
            },
          };
        }
        return component;
      });
  
      console.log('Updated components:', updatedComponents);
  
      // Store the updated components
      await AsyncStorage.setItem(`components_${processId}`, JSON.stringify(updatedComponents));
  
      // Verify that the data is stored correctly
      const verifyStoredComponents = await AsyncStorage.getItem(`components_${processId}`);
      const parsedVerifyStoredComponents = verifyStoredComponents ? JSON.parse(verifyStoredComponents) : [];
      console.log('Number of components after update:', parsedVerifyStoredComponents.length);
  
      // Log the number of comments in the updated node after storage
      const matchingEdgesAfterUpdate = parsedVerifyStoredComponents.flatMap(component =>
        component.proposals.edges.filter(edge => edge.node.id === updatedNode.id)
      );
      if (matchingEdgesAfterUpdate.length > 0) {
        console.log('Number of comments in matching edge after update:', matchingEdgesAfterUpdate[0].node.comments.length);
      } else {
        console.log('No matching edges found after update');
      }
    } catch (error) {
      console.error('Error updating components in storage:', error);
    }
  };
  
  return {
    processes,
    components,
    loading,
    error,
    getParticipatoryProcesses,
    getParticipatoryProcessComponents,
    updateComponentsInStorage
  };
};

export default useDecidimData;
