# Android build compatibility patches

These patches support the existing Expo 50 / React Native 0.73 dependency set
with Gradle 8.11.1 and Android Gradle Plugin 8.9.1 for the API 36 build.
They are applied by `patch-package` through the root `postinstall` script.
If dependency installation was run with `--ignore-scripts`, run
`npm run postinstall` before building Android.

## React Native Gradle plugin 0.73.4

- Replace the removed Gradle `serviceOf` helper with a service lookup for the
  plugin's test runtime dependency.
- Remove a redundant nullable call identified by the newer Gradle API types.
- Suppress the `Project.exec` deprecation warning at that one call. The plugin
  treats warnings as errors; the API still exists in Gradle 8.11.1. Revisit before
  moving to Gradle 9.

## Expo dev menu 4.5.8

Register asset-copy task dependencies lazily using `tasks.configureEach`, handling
both package and merge asset task names. This avoids accessing tasks before the
Android plugin has registered them.

## Expo modules core 1.11.13

API 36 annotates `PackageInfo.requestedPermissions` as nullable. Guard the
manifest permission lookup and return false if no permissions array is present.
This preserves existing permission checks and avoids a null-array crash.

These patches change native compatibility, not JavaScript application behaviour.
They are not a full Expo/React Native upgrade or proof of runtime compatibility
with every Android 16 behaviour change. Retest native features on a device after
building. Review/remove the patches when upgrading the pinned dependencies.
