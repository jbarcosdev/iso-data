import { CurrencyCode, currencies } from '../data'
import { getCurrencyName, getCurrencySymbol } from './intl-names'
import { Currency, LocaleOptions } from './types'

export function getCurrency(isoCode: CurrencyCode | (string & {}) | undefined, options: LocaleOptions = {}): Currency | undefined {
    if (!isoCode || typeof isoCode !== 'string') return undefined

    const code = isoCode.trim().toUpperCase()
    const name = getCurrencyName(code, options.locale || 'en') ?? getCurrencyName(code, 'en')
    if (!name) return undefined

    const nativeLanguage = (currencies as Record<string, { language: string }>)[code]?.language ?? 'en'

    return {
        isoCode: code,
        name,
        nativeName: getCurrencyName(code, nativeLanguage) ?? name,
        symbol: getCurrencySymbol(code) ?? code
    }
}
