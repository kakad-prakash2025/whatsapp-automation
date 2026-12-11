/**
 * Skill: Get QR Code
 * Get the QR code for WhatsApp Web authentication
 */

import { createClient, WhatsAppClient } from '../src';

interface GetQRCodeInput {}

interface GetQRCodeOutput {
  qr?: string;
  expiresAt?: number;
  error?: string;
}

interface SkillContext {
  store: {
    has: (key: string) => boolean;
    get: <T>(key: string) => T;
    set: (key: string, value: any) => void;
  };
  config?: { whatsapp?: any };
  emit?: (event: string, data?: any) => void;
  once?: (event: string, callback: (...args: any[]) => void) => void;
  on?: (event: string, callback: (...args: any[]) => void) => void;
}

const skill = {
  name: 'get-qr-code',
  description: 'Get the QR code for WhatsApp Web authentication',

  async execute(input: GetQRCodeInput, context: SkillContext): Promise<GetQRCodeOutput> {
    const client = await getOrCreateClient(context);
    const qrData = client.getQRCode();

    if (!qrData) {
      return {
        error: 'No QR code available. Client may already be authenticated.'
      };
    }

    return {
      qr: qrData.qr,
      expiresAt: qrData.expiresAt
    };
  }
};

async function getOrCreateClient(context: SkillContext): Promise<WhatsAppClient> {
  if (context.store.has('whatsapp-client')) {
    return context.store.get('whatsapp-client');
  }

  const config = context.config?.whatsapp || {};
  const client = createClient(config);

  const status = client.getStatus();
  if (!status.authenticated) {
    await client.initialize();
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('WhatsApp client initialization timeout'));
      }, 120000);

      client.once('ready', () => {
        clearTimeout(timeout);
        resolve();
      });
      client.once('auth_failure', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }

  context.store.set('whatsapp-client', client);
  return client;
}

export default skill;