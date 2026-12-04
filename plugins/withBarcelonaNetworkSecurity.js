const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs/promises');
const path = require('path');

// Barcelona currently omits its intermediate CA from the TLS handshake.
// Keep system trust and add the public intermediate for these two hosts only.
module.exports = function withBarcelonaNetworkSecurity(config) {
  config = withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application[0];
    const resource = '@xml/idem_network_security_config';
    const existing = application.$['android:networkSecurityConfig'];
    if (existing && existing !== resource) {
      throw new Error('Merge the existing Android network security config before adding Barcelona trust.');
    }
    application.$['android:networkSecurityConfig'] = resource;
    return config;
  });

  return withDangerousMod(config, ['android', async (config) => {
    const source = path.join(__dirname, 'barcelona-network-security');
    const androidSource = path.join(config.modRequest.platformProjectRoot, 'app/src');
    const resources = [
      ['digicert_eu_intermediate.pem', 'main/res/raw/idem_barcelona_intermediate.pem'],
      ['main.xml', 'main/res/xml/idem_network_security_config.xml'],
      ['debug.xml', 'debug/res/xml/idem_network_security_config.xml'],
    ];
    for (const [from, to] of resources) {
      const destination = path.join(androidSource, to);
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.copyFile(path.join(source, from), destination);
    }
    return config;
  }]);
};
