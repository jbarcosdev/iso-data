import { getLanguageName } from './intl-names'
import { Language, LocaleOptions } from './types'

export function getLanguage(isoCode: string | undefined, options: LocaleOptions = {}): Language | undefined {
    if (!isoCode || typeof isoCode !== 'string') return undefined

    const code = isoCode.trim().toLowerCase()
    if (!code) return undefined

    const name = getLanguageName(code, options.locale || 'en') ?? getLanguageName(code, 'en')
    if (!name) return undefined

    return { isoCode: code, name, nativeName: getLanguageName(code, code) ?? name }
}
