import { AbstractAI } from '../interface'
import * as util from '../util'


export type QualitySimilarity = {
  affinities: {
    quality: string
    affinity: number,
    comparisons: {
      competitor: string
      affinity: number
    }[]
  }[]
}

export const getQualitySimilarity = async (
  qualities: string[],
  brand: string,
  competitorBrands: string[],
  ai: AbstractAI
): Promise<QualitySimilarity> => {
  // run competitor and main brand as separate to ensure we cache common embeddings and brand more
  const [brandResponse, qualitiesResponse, competitorResponse] = await Promise.all([
    ai.getEmbeddings([brand]),
    ai.getEmbeddings(qualities),
    competitorBrands.length ? ai.getEmbeddings(competitorBrands) : Promise.resolve({ results: [] })
  ])

  const brandVector = brandResponse.results[0][1]
  const competitorResults = competitorResponse.results
  const qualitiesResults = qualitiesResponse.results

  const affinities = qualitiesResults.map(([quality, vector]) => ({
    quality,
    affinity: util.cosineSimilarity(brandVector, vector),
    comparisons: competitorResults.map(([competitor, competitorVector]) => ({
      competitor,
      affinity: util.cosineSimilarity(competitorVector, vector)
    })),
  }))

  affinities.sort((a, b) => b.affinity - a.affinity)

  return { affinities }
}
