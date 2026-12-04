import React, { useEffect, useState } from "react";
import { gql, ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePlatformContext } from "@context/PlatformContextProvider";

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
      endDate
      components(filter: { type: "Proposals" }) {
        id
        __typename
      }
    }
  }
`;


// Query WITH comments
const GET_PARTICIPATORY_PROCESS_COMPONENTS_WITH_COMMENTS = gql`
  query GetParticipatoryProcessComponentsWithComments($id: ID!, $first: Int!, $after: String) {
    participatoryProcess(id: $id) {
      components(filter: { type: "Proposals" }) {
        __typename
        id
        ... on Proposals {
          proposals(first: $first, after: $after, order: { voteCount: "desc" }) {
            pageInfo { hasNextPage endCursor }
            edges {
              node {
                id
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

// Query WITHOUT comments
const GET_PARTICIPATORY_PROCESS_COMPONENTS_NO_COMMENTS = gql`
  query GetParticipatoryProcessComponentsNoComments($id: ID!, $first: Int!, $after: String) {
    participatoryProcess(id: $id) {
      components(filter: { type: "Proposals" }) {
        __typename
        id
        ... on Proposals {
          proposals(first: $first, after: $after, order: { voteCount: "desc" }) {
            pageInfo { hasNextPage endCursor }
            edges {
              node {
                id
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
              }
            }
          }
        }
      }
    }
  }
`;


const PROPOSAL_PAGE_SIZE = 50;
const IGNORE_BOLOGNA_END_DATE = true;
let decidimRequestSequence = 0;

const diagnoseDecidimConnection = (endpoint: string, requestId: string) => {
  const startedAt = Date.now();
  const request = new XMLHttpRequest();
  request.open('POST', endpoint);
  request.setRequestHeader('Content-Type', 'application/json');
  request.timeout = 15000;
  request.onload = () => {
    console.log('[DecidimNetworkProbe] HTTP response', {
      requestId, endpoint, status: request.status, elapsedMs: Date.now() - startedAt,
    });
  };
  const logFailure = (reason: string) => {
    // React Native stores the native transport error here; fetch discards it.
    const nativeError = (request as any)._response;
    console.error('[DecidimNetworkProbe] Failed', {
      requestId, endpoint, reason, elapsedMs: Date.now() - startedAt,
      nativeError: typeof nativeError === 'string' ? nativeError.slice(0, 1500) : undefined,
    });
  };
  request.onerror = () => logFailure('network');
  request.ontimeout = () => logFailure('timeout');
  request.send(JSON.stringify({ query: 'query { __typename }' }));
};

const fetchPaginatedComponents = async (client, query, id, initialComponents = null, requestId = 'untracked') => {
  const fetchPage = async (after = null) => {
    console.log('[DecidimRequest] Page request', {
      requestId, processId: id, after, first: PROPOSAL_PAGE_SIZE,
      operation: query.definitions[0]?.name?.value,
    });
    const { data, errors } = await client.query({
      query,
      variables: { id, first: PROPOSAL_PAGE_SIZE, after },
      fetchPolicy: 'no-cache',
      errorPolicy: 'all',
    });
    const fatalError = errors?.find((error) =>
      error.extensions?.code !== 'UNAUTHORIZED_OBJECT_ERROR' ||
      !error.path?.includes('proposals') ||
      error.path?.[error.path.length - 1] !== 'node'
    );
    if (fatalError) throw new Error(fatalError.message);
    if (errors?.length) {
      console.warn('[DecidimPagination] Skipping inaccessible proposals', { requestId, processId: id, count: errors.length });
    }
    const pageComponents = data?.participatoryProcess?.components;
    if (!Array.isArray(pageComponents)) {
      throw new Error(`Missing components for process ${id}`);
    }
    return pageComponents;
  };

  const firstComponents = initialComponents ?? await fetchPage();
  const completedComponents = [];
  for (const component of firstComponents.filter(Boolean)) {
    if (!component.proposals) {
      completedComponents.push(component);
      continue;
    }
    let connection = component.proposals;
    const edges = [];
    const seenIds = new Set();
    const seenCursors = new Set();
    let pages = 0;
    while (true) {
      pages += 1;
      for (const edge of connection.edges || []) {
        if (edge?.node && !seenIds.has(edge.node.id)) {
          seenIds.add(edge.node.id);
          edges.push(edge);
        }
      }
      console.log('[DecidimPagination] Page loaded', {
        requestId,
        processId: id,
        componentId: component.id,
        page: pages,
        proposals: edges.length,
        hasNextPage: connection.pageInfo?.hasNextPage,
      });
      if (!connection.pageInfo?.hasNextPage) break;
      const cursor = connection.pageInfo.endCursor;
      if (!cursor || seenCursors.has(cursor)) {
        throw new Error(`Invalid proposal pagination cursor for component ${component.id}`);
      }
      seenCursors.add(cursor);
      const nextComponents = await fetchPage(cursor);
      connection = nextComponents.find((next) => next?.id === component.id)?.proposals;
      if (!connection) {
        throw new Error(`Missing proposal page for component ${component.id}`);
      }
    }
    completedComponents.push({
      ...component,
      proposals: { ...connection, edges },
    });
    console.log('[DecidimPagination]', { requestId, processId: id, componentId: component.id, pages, proposals: edges.length });
  }
  return completedComponents;
};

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

const resolveEndpoint = (platformLabel?: string | null, platformUrl?: string | null) => {
  if (platformLabel?.toLowerCase().includes("bologna") || platformUrl?.includes("voca.city")) {
    return "https://idem.it.participer.voca.city/api/";
  }
  return "https://www.decidim.barcelona/api/";
};

const useDecidimData = () => {
  const { selectedPlatform } = usePlatformContext();
  const platformKey = (selectedPlatform?.url || "default").replace(/[^a-z0-9]/gi, "_");
  const [processes, setProcesses] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePlatformKey, setActivePlatformKey] = useState(platformKey);
  const isFetchingComponents = React.useRef(false);

  // Reset cached state when platform changes
  useEffect(() => {
    if (platformKey !== activePlatformKey) {
      setActivePlatformKey(platformKey);
      setProcesses([]);
      setProposals([]);
      setComponents([]);
    }
  }, [platformKey, activePlatformKey]);

  const processesStorageKey = `translatedProcesses_${platformKey}`;
  const componentsStorageKey = (id: any) => `components_${platformKey}_${id}`;

  const client = React.useMemo(
    () =>
      new ApolloClient({
        link: new HttpLink({ uri: resolveEndpoint(selectedPlatform?.label, selectedPlatform?.url) }),
        cache: new InMemoryCache(),
      }),
    [selectedPlatform?.label, selectedPlatform?.url]
  );
  const getParticipatoryProcesses = async (locale) => {
    const requestId = `decidim-${++decidimRequestSequence}`;
    const startedAt = Date.now();
    const endpoint = resolveEndpoint(selectedPlatform?.label, selectedPlatform?.url);
    console.log('[DecidimProcessList] Start', { requestId, endpoint });
    setLoading(true);
    setError(null);
  
    try {
      const { data } = await client.query({
        query: GET_PARTICIPATORY_PROCESSES,
        fetchPolicy: 'no-cache',
      });
      console.log('[DecidimProcessList] Response', {
        requestId, endpoint, elapsedMs: Date.now() - startedAt,
        processes: data?.participatoryProcesses?.length,
      });
  
      if (!data || !data.participatoryProcesses) {
        throw new Error("No participatory processes found.");
      }
  
      const today = new Date().toISOString().split("T")[0];
  
      data.participatoryProcesses.forEach((process) => {
        const title = process.title.translations.find((t) => t.locale === locale)?.text;
        if (title?.toLowerCase().includes("pla calor")) {
          console.log("👉 Checking 'Pla Calor' process:", process);
        }
      });
  
      const processesWithProposals = data.participatoryProcesses.filter(
        (process) =>
          Array.isArray(process.components) &&
          process.components.some(
            (component) =>
              component?.__typename === "Proposals"
          )
      );
      const now = new Date();

      const ignoreEndDate = IGNORE_BOLOGNA_END_DATE &&
        resolveEndpoint(selectedPlatform?.label, selectedPlatform?.url) ===
          'https://idem.it.participer.voca.city/api/';
      const filteredProcesses = processesWithProposals.filter((process) => {
        if (ignoreEndDate) return true;
        if (!process?.endDate) return false;
        const endDate = new Date(process.endDate);
        return endDate > now;
      });
      console.log('[Decidim] Process list loaded; proposals load when opened', {
        processes: filteredProcesses.length,
        ignoreBolognaEndDate: ignoreEndDate,
      });
      //const filteredProcesses = processesWithProposals.filter(
      //  (process) => process?.endDate && process.endDate >= today
      //);
  
      filteredProcesses.forEach((process) => {
        const title = process.title.translations.find((t) => t.locale === locale)?.text;
        if (title?.toLowerCase().includes("pla calor")) {
          console.log("🚨 'Pla Calor' is still included after filtering:", process);
        }
      });
  
      const storedProcesses = await AsyncStorage.getItem(processesStorageKey);
      const parsedStoredProcesses = storedProcesses
        ? JSON.parse(storedProcesses)
        : [];
  
      setProposals([]);
  
      const translatedProcesses = await Promise.all(
        filteredProcesses.map(async (process) => {
          if (!process?.title || !process?.shortDescription) {
            return null;
          }
  
          const existingProcess = parsedStoredProcesses.find(
            (p) => p.id === process.id
          );
  
          if (existingProcess) {
            return { ...existingProcess, ...process };
          }
  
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
  
      const validTranslatedProcesses = translatedProcesses.filter(Boolean);
  
      await AsyncStorage.setItem(processesStorageKey, JSON.stringify(parsedStoredProcesses));
  
      setProcesses(validTranslatedProcesses);
      // Temporary debugging step:
      data.participatoryProcesses.forEach(process => {
        const titleTranslations = process.title.translations || [];
        const hasPlaCalor = titleTranslations.some(
          t => t.text && t.text.includes('Pla Calor')
        );
      
        if (hasPlaCalor) {
          console.log("🚨 Detailed Pla Calor components:", JSON.stringify(process.components, null, 2));
        }
      });
      

    } catch (error: any) {
      console.error('[DecidimProcessList] Failed', {
        requestId, endpoint, elapsedMs: Date.now() - startedAt,
        message: error?.message,
        networkError: error?.networkError?.message,
        status: error?.networkError?.statusCode,
        cause: error?.networkError?.cause?.message,
      });
      console.error("Error fetching participatory processes:", error);
      if (__DEV__ && error?.networkError && !error.networkError.statusCode) {
        try {
          diagnoseDecidimConnection(endpoint, requestId);
        } catch (probeError) {
          console.warn('[DecidimNetworkProbe] Could not start', probeError);
        }
      }
      setError(error);
    } finally {
      setLoading(false);
    }
  };
  const getParticipatoryProcessComponents = async (id: any, force?: boolean) => {
    const requestId = `decidim-${++decidimRequestSequence}`;
    const startedAt = Date.now();
    const endpoint = resolveEndpoint(selectedPlatform?.label, selectedPlatform?.url);
    if (isFetchingComponents.current && !force) {
      console.log('[DecidimRequest] Skipped: fetch already running', { requestId, processId: id, endpoint });
      return;
    }
    console.log('[DecidimRequest] Start', { requestId, processId: id, endpoint, force: !!force });
    setError(null);
  
    try {
      const storedComponents = await AsyncStorage.getItem(componentsStorageKey(id));
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
      console.log('[DecidimRequest] Cache', {
        requestId,
        processId: id,
        cachedComponents: parsedStoredComponents.length,
        displayed: parsedStoredComponents.length > 0 && !force,
        serverRefresh: true,
      });

      const fetchFromServer = async () => {
        isFetchingComponents.current = true;
        console.log('🌐 Fetching components from server for ID:', id);

        let comps;
        let commentsIncluded = true;
        try {
          comps = await fetchPaginatedComponents(client, GET_PARTICIPATORY_PROCESS_COMPONENTS_WITH_COMMENTS, id, null, requestId);
          console.log('✅ Fetched with comments');
        } catch (err) {
          commentsIncluded = false;
          console.warn('[DecidimRequest] Retrying without comments', { requestId, processId: id });
          console.warn('⚠️ Failed to fetch with comments. Retrying without comments.', err);
          comps = await fetchPaginatedComponents(client, GET_PARTICIPATORY_PROCESS_COMPONENTS_NO_COMMENTS, id, null, requestId);
          console.log('✅ Fetched without comments');
        }

        setComponents(comps);
        console.log('[DecidimRequest] Live data applied', {
          requestId,
          processId: id,
          endpoint,
          elapsedMs: Date.now() - startedAt,
          commentsIncluded,
          components: comps.map((component) => ({
            id: component.id,
            proposals: component.proposals?.edges?.length || 0,
            comments: (component.proposals?.edges || []).reduce(
              (total, edge) => total + (edge?.node?.comments?.length || 0), 0
            ),
          })),
        });
        setProposals(comps.flatMap((component) =>
          (component.proposals?.edges || []).map((edge) => edge.node).filter(Boolean)
        ));
        await AsyncStorage.setItem(componentsStorageKey(id), JSON.stringify(comps));
        isFetchingComponents.current = false;
      };

      if (parsedStoredComponents.length > 0 && !force) {
        // Use cache immediately; refresh silently
        setComponents(parsedStoredComponents);
        setLoading(false);
        await fetchFromServer();
      } else {
        setLoading(true);
        await fetchFromServer();
        setLoading(false);
      }
    } catch (error: any) {
      console.error('[DecidimRequest] Failed', {
        requestId,
        processId: id,
        endpoint,
        elapsedMs: Date.now() - startedAt,
        message: error?.message,
        status: error?.networkError?.statusCode,
      });
      console.error('❌ Error fetching participatory process components:', error);
      setError(error);
    } finally {
      setLoading(false);
      isFetchingComponents.current = false;
    }
  };
  
  
  
  
  const updateComponentsInStorage = async (updatedNode, processId) => {
    try {
      console.log('Updating storage for processId:', processId);
  
      const storedComponents = await AsyncStorage.getItem(componentsStorageKey(processId));
      console.log('Stored components raw data:', storedComponents);
  
      const parsedStoredComponents = storedComponents ? JSON.parse(storedComponents) : [];
      console.log('Parsed stored components:', parsedStoredComponents);
      console.log('Number of components before update:', parsedStoredComponents.length);
  
      const updatedComponents = parsedStoredComponents.map(component => {
        const matchingEdges = component?.proposals?.edges?.filter(
          edge => edge?.node?.id === updatedNode.id
        ) || [];
  
        if (matchingEdges.length > 0) {
          const updatedProposals = component.proposals.edges.map(edge =>
            edge?.node?.id === updatedNode.id
              ? { ...edge, node: updatedNode }
              : edge
          );
  
          const beforeCount = matchingEdges[0]?.node?.comments?.length || 0;
          console.log(
            'Number of comments in matching edge before update:',
            beforeCount
          );
          console.log(
            'Number of comments in updated node:',
            (updatedNode.comments || []).length
          );
  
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
  
      await AsyncStorage.setItem(componentsStorageKey(processId), JSON.stringify(updatedComponents));
  
      const verifyStoredComponents = await AsyncStorage.getItem(componentsStorageKey(processId));
      const parsedVerifyStoredComponents = verifyStoredComponents ? JSON.parse(verifyStoredComponents) : [];
      console.log('Number of components after update:', parsedVerifyStoredComponents.length);
  
      const matchingEdgesAfterUpdate = parsedVerifyStoredComponents.flatMap(component =>
        component?.proposals?.edges?.filter(edge => edge?.node?.id === updatedNode.id) || []
      );
  
      if (matchingEdgesAfterUpdate.length > 0) {
        const afterCount = matchingEdgesAfterUpdate[0]?.node?.comments?.length || 0;
        console.log(
          'Number of comments in matching edge after update:',
          afterCount
        );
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
