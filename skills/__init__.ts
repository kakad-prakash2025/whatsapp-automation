/**
 * WhatsApp Plugin Skills - Main Export
 * This file allows importing skills directly from the skills directory
 */

// Re-export all skills
export * from './index';

// Re-export individual skills for direct import
export { default as sendTextMessage } from './send-text-message';
export { default as sendMediaMessage } from './send-media-message';
export { default as sendLocation } from './send-location';
export { default as sendContact } from './send-contact';
export { default as getMessages } from './get-messages';
export { default as getChats } from './get-chats';
export { default as getContacts } from './get-contacts';
export { default as getConnectionStatus } from './get-connection-status';
export { default as getQRCode } from './get-qr-code';
export { default as manageChat } from './manage-chat';
export { default as deleteMessage } from './delete-message';
export { default as forwardMessage } from './forward-message';