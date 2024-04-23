// src/components/apollo/ApolloComponent.tsx
import React, { ReactNode } from 'react';
import { ApolloClient, InMemoryCache, HttpLink, ApolloProvider } from '@apollo/client';

interface ApolloClientProviderProps {
  children: ReactNode;
}

const httpLink = new HttpLink({
  uri: 'https://www.decidim.barcelona/api/',
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export const ApolloClientProvider: React.FC<ApolloClientProviderProps> = ({ children }) => (
  <ApolloProvider client={client}>
    {children}
  </ApolloProvider>
);
