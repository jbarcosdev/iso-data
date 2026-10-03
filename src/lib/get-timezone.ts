import { getCountryCodesFromTimezone } from './timezone-lookup'
import { Timezone, TimezoneOptions } from './types'

function getOffsetMinutes(timezone: string, date: Date): number | undefined {
    try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'longOffset' }).formatToParts(date)
        const value = parts.find(part => part.type === 'timeZoneName')?.value
        if (!value) return undefined
        if (value === 'GMT') return 0

        const match = value.match(/^GMT([+\-\u2212])(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?$/)
        if (!match) return undefined

        const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0) + Math.round(Number(match[4] ?? 0) / 60)
        if (minutes === 0) return 0

        return match[1] === '+' ? minutes : -minutes
    } catch {
        return undefined
    }
}

export function getTimezone(timezone: string | undefined, options: TimezoneOptions = {}): Timezone | undefined {
    if (!timezone || typeof timezone !== 'string') return undefined

    const id = timezone.trim()
    if (!id) return undefined

    const offset = getOffsetMinutes(id, options.date ?? new Date())
    if (offset === undefined) return undefined

    const countryCodes = getCountryCodesFromTimezone(id) ?? []

    return { id, offset, countryCode: countryCodes[0], countryCodes }
}
