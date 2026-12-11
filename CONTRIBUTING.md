# Contributing to WhatsApp Cowork Plugin

Thank you for your interest in contributing to this project! We welcome contributions from the community.

## How to Contribute

### 1. Fork and Clone

1. Fork this repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/cowork-whatsapp-plugin.git
   cd cowork-whatsapp-plugin
   ```

### 2. Create a Branch

Create a feature branch for your changes:
```bash
git checkout -b feature/your-feature-name
```

### 3. Make Your Changes

- Follow the existing code style
- Add tests for new functionality
- Update documentation if needed

### 4. Run Tests

```bash
npm run build
npm test
```

### 5. Commit Your Changes

Write clear, descriptive commit messages:
```bash
git add .
git commit -m "feat: add new feature description
- Explain the changes
- Mention any relevant issues"
```

### 6. Push and Submit a Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Development Setup

```bash
# Install dependencies
npm install

# Build
npm run build

# Run dev mode (watch for changes)
npm run dev
```

## Code Style

- Use TypeScript for type safety
- Follow existing code patterns
- Write clear comments for complex logic
- Keep functions focused and concise

## Reporting Issues

If you find a bug or have a feature request, please create an issue with:

- A clear description of the problem or feature
- Steps to reproduce (for bugs)
- Expected vs actual behavior (for bugs)
- Any relevant environment details

## License

By contributing, you agree that your contributions will be licensed under the MIT License.