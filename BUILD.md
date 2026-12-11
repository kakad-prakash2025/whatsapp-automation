# WhatsApp Cowork Plugin - Build Instructions

## Prerequisites

1. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org)
2. **Chrome/Chromium** - For Puppeteer to control WhatsApp Web
3. **npm** - Comes with Node.js

## Installation

```bash
cd whatsapp-plugin
npm install
```

If npm install fails due to registry restrictions, try:

```bash
npm install --legacy-peer-deps
```

## Building

```bash
npm run build
```

This compiles TypeScript to the `dist/` directory.

## Usage

### Quick Start

1. **Create a config file** or use defaults:

```bash
# Copy example config
cp config/default.json config.local.json

# Edit config.local.json as needed
```

2. **Run the client**:

```bash
# Authenticate (will generate QR code)
npx ts-node examples/basic-usage.ts

# Or after building:
node dist/examples/basic-usage.js
```

3. **Scan the QR code** with WhatsApp:
   - Open WhatsApp on your phone
   - Go to Settings → Linked Devices → Link a Device
   - Scan the QR code displayed in the terminal

4. **Use the plugin!**

## Project Structure

```
whatsapp-plugin/
├── src/                    # TypeScript source code
│   ├── client.ts           # Main WhatsApp client
│   ├── config.ts           # Configuration management
│   ├── webhook.ts          # Webhook handler
│   └── index.ts            # Entry point
├── skills/                 # Cowork skills (actions)
│   ├── send-text-message.ts
│   ├── send-media-message.ts
│   ├── send-location.ts
│   ├── send-contact.ts
│   ├── get-messages.ts
│   ├── get-chats.ts
│   ├── get-contacts.ts
│   ├── get-connection-status.ts
│   ├── get-qr-code.ts
│   ├── manage-chat.ts
│   ├── delete-message.ts
│   └── forward-message.ts
├── types/                  # TypeScript type definitions
│   └── index.ts
├── config/                 # Configuration files
│   └── default.json
├── examples/               # Usage examples
│   └── basic-usage.ts
├── tests/                  # Unit tests
│   └── client.test.ts
├── plugin.json             # Cowork plugin manifest
├── package.json
├── tsconfig.json
└── README.md
```

## Cowork Integration

Once installed as a Cowork plugin:

1. **Send a text message**:
```bash
/send-text-message phoneNumber="+1234567890" message="Hello!"
```

2. **Get recent messages**:
```bash
/get-messages phoneNumber="+1234567890" limit=10
```

3. **Get chats**:
```bash
/get-chats limit=20
```

4. **Send media**:
```bash
/send-media-message phoneNumber="+1234567890" mediaPath="./image.jpg" caption="Check this out!"
```

## Troubleshooting

### QR Code Not Scanning
- Make sure your phone has WhatsApp Web enabled
- Try refreshing or regenerating the QR code
- Ensure your system time is correct

### Connection Issues
- Check Chrome is installed and accessible
- Try setting `puppeteerArgs` in config
- Enable debug logging

### Session Problems
- Delete your `.whatsapp-session` folder
- Re-authenticate

## License

MIT - Feel free to modify and use!