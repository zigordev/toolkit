import { visitorHeaders } from '@zigordev/auth/next';
import { headers } from 'next/headers';
import { createTemplateApiClient, type TemplateApiClient } from 'template-api-client';
import { getConfig } from './config.ts';

export async function notesApi(): Promise<TemplateApiClient> {
  return createTemplateApiClient({
    baseUrl: getConfig().API_URL,
    headers: visitorHeaders(await headers()),
  });
}
