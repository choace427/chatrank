

export const plans = [
  {
    key: 'go',
    name: 'Go',
    price: {
      monthly: {
        amount: 14,
        priceId: 'price_1QuKPRGFnktitRTHZvlXlU5i',
        devPriceId: 'price_1QuKqRGFnktitRTHUXP1zpCS',
      },
      annual: {
        amount: 12,
        priceId: 'price_1QuL5mGFnktitRTH72wG5Jey',
        devPriceId: 'price_1QuL48GFnktitRTHR3KhxWJc',
      }
    }
  },
] as const

export type Plan = typeof plans[number]
