import { timezones, timezoneAliases } from '../data'

const zones = timezones as Record<string, string[]>
const aliases = timezoneAliases as Record<string, string>

let zonesByCountry: Map<string, string[]> | undefined

function resolveZone(timezone: string): string | undefined {
    if (Object.hasOwn(zones, timezone)) return timezone
    if (Object.hasOwn(aliases, timezone)) return aliases[timezone]

    try {
        const canonical = new Intl.DateTimeFormat('en-US', { timeZone: timezone }).resolvedOptions().timeZone
        if (Object.hasOwn(zones, canonical)) return canonical
        if (Object.hasOwn(aliases, canonical)) return aliases[canonical]
        return undefined
    } catch {
        return undefined
    }
}

export function getCountryCodesFromTimezone(timezone: string): string[] | undefined {
    const zone = resolveZone(timezone)
    return zone ? [...zones[zone]] : undefined
}

export function getTimezoneIdsFromCountryCode(countryCode: string): string[] {
    if (!zonesByCountry) {
        zonesByCountry = new Map()
        for (const [zone, codes] of Object.entries(zones)) {
            for (const code of codes) {
                const list = zonesByCountry.get(code)
                if (list) list.push(zone)
                else zonesByCountry.set(code, [zone])
            }
        }
    }

    return [...(zonesByCountry.get(countryCode) ?? [])]
}
