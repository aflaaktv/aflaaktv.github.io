// The currencies a reader can pick on a page with prices in Egyptian pounds.
// One order for every language, for readers anywhere: the most used currencies first, then by region.
// They stand only while the exchange-rate source covers them (scripts/fetch-rates.mjs drops any it does not).
// Names are never written here: the browser and the build name them with Intl.
export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'INR', 'JPY', 'CNY', 'CAD', 'AUD', 'CHF', 'BRL', 'MXN', 'KRW', 'IDR', 'TRY',
  'SGD', 'HKD', 'NZD', 'THB', 'MYR', 'VND', 'PHP', 'PKR', 'BDT', 'LKR',
  'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'RSD', 'UAH', 'RUB',
  'ZAR', 'AED', 'SAR', 'EGP', 'QAR', 'KWD', 'OMR', 'BHD', 'JOD', 'ILS', 'MAD', 'TND', 'DZD',
  'ARS', 'CLP', 'COP', 'PEN',
];
// Without these the rate file is not accepted.
export const REQUIRED = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'KWD', 'TRY', 'JPY', 'CNY', 'INR'];
