import type { Tx } from './content'

/*
 * The countries an editor can put on the world map (About > "Pasar ekspor"). A pin sits on a port or the main city,
 * inside the part of the world the map draws (features/markets/lib/projection.ts), so nobody has to type coordinates.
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
  c('AE', 'United Arab Emirates', 'Uni Emirat Arab', 55.27, 25.2, 'left'),
  c('AU', 'Australia', 'Australia', 151.21, -33.87, 'left'),
  c('BD', 'Bangladesh', 'Bangladesh', 90.41, 23.81),
  c('BE', 'Belgium', 'Belgia', 4.4, 51.22, 'left'),
  c('BH', 'Bahrain', 'Bahrain', 50.58, 26.23, 'left'),
  c('BN', 'Brunei Darussalam', 'Brunei Darussalam', 114.94, 4.89),
  c('CA', 'Canada', 'Kanada', -79.38, 43.65),
  c('CH', 'Switzerland', 'Swiss', 8.54, 47.37),
  c('CN', 'China', 'Tiongkok', 121.47, 31.23, 'left'),
  c('DE', 'Germany', 'Jerman', 9.99, 53.55),
  c('DK', 'Denmark', 'Denmark', 12.57, 55.68),
  c('EG', 'Egypt', 'Mesir', 31.24, 30.04, 'left'),
  c('ES', 'Spain', 'Spanyol', -3.7, 40.42, 'left'),
  c('FR', 'France', 'Prancis', 2.35, 48.86, 'left'),
  c('GB', 'United Kingdom', 'Inggris', -0.13, 51.51, 'left'),
  c('HK', 'Hong Kong', 'Hong Kong', 114.17, 22.32),
  c('IN', 'India', 'India', 72.88, 19.08, 'left'),
  c('IT', 'Italy', 'Italia', 12.5, 41.9),
  c('JO', 'Jordan', 'Yordania', 35.93, 31.95, 'left'),
  c('JP', 'Japan', 'Jepang', 139.69, 35.69),
  c('KH', 'Cambodia', 'Kamboja', 104.92, 11.56),
  c('KR', 'South Korea', 'Korea Selatan', 126.98, 37.57),
  c('KW', 'Kuwait', 'Kuwait', 47.98, 29.38, 'left'),
  c('LK', 'Sri Lanka', 'Sri Lanka', 79.86, 6.93, 'left'),
  c('MM', 'Myanmar', 'Myanmar', 96.17, 16.84, 'left'),
  c('MO', 'Macau', 'Makau', 113.54, 22.2, 'left'),
  c('MU', 'Mauritius', 'Mauritius', 57.5, -20.16),
  c('MV', 'Maldives', 'Maladewa', 73.51, 4.18, 'left'),
  // Kota Kinabalu, clear of Singapore's pin
  c('MY', 'Malaysia', 'Malaysia', 116.07, 5.98),
  c('NL', 'Netherlands', 'Belanda', 4.9, 52.37),
  c('NZ', 'New Zealand', 'Selandia Baru', 168.66, -45.03, 'left'),
  c('OM', 'Oman', 'Oman', 58.41, 23.59),
  c('PH', 'Philippines', 'Filipina', 120.98, 14.6),
  c('PK', 'Pakistan', 'Pakistan', 67.01, 24.86),
  c('PL', 'Poland', 'Polandia', 21.01, 52.23),
  c('QA', 'Qatar', 'Qatar', 51.53, 25.29, 'left'),
  c('RU', 'Russia', 'Rusia', 37.62, 55.76),
  c('SA', 'Saudi Arabia', 'Arab Saudi', 39.19, 21.49, 'left'),
  c('SE', 'Sweden', 'Swedia', 18.07, 59.33),
  c('SG', 'Singapore', 'Singapura', 103.82, 1.35, 'left'),
  c('TH', 'Thailand', 'Thailand', 100.5, 13.76, 'left'),
  c('TR', 'Turkey', 'Turki', 28.98, 41.01),
  c('TW', 'Taiwan', 'Taiwan', 121.57, 25.03),
  c('US', 'United States', 'Amerika Serikat', -74.01, 40.71),
  c('VN', 'Vietnam', 'Vietnam', 106.63, 10.82),
  c('ZA', 'South Africa', 'Afrika Selatan', 31.02, -29.86, 'left'),
]

export const countryOf = (code: string) => COUNTRIES.find((k) => k.code === code)
