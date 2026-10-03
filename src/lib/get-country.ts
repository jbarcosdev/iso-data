import { countries, CountryCode } from '../data'
import { getCurrency } from './get-currency'
import { getLanguage } from './get-language'
import { getRegionName, isEnglishLocale } from './intl-names'
import { getTimezoneIdsFromCountryCode } from './timezone-lookup'
import { Country, LocaleOptions } from './types'

interface CountryEntry {
    name: string
    language: string
    currency: string
}

export function getCountry(isoCode: CountryCode | (string & {}) | undefined, options: LocaleOptions = {}): Country | undefined {
    if (!isoCode || typeof isoCode !== 'string') return undefined

    const code = isoCode.trim().toUpperCase()
    const entry = (countries as Record<string, CountryEntry>)[code]
    if (!entry) return undefined

    const name = isEnglishLocale(options.locale) ? entry.name : getRegionName(code, options.locale!) ?? entry.name
    const nativeName = entry.language === 'en' ? entry.name : getRegionName(code, entry.language) ?? entry.name

    return {
        isoCode: code,
        name,
        nativeName,
        language: getLanguage(entry.language, options) ?? { isoCode: entry.language, name: entry.language, nativeName: entry.language },
        currency: getCurrency(entry.currency, options) ?? { isoCode: entry.currency, name: entry.currency, nativeName: entry.currency, symbol: entry.currency },
        timezones: getTimezoneIdsFromCountryCode(code)
    }
}
