export interface PredictPriceRequestPayload {
  type: string
  beds: number
  bath: number
  propertysqft: number
  state: string
}

export interface PredictResponse {
  predicted_price: number
  inputs: PredictPriceRequestPayload
}

export type MlModel = 'linear-regression' | 'random-forest' | 'knn'
