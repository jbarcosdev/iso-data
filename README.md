# iso-data

Small, zero-dependency utilities to work with countries, currencies, languages and timezones. Go from a country code, a currency code, a language code or a timezone to the data your app actually needs: names, native names, symbols, timezones and offsets.

[![npm version](https://img.shields.io/npm/v/iso-data.svg)](https://www.npmjs.com/package/iso-data)
[![npm downloads](https://img.shields.io/npm/dw/iso-data.svg)](https://www.npmjs.com/package/iso-data)

## Features

- Four universal functions with a consistent shape: `getCountry`, `getCurrency`, `getLanguage` and `getTimezone`
- Names in any language through a `locale` option, plus the native name of every entity
- A country comes with its main language, its currency (including the symbol) and all its timezones
- Timezone offsets for any date, with daylight saving time taken into account
- Zero runtime dependencies and a tiny bundle: the dataset is generated at build time from GeoNames and the rest comes from the platform's `Intl`
- Written in TypeScript, fully typed
- Safe by design: every function returns `undefined` on invalid input instead of throwing

## Installation

```bash
npm install iso-data
```

```bash
yarn add iso-data
```

```bash
pnpm add iso-data
```

## Quick start

```ts
import { getCountry, getCurrency, getLanguage, getTimezone } from 'iso-data'

const country = getCountry('US')
const japan = getCountry('JP', { locale: 'fr' })
const currency = getCurrency('EUR')
const language = getLanguage('de')
const timezone = getTimezone('America/New_York')
const summer = getTimezone('America/New_York', { date: new Date('2024-07-01T12:00:00Z') })
```

## API

All lookups are case insensitive and trim their input. Every function returns `undefined` when the input is empty, malformed or unknown.

### `getCountry(isoCode, options?)`

Returns the country for an ISO 3166-1 alpha-2 code, including its main language, its currency and its timezones.

```ts
getCountry('us')
getCountry('DE', { locale: 'de' })
```

Returns `Country | undefined`:

```ts
interface Country {
    isoCode: string
    name: string
    nativeName: string
    language: Language
    currency: Currency
    timezones: string[]
}
```

### `getCurrency(isoCode, options?)`

Returns the currency for an ISO 4217 code. It works for any valid currency code, not only the ones used as a country's main currency.

```ts
getCurrency('EUR')
getCurrency('JPY', { locale: 'de' })
```

Returns `Currency | undefined`:

```ts
interface Currency {
    isoCode: string
    name: string
    nativeName: string
    symbol: string
}
```

### `getLanguage(isoCode, options?)`

Returns the language for an ISO 639-1 code.

```ts
getLanguage('fr')
getLanguage('fr', { locale: 'es' })
```

Returns `Language | undefined`:

```ts
interface Language {
    isoCode: string
    name: string
    nativeName: string
}
```

### `getTimezone(timezone, options?)`

Returns the offset of an IANA timezone and the countries it belongs to. The offset is calculated for the given date, or for the current moment when no date is passed.

```ts
getTimezone('America/Los_Angeles')
getTimezone('Europe/London', { date: new Date('2024-01-15T12:00:00Z') })
```

Returns `Timezone | undefined`:

```ts
interface Timezone {
    id: string
    offset: number
    countryCode?: string
    countryCodes: string[]
}
```

- `offset` is expressed in minutes relative to UTC, positive when the timezone is ahead of UTC. New York is `-300` in winter and `-240` in summer, and Kolkata is always `330`.
- `countryCode` is the first country of the timezone and `countryCodes` lists all of them when a zone is shared. Both are empty for zones that do not belong to a country, such as `UTC`.
- Legacy names are supported, so `Asia/Calcutta` resolves the same way as `Asia/Kolkata`.
- It returns `undefined` for an unknown timezone or an invalid date.

### Options

```ts
interface LocaleOptions {
    locale?: string
}

interface TimezoneOptions {
    date?: Date
}
```

`locale` is a BCP 47 tag such as `fr` or `de`. It controls the language of `name`, while `nativeName` always stays in the entity's own language:

- For a country, the main language of that country.
- For a currency, the main language of the most populated country that uses it.
- For a language, the language itself.

When `locale` is omitted, or the runtime has no data for it, names are returned in English. Country names in English come from GeoNames and the rest from `Intl`.

### Types

`CountryCode` and `CurrencyCode` are exported to type your own code. Both accept any string as well, so you can pass user input without casting.

```ts
import type { CountryCode, CurrencyCode, Country, Currency, Language, Timezone } from 'iso-data'
```

## Common recipes

Detect the user's country and currency from the browser:

```ts
import { getCountry, getTimezone } from 'iso-data'

const timezone = getTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)
const country = getCountry(timezone?.countryCode)
const currency = country?.currency
```

Build a localized country selector:

```ts
import { getCountry } from 'iso-data'

const codes = ['US', 'CA', 'GB', 'DE', 'JP']
const options = codes.map(code => ({ value: code, label: getCountry(code, { locale: 'fr' })?.name }))
```

Format a price with the right symbol:

```ts
import { getCurrency } from 'iso-data'

const symbol = getCurrency('GBP')?.symbol
```

Convert a timestamp to a user's timezone offset:

```ts
import { getTimezone } from 'iso-data'

const offset = getTimezone('America/New_York', { date: new Date('2024-07-01T12:00:00Z') })?.offset
```

## Migrating from countries-and-currencies-utils

`iso-data` is the successor of `countries-and-currencies-utils`, which is now deprecated and will not receive new versions. The old functions map to the new ones like this:

| countries-and-currencies-utils | iso-data |
| --- | --- |
| `getCountryDataFromCountryCode(code)` | `getCountry(code)` |
| `getCurrencyDataFromCountryCode(code)` | `getCountry(code)?.currency` |
| `getCurrencyDataFromCurrencyCode(code)` | `getCurrency(code)` |
| `getCurrencyDataFromCurrencyCodeAsync(code)` | `getCurrency(code)` |
| `getCurrencyNativeName(code)` | `getCurrency(code)?.nativeName` |
| `getLanguageFromLanguageCode(code)` | `getLanguage(code)` |
| `getCountryISOCodeFromTimezone(timezone)` | `getTimezone(timezone)?.countryCode` |
| `getTimezoneOffset(timezone)` | `getTimezone(timezone)?.offset` |
| `getCountryNameFromCountryCode(code, lang)` | `getCountry(code, { locale: lang })?.name` |

Things to keep in mind when migrating:

- The new functions use consistent field names. `localName` and `label` become `nativeName` and `name`.
- `getTimezone` returns `undefined` for an invalid timezone, while `getTimezoneOffset` returned `0`, which was indistinguishable from UTC.
- `getCurrency` is synchronous, so the `await` is no longer needed.
- `getCountry` only knows the countries in its dataset, while `getCountryNameFromCountryCode` accepted any ISO 3166-1 region.

## Data

The package has no runtime dependencies. Its dataset is generated at build time into `src/data` from two files published by [GeoNames](https://www.geonames.org/):

- `countryInfo.txt`: country names, currencies and languages
- `timeZones.txt`: IANA timezones and the country each one belongs to

Country, language and currency names in other languages, and currency symbols, are resolved at runtime with `Intl`. This means the exact strings can vary slightly between Node.js versions, since they depend on the ICU data of the runtime. Both canonical timezone names (`Asia/Kolkata`) and the legacy names some runtimes still report (`Asia/Calcutta`) are supported.

GeoNames data is licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). This package includes data from GeoNames.

## Updating the data

The raw GeoNames files are committed in `data-sources/`, and every build regenerates the dataset from them, so builds never need network access.

```bash
yarn data:fetch
yarn data:build
yarn data:update
```

`data:fetch` downloads the latest files into `data-sources/`, `data:build` regenerates `src/data/countries-db.ts`, `src/data/currencies-db.ts` and `src/data/timezones-db.ts`, and `data:update` runs both. Review the git diff before releasing. The generated files should not be edited by hand.

## Testing

```bash
yarn test
```

This builds the package and runs the suite with the test runner built into Node.js, so no extra tooling is needed. Besides checking known cases, the suite verifies the whole dataset: every country, currency and timezone must resolve complete data, and no language or currency name may fall back to its raw code. That makes it the safety net after running `yarn data:update`. The tests also run automatically before `npm publish`.

## Contributing

Issues and pull requests are welcome at [github.com/jbarcosdev/iso-data](https://github.com/jbarcosdev/iso-data).

1. Fork the repository
2. Create your branch: `git checkout -b feature/my-feature`
3. Make your changes and run `yarn test`
4. Commit your changes and open a pull request

To refresh the dataset, run `yarn data:update`, then `yarn test`, and include the resulting diff.

## License

Apache-2.0
