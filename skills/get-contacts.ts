/**
 * Skill: Get Contacts
 * Search and retrieve WhatsApp contacts
 */

import { createClient, WhatsAppClient } from '../src';

interface GetContactsInput {
  query?: string;
  limit?: number;
}

interface GetContactsOutput {
  success: boolean;
  contacts?: any[];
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
  name: 'get-contacts',
  description: 'Search and retrieve WhatsApp contacts',

  async execute(input: GetContactsInput, context: SkillContext): Promise<GetContactsOutput> {
    const client = await getOrCreateClient(context);

    try {
      const result = await client.getContacts({
        query: input.query,
        limit: input.limit
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get contacts'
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