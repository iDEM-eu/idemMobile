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
      # Add any additional fields here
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

  const getParticipatoryProcesses = async (locale: any) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await client.query({
        query: GET_PARTICIPATORY_PROCESSES,
      });

      const today = new Date().toISOString().split('T')[0];
      const filteredProcesses = data.participatoryProcesses.filter(process => process.endDate >= today);
     // console.log('Filtered processes:', filteredProcesses);

      const storedProcesses = await AsyncStorage.getItem('translatedProcesses');
      const parsedStoredProcesses = storedProcesses ? JSON.parse(storedProcesses) : [];
      //console.log('Stored processes:', parsedStoredProcesses);

      const translatedProcesses = await Promise.all(
        filteredProcesses.map(async (process: any) => {
          const existingProcess = parsedStoredProcesses.find(
            (p: any) => p.id === process.id
          );

          if (existingProcess) {
            console.log(
              `Process with ID ${process.id} already exists in storage.`
            );
            return existingProcess;
          }

          console.log(`Translating process with ID ${process.id}`);

          const titleTranslation = process.title.translations.find(
            (t: any) => t.locale === locale
          );
          const shortDescriptionTranslation =
            process.shortDescription.translations.find(
              (t: any) => t.locale === locale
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

          console.log(
            `Adding translated process with ID ${process.id} to storage.`
          );
          parsedStoredProcesses.push(translatedProcess);
          return translatedProcess;
        })
      );

     // console.log('Updated translated processes:', translatedProcesses);
      await AsyncStorage.setItem('translatedProcesses', JSON.stringify(parsedStoredProcesses));

      setProcesses(translatedProcesses);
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
      console.log('***************  ' + id) ;
      const storedComponents = await AsyncStorage.getItem(`components_${id}`);
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
  
      if (parsedStoredComponents.length > 0) {
        console.log('Using stored components from AsyncStorage:', parsedStoredComponents);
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
      const storedComponents = await AsyncStorage.getItem(`components_${processId}`);
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
  
      console.log('Stored Components before update:', JSON.stringify(parsedStoredComponents, null, 2));
  
      const updatedComponents = parsedStoredComponents.map(component => {
        if (component.proposals.edges.some(edge => edge.node.id === updatedNode.id)) {
          const updatedProposals = component.proposals.edges.map(edge => 
            edge.node.id === updatedNode.id
              ? { ...edge, node: updatedNode }
              : edge
          );
          console.log('Updated Proposals:', JSON.stringify(updatedProposals, null, 2));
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
  
      await AsyncStorage.setItem(`components_${processId}`, JSON.stringify(updatedComponents));
      console.log('Updated Components in Storage:', JSON.stringify(updatedComponents, null, 2));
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
