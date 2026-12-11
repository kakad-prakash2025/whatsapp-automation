/**
 * Skill: Send Contact
 * Share a contact with a WhatsApp contact or group
 */

import { createClient, WhatsAppClient } from '../src';

interface SendContactInput {
  phoneNumber: string;
  contactPhoneNumber: string;
}

interface SendContactOutput {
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
  name: 'send-contact',
  description: 'Share a contact with a WhatsApp contact or group',

  async execute(input: SendContactInput, context: SkillContext): Promise<SendContactOutput> {
    const client = await getOrCreateClient(context);

    if (!input.phoneNumber || !input.contactPhoneNumber) {
      return {
        success: false,
        error: 'phoneNumber and contactPhoneNumber are required'
      };
    }

    try {
      const result = await client.sendContact({
        chatId: input.phoneNumber,
        contactId: input.contactPhoneNumber
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send contact'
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