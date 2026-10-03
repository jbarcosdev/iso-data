import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { getCountry, getCurrency, getLanguage, getTimezone } from '../dist/index.mjs'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data')
const readKeys = (file, pattern) => [...readFileSync(join(dataDir, file), 'utf8').matchAll(pattern)].map(match => match[1])
const countryCodes = readKeys('countries-db.ts', /^ {4}"([A-Z]{2})":/gm)
const currencyCodes = readKeys('currencies-db.ts', /^ {4}"([A-Z]{3})":/gm)
const timezoneIds = readKeys('timezones-db.ts', /^ {4}"([^"]+)":/gm)

test('dataset has sane size and no obsolete countries', () => {
    assert.ok(countryCodes.length > 200)
    assert.ok(currencyCodes.length > 100)
    assert.ok(timezoneIds.length > 300)
    assert.ok(!countryCodes.includes('AN'))
    assert.ok(!countryCodes.includes('CS'))
})

test('getCountry returns the full universal shape', () => {
    const us = getCountry('us')
    assert.equal(us?.isoCode, 'US')
    assert.equal(us?.name, 'United States')
    assert.equal(us?.nativeName, 'United States')
    assert.deepEqual(us?.language, { isoCode: 'en', name: 'English', nativeName: 'English' })
    assert.equal(us?.currency.isoCode, 'USD')
    assert.equal(us?.currency.symbol, '$')
    assert.ok(us?.timezones.includes('America/New_York'))
    assert.ok(us?.timezones.includes('America/Los_Angeles'))

    assert.equal(getCountry('DE')?.currency.isoCode, 'EUR')
    assert.equal(getCountry('JP')?.language.isoCode, 'ja')
})

test('getCountry supports a locale option', () => {
    const jp = getCountry('JP', { locale: 'fr' })
    assert.equal(jp?.name, 'Japon')
    assert.equal(jp?.nativeName, '日本')
    assert.equal(jp?.language.nativeName, '日本語')
    assert.equal(jp?.currency.nativeName, '日本円')

    assert.equal(getCountry('DE', { locale: 'de' })?.name, 'Deutschland')
    assert.equal(getCountry('DE', { locale: 'en-GB' })?.name, 'Germany')
    assert.equal(getCountry('DE', { locale: 'not a locale!!' })?.name, 'Germany')
})

test('getCountry returns undefined for invalid input', () => {
    assert.equal(getCountry(undefined), undefined)
    assert.equal(getCountry(''), undefined)
    assert.equal(getCountry('ZZ'), undefined)
    assert.equal(getCountry('USA'), undefined)
    assert.equal(getCountry('constructor'), undefined)
})

test('every country resolves complete data with real names', () => {
    const problems = []

    for (const code of countryCodes) {
        const country = getCountry(code)
        if (!country) {
            problems.push(`${code}: missing country data`)
            continue
        }
        if (!country.name || !country.nativeName) problems.push(`${code}: empty country name`)
        if (country.language.name === country.language.isoCode) problems.push(`${code}: language name fell back to code (${country.language.isoCode})`)
        if (country.language.nativeName === country.language.isoCode) problems.push(`${code}: language native name fell back to code (${country.language.isoCode})`)
        if (country.currency.name === country.currency.isoCode) problems.push(`${code}: currency name fell back to code (${country.currency.isoCode})`)
        if (!country.currency.symbol) problems.push(`${code}: empty currency symbol`)
    }

    assert.deepEqual(problems, [])
})

test('every country timezone resolves back to the same country', () => {
    const problems = []

    for (const code of countryCodes) {
        for (const zone of getCountry(code)?.timezones ?? []) {
            if (!getTimezone(zone)?.countryCodes.includes(code)) problems.push(`${code}: ${zone} does not resolve back`)
        }
    }

    assert.deepEqual(problems, [])
})

