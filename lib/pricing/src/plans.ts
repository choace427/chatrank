export const plans = [
  'inactive',
  'core',
  'plus',
  'pro',
] as const

type PlanMetadata = {
  title: string
  prices: {
    usd: number
  }
  stripe: {
    productId: {
      dev: string
      prod: string
    }
    priceId: {
      dev: string
      prod: string
    } 
  }
}

export const planMetadata = {
  inactive: {
    title: 'Inactive',
    prices: {
      usd: 0,
    },
    stripe: {
      productId: {
        dev: '',
        prod: '',
      },
      priceId: {
        dev: '',
        prod: '',
      }
    }
  },
  core: {
    title: 'Core',
    prices: {
      usd: 249,
    },
    stripe: {
      productId: {
        dev: 'prod_SKk4BIEFy73Itz',
        prod: 'prod_S6MpVbRVJSjdmQ',
      },
      priceId: {
        dev: 'price_1RQ4a6K9WRcQxeeGTCrT4HTx',
        prod: 'price_1RH7J1K9WRcQxeeGFFc7FTTM',
      }
    }
  },
  plus: {
    title: 'Plus',
    prices: {
      usd: 499,
    },
    stripe: {
      productId: {
        dev: 'prod_SKk45sYAK4AY4i',
        prod: 'prod_SKjzCzr0CkvOrv',
      },
      priceId: {
        dev: 'price_1RQ4aMK9WRcQxeeGDTXb7Yjb',
        prod: 'price_1RQ4VoK9WRcQxeeG4txvauo8',
      }
    }
  },
  pro: {
    title: 'Pro',
    prices: {
      usd: 999,
    },
    stripe: {
      productId: {
        dev: 'prod_SKk4Uh0S49TWNH',
        prod: 'prod_SKk0F229Riqdmn',
      },
      priceId: {
        dev: 'price_1RQ4akK9WRcQxeeGB0THMQLK',
        prod: 'price_1RQ4W4K9WRcQxeeGeg8bHoof',
      }
    }
  },
} as const satisfies Record<typeof plans[number], PlanMetadata>

export const getPlanByPriceId = (priceId: string): Plan => {
  for (const [plan, metadata] of Object.entries(planMetadata)) {
    if (metadata.stripe.priceId.dev === priceId || metadata.stripe.priceId.prod === priceId) {
      return plan as Plan
    }
    if (metadata.stripe.productId.dev === priceId || metadata.stripe.productId.prod === priceId) {
      return plan as Plan
    }
  }
  return 'inactive'
}

export type Plan = (typeof plans)[number]
export type SelectablePlan = 'core' | 'plus' | 'pro'

const plansSet = new Set(plans)
export const toPlan = (planRaw: any): Plan => {
  if (typeof planRaw !== 'string') {
    return 'inactive'
  }
  if (!plansSet.has(planRaw as Plan)) {
    return 'inactive'
  }
  return planRaw as Plan
}

export const toSelectablePlan = (planRaw: string | null): SelectablePlan | null => {
  if (!planRaw) {
    return null
  }
  const plan = toPlan(planRaw)
  if (plan === 'inactive') {
    return null
  }
  return plan
}

const inheritanceRaw: Record<Plan, Set<Plan>> = {
  inactive: new Set(),
  core: new Set(),
  plus: new Set(['core']),
  pro: new Set(['plus', 'core']),
}

export const canUsePlanFeature = (plan: Plan, feature: Plan) => {
  return plan === feature || inheritanceRaw[plan].has(feature) 
}

export const makePlanChecker = (plan: Plan) => (feature: Plan) => {
  return canUsePlanFeature(plan, feature)
}
