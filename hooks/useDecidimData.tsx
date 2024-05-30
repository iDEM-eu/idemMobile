import { useState, useEffect } from 'react';
import { gql, useApolloClient } from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const translateText = async (text, languageFrom) => {
  try {
    // Uncomment the translation service when you have an account
    // const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(languageFrom)}|en`;
    // const response = await fetch(apiUrl);
    // const data = await response.json();
    // const translatedText = decodeURIComponent(data.responseData.translatedText); // Decode the translated text
    // console.log(`Translated "${text}" from ${languageFrom} to "${translatedText}"`);
    // return translatedText;
    return text;
  } catch (error) {
    console.error('Translation error:', error);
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

      const today = new Date().toISOString().split('T')[0];
      const filteredProcesses = data.participatoryProcesses.filter(process => process.endDate >= today);
      console.log('Filtered processes:', JSON.stringify(filteredProcesses, null, 2));

      const storedProcesses = await AsyncStorage.getItem('translatedProcesses');
      const parsedStoredProcesses = storedProcesses ? JSON.parse(storedProcesses) : [];
      console.log('Stored processes:', JSON.stringify(parsedStoredProcesses, null, 2));

      const translatedProcesses = await Promise.all(filteredProcesses.map(async (process) => {
        const existingProcess = parsedStoredProcesses.find(p => p.id === process.id);

        if (existingProcess) {
          console.log(`Process with ID ${process.id} already exists in storage.`);
          return existingProcess;
        }

        console.log(`Translating process with ID ${process.id}`);

        const titleTranslation = process.title.translations.find(t => t.locale === locale);
        const shortDescriptionTranslation = process.shortDescription.translations.find(t => t.locale === locale);

        const translatedTitle = titleTranslation ? await translateText(titleTranslation.text, locale) : 'No title available';
        const translatedShortDescription = shortDescriptionTranslation ? await translateText(shortDescriptionTranslation.text, locale) : 'No description available';

        const translatedProcess = {
          ...process,
          translatedTitle,
          translatedShortDescription,
        };

        console.log(`Adding translated process with ID ${process.id} to storage.`);
        parsedStoredProcesses.push(translatedProcess);
        return translatedProcess;
      }));

      console.log('Updated translated processes:', JSON.stringify(translatedProcesses, null, 2));
      await AsyncStorage.setItem('translatedProcesses', JSON.stringify(parsedStoredProcesses));

      setProcesses(translatedProcesses);
    } catch (error) {
      console.error('Error fetching participatory processes:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const getParticipatoryProcessComponents = async (id) => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Fetch data from AsyncStorage
      const storedData = await AsyncStorage.getItem('participatoryProcesses');
      let processes = storedData ? JSON.parse(storedData) : [];

      // Find the existing process in AsyncStorage
      let existingProcess = processes.find(process => process.id === id);
      let existingComponents = existingProcess ? existingProcess.components : [];

      if (existingComponents.length > 0) {
        console.log('Using components from AsyncStorage for ID:', id);
        setComponents(existingComponents);
        setLoading(false);
        return;
      }

      // Step 2: Fetch data from the server
      const { data } = await client.query({
        query: GET_PARTICIPATORY_PROCESS_COMPONENTS,
        variables: { id },
      });

      const newComponents = data.participatoryProcess.components;

      // Step 3: Compare data and find new items
      let hasNewItems = false;
      const updatedComponents = newComponents.map(newComponent => {
        const existingComponent = existingComponents.find(component => component.id === newComponent.id);

        if (existingComponent) {
          const newEdges = newComponent.proposals.edges.filter(newEdge =>
            !existingComponent.proposals.edges.some(edge => edge.node.id === newEdge.node.id)
          );

          if (newEdges.length > 0) {
            hasNewItems = true;
            return {
              ...existingComponent,
              proposals: {
                ...existingComponent.proposals,
                edges: [...existingComponent.proposals.edges, ...newEdges],
              },
            };
          }

          return existingComponent;
        } else {
          hasNewItems = true;
          return newComponent;
        }
      });

      // Step 4: Update AsyncStorage if there are new items
      if (hasNewItems) {
        if (existingProcess) {
          existingProcess.components = updatedComponents;
        } else {
          processes.push({ id, components: updatedComponents });
        }

        await AsyncStorage.setItem('participatoryProcesses', JSON.stringify(processes));
        console.log('Updated AsyncStorage with new items:', JSON.stringify(processes, null, 2));
      }

      // Set components to the state, prefer AsyncStorage data
      setComponents(updatedComponents.length > 0 ? updatedComponents : existingComponents);
    } catch (error) {
      console.error('Error fetching participatory process components:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const updateComponentsInStorage = async (updatedNode, processId) => {
    try {
      const storedData = await AsyncStorage.getItem('participatoryProcesses');
      let processes = storedData ? JSON.parse(storedData) : [];

      processes = processes.map(process =>
        process.id === processId
          ? {
              ...process,
              components: process.components.map(component =>
                component.proposals.edges.some(edge => edge.node.id === updatedNode.id)
                  ? {
                      ...component,
                      proposals: {
                        ...component.proposals,
                        edges: component.proposals.edges.map(edge =>
                          edge.node.id === updatedNode.id
                            ? { ...edge, node: updatedNode }
                            : edge
                        ),
                      },
                    }
                  : component
              ),
            }
          : process
      );

      await AsyncStorage.setItem('participatoryProcesses', JSON.stringify(processes));
      console.log('Updated AsyncStorage with new comment:', JSON.stringify(processes, null, 2));
    } catch (error) {
      console.error('Error updating storage with new comment:', error);
    }
  };

  return {
    processes,
    components,
    loading,
    error,
    getParticipatoryProcesses,
    getParticipatoryProcessComponents,
    updateComponentsInStorage, // Expose this function for manual updates
  };
};

export default useDecidimData;



