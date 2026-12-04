// src/components/apollo/ApolloComponent.tsx
import React, { ReactNode, useMemo } from "react";
import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  ApolloProvider,
} from "@apollo/client";
import { usePlatformContext } from "@context/PlatformContextProvider";

interface ApolloClientProviderProps {
  children: ReactNode;
}

const resolveEndpoint = (platformLabel?: string | null) => {
  const label = platformLabel?.toLowerCase().trim();
  if (label?.includes("bologna")) {
    return "https://idem.it.participer.voca.city/api/";
  }
  // default to Barcelona
  return "https://www.decidim.barcelona/api/";
};

export const ApolloClientProvider: React.FC<ApolloClientProviderProps> = ({
  children,
}) => {
  const { selectedPlatform } = usePlatformContext();
  const uri = resolveEndpoint(selectedPlatform?.label);

  const client = useMemo(
    () =>
      new ApolloClient({
        link: new HttpLink({ uri }),
        cache: new InMemoryCache(),
      }),
    [uri]
  );

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
