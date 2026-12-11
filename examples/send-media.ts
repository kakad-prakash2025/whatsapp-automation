/**
 * Send Media Example
 * Demonstrates sending various media types
 */

import { createClient } from '../src';

async function main() {
  const client = createClient({
    sessionName: 'media-example-session'
  });

  client.on('qr', (qr) => console.log('📱 Scan QR code:', qr));
  client.on('ready', () => console.log('✅ Ready!'));

  await client.initialize();

  // Wait for ready
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timeout')), 120000);
    client.once('ready', () => { clearTimeout(timeout); resolve(); });
    client.once('auth_failure', (err) => { clearTimeout(timeout); reject(err); });
  });

  const phoneNumber = '+1234567890'; // Replace with actual number

  // Send an image
  console.log('\n📸 Sending image...');
  const imageResult = await client.sendMediaMessage({
    phoneNumber,
    mediaPath: './examples/assets/sample-image.jpg', // Local file
    caption: 'Here\'s a sample image! 📷'
  });
  console.log('Image result:', imageResult);

  // Send a video
  console.log('\n🎬 Sending video...');
  const videoResult = await client.sendMediaMessage({
    phoneNumber,
    mediaPath: './examples/assets/sample-video.mp4',
    caption: 'Check out this video! 🎥',
    options: { sendVideoAsGif: false }
  });
  console.log('Video result:', videoResult);

  // Send a document
  console.log('\n📄 Sending document...');
  const docResult = await client.sendMediaMessage({
    phoneNumber,
    mediaPath: './examples/assets/sample-document.pdf',
    caption: 'Here\'s a document for you 📋'
  });
  console.log('Document result:', docResult);

  // Send audio as voice message
  console.log('\n🎤 Sending voice message...');
  const audioResult = await client.sendMediaMessage({
    phoneNumber,
    mediaPath: './examples/assets/sample-audio.ogg',
    options: { sendAudioAsVoice: true }
  });
  console.log('Audio result:', audioResult);

  // Send audio as regular audio file
  console.log('\n🎵 Sending audio file...');
  const audioFileResult = await client.sendMediaMessage({
    phoneNumber,
    mediaPath: './examples/assets/sample-audio.mp3',
    caption: 'Here\'s an audio file 🎶'
  });
  console.log('Audio file result:', audioFileResult);

  console.log('\n✅ All media sent!');
  process.exit(0);
}

main().catch(console.error);