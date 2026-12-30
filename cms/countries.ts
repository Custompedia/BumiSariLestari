import type { Tx } from './content'

/*
 * The countries an editor can put on the world map (About > "Pasar ekspor"). A pin sits on a port or the main city,
 * inside the part of the world the map draws: South, Southeast and East Asia, for now. The Gulf and Europe come back with a wider map-frame.json (features/markets/lib/projection.ts), so nobody has to type coordinates.
 */

export interface Country {
  code: string
  name: Tx
  /** longitude, latitude of the pin */
  at: readonly [number, number]
  /** the side of the pin where the map leaves room for the name */
  side: 'left' | 'right'
}

const c = (code: string, en: string, id: string, lon: number, lat: number, side: Country['side'] = 'right'): Country => ({ code, name: { en, id }, at: [lon, lat], side })

export const COUNTRIES: readonly Country[] = [
  c('BD', 'Bangladesh', 'Bangladesh', 90.41, 23.81),
  c('BN', 'Brunei Darussalam', 'Brunei Darussalam', 114.94, 4.89),
  c('CN', 'China', 'Tiongkok', 121.47, 31.23, 'left'),
  c('HK', 'Hong Kong', 'Hong Kong', 114.17, 22.32, 'left'),
  c('IN', 'India', 'India', 72.88, 19.08, 'left'),
  c('JP', 'Japan', 'Jepang', 139.69, 35.69),
  c('KH', 'Cambodia', 'Kamboja', 104.92, 11.56),
  c('KR', 'South Korea', 'Korea Selatan', 126.98, 37.57, 'left'),
  c('LK', 'Sri Lanka', 'Sri Lanka', 79.86, 6.93, 'left'),
  c('MM', 'Myanmar', 'Myanmar', 96.17, 16.84, 'left'),
  c('MO', 'Macau', 'Makau', 113.54, 22.2, 'left'),
  c('MV', 'Maldives', 'Maladewa', 73.51, 4.18, 'left'),
  // Kota Kinabalu, clear of Singapore's pin
  c('MY', 'Malaysia', 'Malaysia', 116.07, 5.98),
  c('PH', 'Philippines', 'Filipina', 120.98, 14.6),
  c('PK', 'Pakistan', 'Pakistan', 67.01, 24.86),
  c('SG', 'Singapore', 'Singapura', 103.82, 1.35, 'left'),
  c('TH', 'Thailand', 'Thailand', 100.5, 13.76, 'left'),
  c('TW', 'Taiwan', 'Taiwan', 121.57, 25.03),
  c('VN', 'Vietnam', 'Vietnam', 106.63, 10.82),
]

export const countryOf = (code: string) => COUNTRIES.find((k) => k.code === code)
