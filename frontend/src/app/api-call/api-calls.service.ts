import { Injectable } from '@angular/core'
import { HttpClient, HttpParams } from '@angular/common/http'
import { catchError, map, Observable, retry, timer } from 'rxjs'
import { Estate, toBackendDocument } from '../models/estate.model'
import {
  MlModel,
  PredictPriceRequestPayload,
  PredictResponse,
} from '../models/Prediction.model'

@Injectable({
  providedIn: 'root',
})
export class ApiCallsService {
  constructor(private http: HttpClient) {}

  // Production and development base URLs
  apiProd: string = 'http://127.0.0.1:8000'
  apiDev: string = 'http://127.0.0.1:8000'

  // The api currently used; default to dev
  apiUsed: string = this.apiDev

  // Fetch paginated list of estates from backend `/estates` route
  getNYEstates(
    limit = 27,
    skip = 0,
  ): Observable<{ items: any[]; total: number }> {
    return (
      this.http
        // Request estate listings from the configured API, expecting a paginated response
        .get<{ items: any[]; total: number }>(`${this.apiUsed}/estates`, {
          // Ask the server explicitly for JSON
          headers: { Accept: 'application/json' },
          // Apply pagination so we don't load all estates at once
          params: new HttpParams()
            .set('limit', limit.toString()) // Limit how many estates are returned in a single call
            .set('skip', skip.toString()), // Skip a number of estates to support paging through results
        })
        .pipe(
          // Automatically retry transient failures so callers don't have to handle flaky network/API
          retry({
            count: 3,
            delay: (_, retryCount) =>
              // Use exponential backoff to avoid hammering the API when it's under stress
              timer(Math.pow(2, retryCount) * 1000),
          }),

          // Normalize the response
          map((data) => {
            const items = Array.isArray(data?.items) ? data.items : []
            // Fall back to the number of items when it's missing or invalid
            const total =
              typeof data?.total === 'number' ? data.total : items.length

            return { items, total }
          }),

          // Convert HTTP errors to thrown errors so callers can handle them
          catchError(() => {
            throw new Error('Failed to fetch estates from API.')
          }),
        )
    )
  }

  // Search estates by address (or name field) via the `/estates/search` endpoint. Returns paginated-like response { items, total }
  searchEstatesByAddress(
    address: string,
  ): Observable<{ items: any[]; total: number }> {
    // Always send the user’s input as the search term for the backend to interpret
    let params = new HttpParams().set('address', address)

    return this.http
      .get<{ items: any[]; total: number }>(`${this.apiUsed}/estates/search`, {
        headers: { Accept: 'application/json' },
        params,
      })
      .pipe(
        // Automatically retry transient failures so callers don't have to handle flaky network/API
        retry({
          count: 3,
          delay: (_, retryCount) =>
            // Use exponential backoff to avoid hammering the API when it's under stress
            timer(Math.pow(2, retryCount) * 1000),
        }),

        // Normalize backend response into a safe structure
        map((data) => {
          const items = Array.isArray(data?.items) ? data.items : []
          const total =
            typeof data?.total === 'number' ? data.total : items.length
          return { items, total }
        }),

        // Convert HTTP errors to thrown errors so callers can handle them
        catchError(() => {
          throw new Error('Failed to search estates by name from API.')
        }),
      )
  }

  // Request autocomplete suggestions for estates based on a free-text query.
  autocompleteEstates(query: string): Observable<{ results: any[] }> {
    return (
      this.http
        // Request
        .get<{ results: any[] }>(`${this.apiUsed}/autocomplete`, {
          // Ask the server explicitly for JSON
          headers: { Accept: 'application/json' },
          // Send the current user input as the query term used for suggestion generation
          params: new HttpParams().set('query', query),
        })
        .pipe(
          // Automatically retry transient failures so callers don't have to handle flaky network/API
          retry({
            count: 3,
            delay: (_, retryCount) =>
              // Use exponential backoff to avoid hammering the API when it's under stress
              timer(Math.pow(2, retryCount) * 1000),
          }),

          // Normalize the response
          map((data) => {
            const results = Array.isArray(data?.results) ? data.results : []
            // Fall back to the number of items when it's missing or invalid

            return { results }
          }),

          // Convert HTTP errors to thrown errors so callers can handle them
          catchError(() => {
            throw new Error('Failed to fetch estates from API.')
          }),
        )
    )
  }

