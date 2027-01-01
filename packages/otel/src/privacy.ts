import type { Attributes } from '@opentelemetry/api';
import type { ReadableSpan, SpanProcessor } from '@opentelemetry/sdk-trace';
import { errorFields, withoutQueryValues } from './logger.ts';

const removed = [
  'client.address',
  'client.port',
  'network.peer.address',
  'network.peer.port',
  'url.query',
  'user_agent.original',
  'http.client_ip',
  'http.user_agent',
  'net.peer.ip',
  'net.peer.port',
  'net.sock.peer.addr',
  'net.sock.peer.port',
];

const addresses = ['url.full', 'url.path', 'http.url', 'http.target'];

const exceptionMessage = 'exception.message';
const exceptionStack = 'exception.stacktrace';

const queryOrFragment = /[?#].*$/s;
const tokenOfResetLink = /(?<=\/reset-password\/)[^/]+/;

export function removePersonalData(attributes: Attributes): void {
  for (const key of removed) {
    delete attributes[key];
  }
  for (const key of addresses) {
    const value = attributes[key];
    if (typeof value === 'string') {
      attributes[key] = value.replace(queryOrFragment, '').replace(tokenOfResetLink, ':token');
    }
  }
}

function removeQueryValues({ status, events }: ReadableSpan): void {
  if (status.message !== undefined) {
    status.message = withoutQueryValues(status.message);
  }
  for (const { attributes = {} } of events) {
    const message = String(attributes[exceptionMessage]);
    const stack = String(attributes[exceptionStack]);
    const kept = errorFields({ name: '', message, stack });
    if (kept.message !== message) {
      attributes[exceptionMessage] = kept.message;
      if (kept.stack === undefined) {
        delete attributes[exceptionStack];
      } else {
        attributes[exceptionStack] = kept.stack;
      }
    }
  }
}

export const privacySpanProcessor: SpanProcessor = {
  onStart: () => undefined,
  onEnd: (span) => {
    removePersonalData(span.attributes);
    removeQueryValues(span);
  },
  forceFlush: () => Promise.resolve(),
  shutdown: () => Promise.resolve(),
};
