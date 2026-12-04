const { withGradleProperties, withProjectBuildGradle, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs/promises');
const path = require('path');

module.exports = function withAndroidApi36(config) {
  config = withGradleProperties(config, (config) => {
    for (const [key, value] of Object.entries({
      'android.compileSdkVersion': '36',
      'android.targetSdkVersion': '36',
      'android.buildToolsVersion': '36.0.0',
    })) {
      config.modResults = config.modResults.filter((item) => item.key !== key);
      config.modResults.push({ type: 'property', key, value });
    }
    return config;
  });
  config = withProjectBuildGradle(config, (config) => {
    const dependency = /classpath\(['"]com\.android\.tools\.build:gradle(?::[^'"]+)?['"]\)/;
    if (config.modResults.language !== 'groovy' || !dependency.test(config.modResults.contents)) {
      throw new Error('Cannot locate Android Gradle plugin dependency for API 36.');
    }
    config.modResults.contents = config.modResults.contents.replace(
      dependency, "classpath('com.android.tools.build:gradle:8.9.1')"
    );
    return config;
  });
  return withDangerousMod(config, ['android', async (config) => {
    const file = path.join(config.modRequest.platformProjectRoot, 'gradle/wrapper/gradle-wrapper.properties');
    const contents = await fs.readFile(file, 'utf8');
    if (!/^distributionUrl=.*$/m.test(contents)) {
      throw new Error('Cannot locate the Gradle wrapper distribution URL.');
    }
    await fs.writeFile(file, contents.replace(
      /^distributionUrl=.*$/m,
      'distributionUrl=https\\://services.gradle.org/distributions/gradle-8.11.1-bin.zip'
    ));
    return config;
  }]);
};
