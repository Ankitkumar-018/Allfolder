import { env } from '../../config/env.js';
import * as resendProvider from './providers/resendProvider.js';
import * as sendgridProvider from './providers/sendgridProvider.js';
import * as gmailProvider from './providers/gmailProvider.js';
import * as consoleProvider from './providers/consoleProvider.js';

const PROVIDERS = {
  resend: resendProvider,
  sendgrid: sendgridProvider,
  gmail: gmailProvider,
};

function resolveProvider() {
  if (!env.email.apiKey && env.email.provider !== 'gmail') {
    return consoleProvider;
  }
  const provider = PROVIDERS[env.email.provider];
  if (!provider) {
    throw new Error(`Unknown EMAIL_PROVIDER: ${env.email.provider}`);
  }
  return provider;
}

/** The single entry point the rest of the app uses to send an email — provider-agnostic. */
export async function sendEmail({ to, subject, html }) {
  const provider = resolveProvider();
  return provider.send({ to, subject, html });
}
