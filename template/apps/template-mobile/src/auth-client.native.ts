import { expoClient } from '@better-auth/expo/client';
import { twoFactorClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { appOriginOf, authNamesOf, newPasswordType } from './auth';
import { apiUrl } from './config';
import { deviceLocale } from './locale';
import { withTimeout } from './timeout';

export const authNames = authNamesOf(Constants.expoConfig?.scheme);

export const newPasswordField = newPasswordType(Constants.expoConfig?.ios?.associatedDomains);

const api = { baseURL: apiUrl(), basePath: '/api/auth' };

const headers = { 'accept-language': deviceLocale() };

const fetchOptions = { customFetchImpl: withTimeout(), headers };

export const authClient = createAuthClient({
  ...api,
  fetchOptions,
  plugins: [expoClient({ ...authNames, storage: SecureStore }), twoFactorClient()],
});

export const emailClient = createAuthClient({
  ...api,
  fetchOptions: {
    ...fetchOptions,
    credentials: 'omit',
    headers: { ...headers, 'expo-origin': appOriginOf(authNames) },
  },
});
