// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require("expo/metro-config");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite uses WebAssembly on web. Metro must treat .wasm as a binary
// asset rather than attempting to parse it as a JS module.
config.resolver.assetExts.push("wasm");

module.exports = config;
