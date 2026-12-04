# Barcelona Android HTTPS compatibility

On 8 October 2026, `www.decidim.barcelona` served only its leaf certificate,
issued by DigiCert G2 TLS EU RSA4096 SHA384 2022 CA1. Android rejected that
incomplete chain with `Trust anchor for certification path not found`.

The Expo plugin bundles the public intermediate as an additional trust anchor
for `www.decidim.barcelona` and `decidim.barcelona` only. System trust remains
enabled. Certificate signature, hostname and leaf validity checks remain enabled;
this is not a trust-all handler or a pin to the current leaf certificate.

Certificate source (downloaded over verified HTTPS):
https://cacerts.digicert.com/DigiCertG2TLSEURSA4096SHA3842022CA1.crt

SHA-256 fingerprint:
`A4:AD:FC:29:17:BB:14:51:D3:12:37:1D:44:1A:CD:B6:86:10:7F:BC:0B:31:56:D5:57:0E:99:E1:12:19:74:FA`

Issuer: DigiCert Global Root G2. Intermediate valid until 18 September 2032.
The live leaf's hostname and chain were verified against that root before inclusion.

The plugin copies these resources during Android prebuild. Main/release denies
cleartext HTTP; the debug resource allows Metro HTTP while still requiring HTTPS
for Barcelona. Other hosts use only system CAs. iOS is unchanged.

Rebuild and reinstall Android after changes; Metro reload cannot apply native
trust configuration. Reassess this workaround when Barcelona serves a complete
chain. If it changes CA without sending a complete chain, this intermediate may
no longer suffice.
