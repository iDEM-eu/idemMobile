/*import { useApolloClient, gql } from '@apollo/client';

export const useDecidimData = () => {
  const client = useApolloClient();

  const getParticipatoryProcesses = async (publishedSince, locale) => {
    const query = gql`
      query GetParticipatoryProcesses($publishedSince: String!, $locale: String!) {
        participatoryProcesses {
            id
            title {
              translations {
                text
                locale
              }
            }
          }
      }
    `;
    return await client.query({
      query,
      variables: { publishedSince, locale },
    });
  };

  const getComponent = async (id, locale) => {
    const query = gql`
      query GetComponent($id: ID!, $locale: String!) {
        component(id: $id) {
          id
          name {
            translation(locale: $locale)
          }
          ... on Proposals {
            proposals(order: {endorsementCount: "desc"}, first: 2) {
              edges {
                node {
                  id
                  endorsements {
                    name
                  }
                }
              }
            }
          }
    
        }
      }
    `;
    return await client.query({
      query,
      variables: { id, locale },
    });
  };

  const getPosts = async (componentId, locale, first = 10, order = 'DESC') => {
    const query = gql`
      query GetPosts($componentId: ID!, $locale: String!, $first: Int!, $order: String!) {
        component(id: $componentId) {
          id
          ... on Blogs {
            posts(first: $first, order: { createdAt: $order }) {
              edges {
                node {
                  id
                  title {
                    translation(locale: $locale)
                  }
                  body {
                    translation(locale: $locale)
                  }
                }
              }
            }
          }
        }
      }
    `;
    try {
      const result = await client.query({
        query,
        variables: { componentId, locale, first, order },
      });
      return result.data.component?.posts?.edges;
    } catch (error) {
      console.error('GraphQL Error:', error);
      throw error;  // Rethrow or handle error as needed
    }
  };
  return {
    getParticipatoryProcesses,
    getComponent,
    getPosts
  };
};
*/
// src/hooks/useDecidimData.ts
import { useQuery, gql } from '@apollo/client';

const GET_PARTICIPATORY_PROCESSES = gql`
  query GetParticipatoryProcesses {
    participatoryProcesses {
      id
      title {
        translations {
          text
          locale
        }
      }
    }
  }
`;

export const useDecidimData = () => {
  const { loading, error, data } = useQuery(GET_PARTICIPATORY_PROCESSES);
  return {
    loading,
    error,
    data,
  };
};


