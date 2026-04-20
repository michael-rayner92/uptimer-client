'use client';

import { DocumentNode } from 'graphql';
import {
  ApolloClient,
  ApolloLink,
  InMemoryCache,
  NormalizedCacheObject,
} from '@apollo/client';
import { HttpLink } from '@apollo/client/link/http';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { Kind } from 'graphql';
import { createClient } from 'graphql-ws';
import { CachePersistor, LocalStorageWrapper } from 'apollo3-cache-persist';

const isDev = process.env.NODE_ENV === 'development';

const httpUrl = isDev
  ? 'http://localhost:5000/graphql'
  : `${process.env.NEXT_PUBLIC_HTTP_SERVER_URL}/graphql`;

const wsUrl = isDev
  ? 'ws://localhost:5000/graphql'
  : `${process.env.NEXT_PUBLIC_WS_SERVER_URL}/graphql`;

const httpLink = new HttpLink({ uri: httpUrl, credentials: 'include' });

const wsLink = new GraphQLWsLink(
  createClient({
    url: wsUrl,
    retryAttempts: 20,
    shouldRetry: () => true,
    on: {
      closed: () => console.log('Client closed'),
      connected: () => console.log('Client connected'),
      error: (err) => console.log('Client error', err),
    },
    // connectionParams: { credentials: 'include' } })
  }),
);

const cache = new InMemoryCache();
let apolloPersistor: CachePersistor<NormalizedCacheObject> | null = null;

const initPersistorCache = async (): Promise<void> => {
  if (typeof window === 'undefined') return;

  apolloPersistor = new CachePersistor({
    cache,
    storage: new LocalStorageWrapper(window.localStorage),
    debug: false,
    trigger: 'write',
  });

  await apolloPersistor.restore();
};

initPersistorCache();

const apolloClient = new ApolloClient({
  link: ApolloLink.split(isSubscription, wsLink, httpLink),
  cache,
  devtools: { enabled: true },
});

function isSubscription({ query }: { query: DocumentNode }) {
  const definition = getMainDefinition(query);
  return (
    definition.kind === Kind.OPERATION_DEFINITION &&
    definition.operation === 'subscription'
  );
}

export { apolloClient, apolloPersistor };
