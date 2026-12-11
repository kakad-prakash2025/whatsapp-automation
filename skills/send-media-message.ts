/**
 * Skill: Send Media Message
 * Send media (image, video, document, audio) to a WhatsApp contact or group
 */

import { createClient, WhatsAppClient } from '../src';

interface SendMediaMessageInput {
  phoneNumber: string;
  mediaPath: string;
  caption?: string;
  options?: any;
}

interface SendMediaMessageOutput {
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
  name: 'send-media-message',
  description: 'Send media (image, video, document, audio) to a WhatsApp contact or group',

  async execute(input: SendMediaMessageInput, context: SkillContext): Promise<SendMediaMessageOutput> {
    const client = await getOrCreateClient(context);

    if (!input.phoneNumber || !input.mediaPath) {
      return {
        success: false,
        error: 'phoneNumber and mediaPath are required'
      };
    }

    try {
      const result = await client.sendMediaMessage({
        phoneNumber: input.phoneNumber,
        mediaPath: input.mediaPath,
        caption: input.caption,
        options: input.options
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send media'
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