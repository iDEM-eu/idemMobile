const { withAppBuildGradle } = require('@expo/config-plugins');

// This expo-updates version does not declare JS/assets as manifest task inputs.
// Its output can therefore stay UP-TO-DATE after new bundled images are added.
module.exports = function withFreshExpoManifest(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('withFreshExpoManifest requires a Groovy app build.gradle');
    }
    const marker = '// iDEM: regenerate Expo asset manifests';
    if (!config.modResults.contents.includes(marker)) {
      config.modResults.contents += `\n${marker}
tasks.configureEach { task ->
    if (task.name.startsWith("create") && task.name.endsWith("ExpoManifest")) {
        task.outputs.upToDateWhen { false }
    }
}
`;
    }
    return config;
  });
};
