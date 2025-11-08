/* eslint-disable no-undef */
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Chỉ build cho mobile, bỏ web
config.resolver.platforms = ['ios', 'android'];

module.exports = config;