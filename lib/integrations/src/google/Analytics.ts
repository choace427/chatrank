import { z } from 'zod';

// Define Zod schema for the GA4 API response
const GA4RowSchema = z.object({
  dimensionValues: z.array(z.object({ value: z.string() })),
  metricValues: z.array(z.object({ value: z.string() })),
});

const GA4ResponseSchema = z.object({
  dimensionHeaders: z.array(z.object({ name: z.string() })),
  metricHeaders: z.array(z.object({ name: z.string() })),
  rows: z.array(GA4RowSchema).optional(), // Can be empty
  rowCount: z.number().optional(),
});

const RefreshTokenResponse = z.object({
  access_token: z.string(),
  expires_in: z.number(),  
  scope: z.string(),
  token_type: z.string(),
})

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0] // YYYY-MM-DD format
}

type ClientConfiguration = {
  propertyId: string;
  token: {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  }
  clientId: string;
  clientSecret: string;
}

type RefreshTokenResult = {
  didRefresh: true
  token: string
  expiresAt: number
} | {
  didRefresh: false
}

// Define client class
export class GoogleAnalyticsClient {
  private config: ClientConfiguration

  constructor(config: ClientConfiguration) {
    this.config = config
  }

  async refreshToken(force = false): Promise<RefreshTokenResult> {
    if (Date.now() < this.config.token.expiresAt && !force) {
      return {
        didRefresh: false
      }
    }
    const url = 'https://oauth2.googleapis.com/token'
    const body = {
      grant_type: 'refresh_token',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      refresh_token: this.config.token.refreshToken,
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(body),
    })
    const data = await res.json()
    const parsed = RefreshTokenResponse.safeParse(data)
    if (!parsed.success) {
      console.log(data)
      console.error(parsed.error.format())
      throw new Error('Invalid response from Google Analytics API')
    }
    this.config.token.accessToken = parsed.data.access_token
    this.config.token.expiresAt = Date.now() + parsed.data.expires_in * 1000
    return {
      didRefresh: true,
      token: parsed.data.access_token,
      expiresAt: Date.now() + parsed.data.expires_in * 1000
    }
  }

  /**
   * Fetch GA4 traffic by source and optional medium
   */
  async getTrafficBySource(source: string, medium?: string) {
    // Calculate dates for last 52 weeks
    const endDateRaw = new Date()
    const startDateRaw = new Date()
    startDateRaw.setDate(startDateRaw.getDate() - (52 * 7))

    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${this.config.propertyId}:runReport`;

    const body = {
      dateRanges: [{ startDate: formatDate(startDateRaw), endDate: formatDate(endDateRaw) }],
      dimensions: [
        { name: 'year' },
        { name: 'week' },
        { name: 'sessionSource' },
        { name: 'sessionMedium' },
      ],
      metrics: [
        { name: 'totalUsers' },
        { name: 'activeUsers' },
      ],
      dimensionFilter: {
        andGroup: {
          expressions: [
            {
              filter: {
                fieldName: 'sessionSource',
                stringFilter: {
                  matchType: 'EXACT',
                  value: source,
                },
              },
            },
            ...(medium ? [
              {
                filter: {
                  fieldName: 'sessionMedium',
                  stringFilter: {
                    matchType: 'EXACT',
                    value: medium,
                  },
                },
              },
            ] : []),
          ],
        },
      },
      orderBys: [
        { dimension: { dimensionName: 'year' }, desc: false },
        { dimension: { dimensionName: 'week' }, desc: false },
      ]
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.token.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API error (${res.status}): ${errorText}`);
    }

    const json = await res.json();
    const parsed = GA4ResponseSchema.safeParse(json);

    if (!parsed.success) {
      console.error(parsed.error.format());
      throw new Error('Invalid response from Google Analytics API');
    }

    return parsed.data;
  }

  /**
   * Get top landing pages and their metrics for traffic coming from specific UTM sources
   */
  async getTopLandingPages(utmSources: string[], dateRange: [Date, Date]) {

    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${this.config.propertyId}:runReport`;

    const body = {
      dateRanges: [{ 
        startDate: formatDate(dateRange[0]),
        endDate: formatDate(dateRange[1])
      }],
      dimensions: [
        { name: 'landingPage' },       // URL path of landing page
        { name: 'sessionSource' },      // UTM source
      ],
      metrics: [
        { name: 'totalUsers' },        // Total unique users
        { name: 'activeUsers' },        // Active users
        { name: 'newUsers' },          // First time users
      ],
      dimensionFilter: {
        orGroup: {
          expressions: utmSources.map(source => ({
            filter: {
              fieldName: 'sessionSource',
              stringFilter: {
                matchType: 'EXACT',
                value: source,
              },
            },
          })),
        },
      },
      orderBys: [
        { metric: { metricName: 'totalUsers' }, desc: true } // Sort by most users
      ],
      limit: 20 // Get top 20 pages
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.token.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API error (${res.status}): ${errorText}`);
    }

    const json = await res.json();
    const parsed = GA4ResponseSchema.safeParse(json);

    if (!parsed.success) {
      console.error(parsed.error.format());
      throw new Error('Invalid response from Google Analytics API');
    }

    return parsed.data;
  }
}