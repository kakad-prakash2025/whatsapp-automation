/**
 * Skill: Send Location
 * Send a location to a WhatsApp contact or group
 */

import { createClient, WhatsAppClient } from '../src';

interface SendLocationInput {
  phoneNumber: string;
  latitude: number;
  longitude: number;
  description?: string;
}

interface SendLocationOutput {
  success: boolean;
  messageId?: string;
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
  name: 'send-location',
  description: 'Send a location to a WhatsApp contact or group',

  async execute(input: SendLocationInput, context: SkillContext): Promise<SendLocationOutput> {
    const client = await getOrCreateClient(context);

    if (!input.phoneNumber || input.latitude === undefined || input.longitude === undefined) {
      return {
        success: false,
        error: 'phoneNumber, latitude, and longitude are required'
      };
    }

    try {
      const result = await client.sendLocation({
        chatId: input.phoneNumber,
        latitude: input.latitude,
        longitude: input.longitude,
        description: input.description
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send location'
      };
    }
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