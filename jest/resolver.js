// Reanimated's Jest stand-in loads the real library, whose native
// start-up file calls something only a phone has. Load the non-native one instead.
const baseResolver = require('@react-native/jest-preset/jest/resolver.js');

module.exports = (request, options) => {
  if (request === './initializers' && /[\\/]react-native-reanimated[\\/]/.test(options.basedir)) {
    const extensions = options.extensions?.filter((ext) => !ext.includes('native'));
    return options.defaultResolver(request, { ...options, extensions });
  }
  return baseResolver(request, options);
};
