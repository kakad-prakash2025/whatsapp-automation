/**
 * WhatsApp Client Tests
 * Unit tests for the WhatsApp client functionality
 */

import { WhatsAppClient } from '../src/client';
import { WhatsAppPluginConfig } from '../types';

// Mock whatsapp-web.js
jest.mock('whatsapp-web.js', () => {
  return {
    Client: jest.fn().mockImplementation(() => ({
      initialize: jest.fn().mockResolvedValue(undefined),
      destroy: jest.fn().mockResolvedValue(undefined),
      logout: jest.fn().mockResolvedValue(undefined),
      sendMessage: jest.fn().mockResolvedValue({
        id: { _serialized: 'test-message-id' }
      }),
      getChatById: jest.fn().mockResolvedValue({
        id: { _serialized: 'test-chat-id' },
        name: 'Test Chat',
        isGroup: false,
        unreadCount: 0,
        timestamp: Date.now() / 1000,
        archived: false,
        pinned: false,
        fetchMessages: jest.fn().mockResolvedValue([]),
        sendSeen: jest.fn().mockResolvedValue(undefined),
        archive: jest.fn().mockResolvedValue(undefined),
        unarchive: jest.fn().mockResolvedValue(undefined),
        pin: jest.fn().mockResolvedValue(undefined),
        unpin: jest.fn().mockResolvedValue(undefined),
        mute: jest.fn().mockResolvedValue(undefined),
        unmute: jest.fn().mockResolvedValue(undefined)
      }),
      getChats: jest.fn().mockResolvedValue([]),
      getContacts: jest.fn().mockResolvedValue([]),
      getContactById: jest.fn().mockResolvedValue({
        id: { _serialized: 'test-contact-id' },
        name: 'Test Contact',
        number: '1234567890'
      }),
      getMessageById: jest.fn().mockResolvedValue({
        id: { _serialized: 'test-message-id' },
        delete: jest.fn().mockResolvedValue(undefined),
        forward: jest.fn().mockResolvedValue({ id: { _serialized: 'forwarded-id' } })
      }),
      on: jest.fn(),
      once: jest.fn(),
      info: {
        wid: { user: '1234567890' },
        pushname: 'Test User',
        battery: 100,
        platform: 'Chrome'
      },
      pupPage: {}
    })),
    LocalAuth: jest.fn(),
    Message: {},
    Media: {
      fromFilePath: jest.fn().mockResolvedValue({})
    },
    Location: jest.fn(),
    Contact: {}
  };
});

jest.mock('qrcode-terminal', () => ({
  generate: jest.fn()
}));

jest.mock('fs-extra', () => ({
  ensureDir: jest.fn().mockResolvedValue(undefined),
  pathExists: jest.fn().mockResolvedValue(false)
}));

describe('WhatsAppClient', () => {
  let client: WhatsAppClient;
  const mockConfig: WhatsAppPluginConfig = {
    sessionName: 'test-session',
    dataPath: './test-session',
    puppeteerOptions: { headless: true }
  };

  beforeEach(() => {
    client = new WhatsAppClient(mockConfig);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create a client instance', () => {
      expect(client).toBeInstanceOf(WhatsAppClient);
    });

    it('should have correct default config', () => {
      const defaultClient = new WhatsAppClient();
      expect(defaultClient).toBeInstanceOf(WhatsAppClient);
    });
  });

  describe('getStatus', () => {
    it('should return connection status', () => {
      const status = client.getStatus();
      expect(status).toHaveProperty('connected');
      expect(status).toHaveProperty('authenticated');
      expect(status).toHaveProperty('phoneNumber');
      expect(status).toHaveProperty('pushname');
    });
  });

  describe('formatPhoneNumber', () => {
    it('should format phone numbers correctly', () => {
      // Access private method through any
      const formatted = (client as any).formatPhoneNumber('+1 234 567 8900');
      expect(formatted).toBe('12345678900@c.us');
    });

    it('should handle already formatted IDs', () => {
      const formatted = (client as any).formatPhoneNumber('1234567890@c.us');
      expect(formatted).toBe('1234567890@c.us');
    });

    it('should handle group IDs', () => {
      const formatted = (client as any).formatPhoneNumber('1234567890-123456@g.us');
      expect(formatted).toBe('1234567890-123456@g.us');
    });
  });

  describe('message transformation', () => {
    it('should transform message types correctly', () => {
      const mapType = (client as any).mapMessageType;
      expect(mapType('chat')).toBe('text');
      expect(mapType('image')).toBe('image');
      expect(mapType('video')).toBe('video');
      expect(mapType('audio')).toBe('audio');
      expect(mapType('document')).toBe('document');
      expect(mapType('sticker')).toBe('sticker');
      expect(mapType('location')).toBe('location');
      expect(mapType('contact')).toBe('contact');
      expect(mapType('unknown')).toBe('unknown');
    });
  });
});