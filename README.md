# Virgo

ECommerce frontend

# Development Environment Setup

[環境構築ドキュメント](https://www.notion.so/nint/Virgo-github-fff173b0087880f2a984c8f1c6a4fd43)

## Start containers
```
make up
```
## Stop containers
```
make down
```

# Release procedure Setup

[リリースドキュメント](https://www.notion.so/nint/12fe197d6d5f442381796c12d08dcb5d)

## Lint the files
```bash
yarn lint
# or
npm run lint
```

### Build the app for production
```bash
quasar build
```

### Customize the configuration
See [Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js).
