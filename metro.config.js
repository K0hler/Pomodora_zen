const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform === 'web') {
        if (moduleName === 'zustand') {
            return {
                type: 'sourceFile',
                filePath: path.resolve(__dirname, 'node_modules/zustand/index.js'),
            };
        }
        if (moduleName.startsWith('zustand/')) {
            const sub = moduleName.split('zustand/')[1];
            try {
                const filePath = path.resolve(__dirname, `node_modules/zustand/${sub}.js`);
                return {
                    type: 'sourceFile',
                    filePath,
                };
            } catch (e) {
                // Fallback below
            }
        }
    }
    return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css', inlineRem: 16 });