  // Run hybrid semantic + numeric search via `/estates/hybridSearch`
  hybridSearchEstates(
    query: string,
    limit = 10,
  ): Observable<{ results: any[]; count: number }> {
    const params = new HttpParams()
      .set('query', query)
      .set('limit', limit.toString())

    return this.http
      .get<{ results: any[]; count: number }>(
        `${this.apiUsed}/estates/hybridSearch`,
        {
          headers: { Accept: 'application/json' },
          params,
        },
      )
      .pipe(
        // Apply the same retry/backoff logic for consistent error handling across methods
        retry({
          count: 3,
          delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
        }),
        // Normalize the hybrid search response into a predictable shape
        map((data) => {
          const results = Array.isArray(data?.results) ? data.results : []
          const count =
            typeof data?.count === 'number' ? data.count : results.length
          return { results, count }
        }),
        catchError(() => {
          throw new Error('Failed to run hybrid search on estates via API.')
        }),
      )
  }

  // Fetch a single estate by its id from `/estates/{id}`
  getEstateById(estateId: string): Observable<any> {
    return (
      this.http
        // Request
        .get<{ item: any }>(
          `${this.apiUsed}/estates/${encodeURIComponent(estateId)}`,
          // Ask the server explicitly for JSON
          {
            headers: { Accept: 'application/json' },
          },
        )
        .pipe(
          // Automatically retry transient failures so callers don't have to handle flaky network/API
          retry({
            count: 3,
            // Use exponential backoff to avoid hammering the API when it's under stress
            delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
          }),

          // Normalize response to return the estate item or null if missing
          map((data) => (data?.item ? data.item : null)),

          // Convert HTTP errors to thrown errors so callers can handle them
          catchError(() => {
            throw new Error('Failed to fetch estate by id from API.')
          }),
        )
    )
  }

  // Delete an estate by its id via the `/estates/{id}` endpoint
  deleteEstate(estateId: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(
        `${this.apiUsed}/estates/${encodeURIComponent(estateId)}`,
        {
          headers: { Accept: 'application/json' },
        },
      )
      .pipe(
        retry({
          count: 3,
          delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
        }),
        map((data) => (data?.message ? data : { message: 'Estate deleted' })),
        catchError(() => {
          throw new Error('Failed to delete estate via API.')
        }),
      )
  }

  // Update an existing estate by its id via the `/estates/{id}` endpoint
  updateEstate(estateId: string, estate: Estate): Observable<any> {
    const payload = toBackendDocument(estate)

    return this.http
      .put<{ item: any }>(
        `${this.apiUsed}/estates/${encodeURIComponent(estateId)}`,
        payload,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      )
      .pipe(
        retry({
          count: 3,
          delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
        }),
        map((data) => (data?.item ? data.item : null)),
        catchError(() => {
          throw new Error('Failed to update estate via API.')
        }),
      )
  }

  // Create a new estate via the `/estates` endpoint
  createEstate(estate: Estate): Observable<any> {
    const { _id: _ignored, ...payload } = toBackendDocument(estate)

    return this.http
      .post<{ item: any }>(`${this.apiUsed}/estates`, payload, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })
      .pipe(
        retry({
          count: 3,
          delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
        }),
        map((data) => (data?.item ? data.item : null)),
        catchError(() => {
          throw new Error('Failed to create estate via API.')
        }),
      )
  }

  // Predict price using the ML linear regression endpoint
  predictEstatePrice(
    model: MlModel,
    payload: PredictPriceRequestPayload,
  ): Observable<PredictResponse> {
    // Maps each ML model type to its dedicated backend prediction endpoint
    const endpointByModel: Record<MlModel, string> = {
      'linear-regression': 'predict/linear-regression',
      'random-forest': 'predict/random-forest',
      knn: 'predict/knn',
    }

    return (
      this.http
        // Triggers the prediction request so the backend can run inference
        .post<PredictResponse>(
          `${this.apiUsed}/ml/${endpointByModel[model]}`,
          payload,
          {
            // Ensures the backend interprets the request and response as JSON
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
            },
          },
        )
        .pipe(
          // Retries the request with exponential backoff to tolerate temporary API failures
          retry({
            count: 3,
            delay: (_, retryCount) => timer(Math.pow(2, retryCount) * 1000),
          }),

          // Converts API errors into a controlled application-level error
          catchError(() => {
            throw new Error('Failed to predict price via API.')
          }),
        )
    )
  }
}
