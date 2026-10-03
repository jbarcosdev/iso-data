export interface LocaleOptions {
    locale?: string
}

export interface TimezoneOptions {
    date?: Date
}

export interface Language {
    isoCode: string
    name: string
    nativeName: string
}

export interface Currency {
    isoCode: string
    name: string
    nativeName: string
    symbol: string
}

export interface Country {
    isoCode: string
    name: string
    nativeName: string
    language: Language
    currency: Currency
    timezones: string[]
}

export interface Timezone {
    id: string
    offset: number
    countryCode?: string
    countryCodes: string[]
}
