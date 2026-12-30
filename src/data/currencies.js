// The currencies a reader can pick on a page with prices in Egyptian pounds.
// The first ten are the ones the guides must offer; the rest stand only while the
// exchange-rate source covers them (scripts/fetch-rates.mjs drops any it does not).
// Names are never written here: the browser and the build name them with Intl.
export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'SAR', 'AED', 'KWD', 'TRY', 'JPY', 'CNY', 'INR',
  'EGP', 'QAR', 'OMR', 'BHD', 'JOD', 'CHF', 'CAD', 'AUD', 'NZD', 'SEK', 'NOK', 'DKK',
  'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'RSD', 'UAH', 'RUB', 'ILS', 'MAD', 'TND', 'DZD',
  'PKR', 'BDT', 'LKR', 'THB', 'MYR', 'SGD', 'HKD', 'KRW', 'IDR', 'VND', 'PHP',
  'ZAR', 'BRL', 'MXN', 'ARS', 'CLP', 'COP', 'PEN',
];
export const REQUIRED = CURRENCIES.slice(0, 10);