test('getCurrency returns the universal shape', () => {
    assert.deepEqual(getCurrency('eur'), { isoCode: 'EUR', name: 'Euro', nativeName: 'Euro', symbol: '€' })
    assert.equal(getCurrency('JPY')?.nativeName, '日本円')
    assert.equal(getCurrency('JPY', { locale: 'de' })?.name, 'Japanischer Yen')
    assert.equal(getCurrency('JPY', { locale: 'not a locale!!' })?.name, 'Japanese Yen')
})

test('getCurrency returns undefined for invalid input', () => {
    assert.equal(getCurrency(undefined), undefined)
    assert.equal(getCurrency(''), undefined)
    assert.equal(getCurrency('ZZZ'), undefined)
    assert.equal(getCurrency('US'), undefined)
})

test('every currency resolves symbol and names', () => {
    const problems = []

    for (const code of currencyCodes) {
        const currency = getCurrency(code)
        if (!currency) {
            problems.push(`${code}: missing currency data`)
            continue
        }
        if (!currency.symbol) problems.push(`${code}: empty symbol`)
        if (currency.name === code) problems.push(`${code}: name fell back to code`)
        if (!currency.nativeName) problems.push(`${code}: missing native name`)
    }

    assert.deepEqual(problems, [])
})

test('getLanguage returns names in the requested locale', () => {
    assert.deepEqual(getLanguage('fr'), { isoCode: 'fr', name: 'French', nativeName: 'Français' })
    assert.equal(getLanguage('FR', { locale: 'es' })?.name, 'Francés')
    assert.equal(getLanguage('fr', { locale: 'not a locale!!' })?.name, 'French')
})

test('getLanguage returns undefined for invalid input', () => {
    assert.equal(getLanguage(undefined), undefined)
    assert.equal(getLanguage(''), undefined)
    assert.equal(getLanguage('not a code'), undefined)
})

test('getTimezone returns offset for a given date', () => {
    const winter = new Date('2024-01-15T12:00:00Z')
    const summer = new Date('2024-07-15T12:00:00Z')

    assert.equal(getTimezone('America/New_York', { date: winter })?.offset, -300)
    assert.equal(getTimezone('America/New_York', { date: summer })?.offset, -240)
    assert.equal(getTimezone('Europe/London', { date: winter })?.offset, 0)
    assert.equal(getTimezone('Europe/London', { date: summer })?.offset, 60)
    assert.equal(getTimezone('Asia/Kolkata', { date: winter })?.offset, 330)
})

test('getTimezone resolves countries, aliases and zones without a country', () => {
    const newYork = getTimezone('America/New_York')
    assert.equal(newYork?.id, 'America/New_York')
    assert.equal(newYork?.countryCode, 'US')
    assert.ok(newYork?.countryCodes.includes('US'))

    assert.equal(getTimezone('Asia/Calcutta')?.countryCode, 'IN')
    assert.equal(getTimezone('Europe/Kiev')?.countryCode, 'UA')

    const utc = getTimezone('UTC')
    assert.equal(utc?.offset, 0)
    assert.equal(utc?.countryCode, undefined)
    assert.deepEqual(utc?.countryCodes, [])
})

test('getTimezone returns undefined for invalid input', () => {
    assert.equal(getTimezone(undefined), undefined)
    assert.equal(getTimezone(''), undefined)
    assert.equal(getTimezone('Nope/Zone'), undefined)
    assert.equal(getTimezone('constructor'), undefined)
    assert.equal(getTimezone('America/New_York', { date: new Date('invalid') }), undefined)
})

test('every timezone resolves through getTimezone', () => {
    const problems = []

    for (const zone of timezoneIds) {
        const timezone = getTimezone(zone)
        if (!timezone) problems.push(`${zone}: not resolved`)
        else if (!/^[A-Z]{2}$/.test(timezone.countryCode ?? '')) problems.push(`${zone}: no country code`)
    }

    assert.deepEqual(problems, [])
})
