/**
 * WhatsApp Plugin Skills - Index
 * Exports all available skills for the WhatsApp plugin
 */

import sendTextMessage from './send-text-message';
import sendMediaMessage from './send-media-message';
import sendLocation from './send-location';
import sendContact from './send-contact';
import getMessages from './get-messages';
import getChats from './get-chats';
import getContacts from './get-contacts';
import getConnectionStatus from './get-connection-status';
import getQRCode from './get-qr-code';
import manageChat from './manage-chat';
import deleteMessage from './delete-message';
import forwardMessage from './forward-message';

// Export individual skills
export {
  sendTextMessage,
  sendMediaMessage,
  sendLocation,
  sendContact,
  getMessages,
  getChats,
  getContacts,
  getConnectionStatus,
  getQRCode,
  manageChat,
  deleteMessage,
  forwardMessage
};

// Skill names for reference
export const skillNames = [
  'send-text-message',
  'send-media-message',
  'send-location',
  'send-contact',
  'get-messages',
  'get-chats',
  'get-contacts',
  'get-connection-status',
  'get-qr-code',
  'manage-chat',
  'delete-message',
  'forward-message'
];