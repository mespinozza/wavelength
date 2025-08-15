const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add polyfills for Node.js modules
config.resolver.alias = {
  crypto: 'react-native-crypto-js',
  stream: 'readable-stream',
  buffer: '@craftzdog/react-native-buffer',
};

// Enable support for Node.js built-ins
config.resolver.platforms = ['native', 'web', 'default'];

module.exports = config;
