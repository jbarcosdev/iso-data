# Changelog

All notable changes to `iso-data` are written here, newest first. The format follows [Keep a Changelog](https://keepachangelog.com) and the versions follow [semantic versioning](https://semver.org).

## 0.2.1

### Changed

- Published from a job apart from the tests, so that only the publish step can publish. No change of code or data.

## 0.2.0

### Changed

- The minimum Node version is now 24.

## 0.1.1

### Changed

- The package is published from GitHub Actions with npm provenance, so each version links to the commit and the workflow that built it. No change of API.
- `CHANGELOG.md` is published with the package.

## 0.1.0

First release: `getCountry`, `getCurrency`, `getLanguage` and `getTimezone`, with localized names, native names, the main language, currency and timezones of a country, and timezone offsets for any date.
