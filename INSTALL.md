# WhatsApp Cowork Plugin - Installation Guide

## Installation Steps

### Option 1: Manual Installation (Recommended)

1. **Install main dependencies only** (skip type definitions):
```bash
cd whatsapp-plugin
npm install whatsapp-web.js qrcode-terminal axios fs-extra
```

2. **Install TypeScript separately**:
```bash
npm install -g typescript
# or locally:
npm install --save-dev typescript
```

3. **Build the project**:
```bash
npx tsc
```

### Option 2: Use a Package Mirror

If you have access to alternative registries:

```bash
npm install --registry https://registry.npmmirror.com
```

### Option 3: Manual Node Modules Setup

If network access is restricted, you can:

1. **Copy the source files** to your desired location
2. **Install dependencies manually** on a machine with internet access
3. **Copy the `node_modules` folder** to the restricted environment

### Required Dependencies

```bash
# Core dependencies
npm install whatsapp-web.js@1.18.0
npm install qrcode-terminal@0.12.0
npm install axios@1.6.0
npm install fs-extra@11.1.1

# Dev dependencies (optional)
npm install --save-dev typescript@5.2.0
npm install --save-dev jest@29.6.2
npm install --save-dev ts-jest@29.1.0
```

### Quick Verification

After installation, verify it works:

```bash
# Build TypeScript
npm run build

# Check if dist files exist
ls dist/

# Run example (update phone number first)
node dist/examples/basic-usage.js
```

## If Dependencies Won't Install

The plugin source code is fully functional - you just need the dependencies. Here are your options:

1. **Download tarball** of dependencies from npm and extract manually
2. **Use a different network** to run: `npm pack whatsapp-web.js qrcode-terminal axios fs-extra` then install the tarballs
3. **Wait for registry access** if network policies are temporary

## Docker Alternative

If npm fails, you can also run via Docker:

```dockerfile
FROM node:18

WORKDIR /app
COPY . .
RUN npm install
RUN npm run build

CMD ["node", "dist/examples/basic-usage.js"]
```

## Support

If you continue to have issues, please:
1. Check your network/firewall settings
2. Try a different npm registry
3. Ensure `whatsapp-web.js` is compatible with your system