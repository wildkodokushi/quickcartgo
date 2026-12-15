import { GEO_COUNTRY_CODES, NOMINATIM_URL } from '../config'

export type City = {
    name: string
    label: string
    lat: number
    lon: number
}

export type AddressSuggestion = {
    street: string
    lat: number
    lon: number
}

type NominatimAddress = {
    house_number?: string
    road?: string
    pedestrian?: string
    footway?: string
    city?: string
    town?: string
    village?: string
    municipality?: string
    hamlet?: string
    state?: string
}

type NominatimItem = {
    place_id: number
    lat: string
    lon: string
    name?: string
    address?: NominatimAddress
    error?: string
}

function settlementName(address?: NominatimAddress): string | undefined {
    return address?.city ?? address?.town ?? address?.village ?? address?.municipality ?? address?.hamlet
}

function formatStreet(address?: NominatimAddress): string {
    const road = address?.road ?? address?.pedestrian ?? address?.footway

    if (!road) return ''

    return address?.house_number ? `${road}, ${address.house_number}` : road
}

async function nominatim<T>(
    path: string,
    params: Record<string, string | number>,
    signal?: AbortSignal
): Promise<T> {
    const url = new URL(`${NOMINATIM_URL}${path}`)

    const all = { format: 'jsonv2', addressdetails: 1, 'accept-language': 'ru', ...params }

    for (const [key, value] of Object.entries(all)) {
        url.searchParams.set(key, String(value))
    }

    const res = await fetch(url, { signal })

    if (!res.ok) {
        throw new Error(`Сервис адресов недоступен (${res.status})`)
    }

    return res.json()
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
    const items = await nominatim<NominatimItem[]>(
        '/search',
        { q: query, featuretype: 'settlement', countrycodes: GEO_COUNTRY_CODES, limit: 10 },
        signal
    )

    const seen = new Set<string>()
    const cities: City[] = []

    for (const item of items) {
        const name = item.name ?? settlementName(item.address)

        if (!name) continue

        const state = item.address?.state
        const label = state ? `${name} (${state})` : name

        if (seen.has(label)) continue
        seen.add(label)

        cities.push({ name, label, lat: Number(item.lat), lon: Number(item.lon) })
    }

    return cities
}

export async function searchAddresses(
    city: { name: string; lat: number; lon: number },
    text: string,
    signal?: AbortSignal
): Promise<AddressSuggestion[]> {
    const d = 0.35

    const items = await nominatim<NominatimItem[]>(
        '/search',
        {
            q: `${text}, ${city.name}`,
            countrycodes: GEO_COUNTRY_CODES,
            limit: 8,
            viewbox: `${city.lon - d},${city.lat + d},${city.lon + d},${city.lat - d}`,
            bounded: 1,
        },
        signal
    )

    const seen = new Set<string>()
    const result: AddressSuggestion[] = []

    for (const item of items) {
        const street = formatStreet(item.address)

        if (!street || seen.has(street)) continue
        seen.add(street)

        result.push({ street, lat: Number(item.lat), lon: Number(item.lon) })
    }

    return result
}

export async function reverseGeocode(
    lat: number,
    lon: number,
    signal?: AbortSignal
): Promise<{ street: string; city?: string }> {
    const item = await nominatim<NominatimItem>('/reverse', { lat, lon, zoom: 18 }, signal)

    if (item.error) return { street: '' }

    return {
        street: formatStreet(item.address),
        city: settlementName(item.address),
    }
}