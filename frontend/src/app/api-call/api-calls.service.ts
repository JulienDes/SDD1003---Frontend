import { Injectable } from '@angular/core'
import { HttpClient, HttpParams } from '@angular/common/http'
import { catchError, map, Observable, retry, timer } from 'rxjs'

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
    limit?: number,
    skip?: number,
  ): Observable<{ items: any[]; total: number }> {
    // Always send the user’s input as the search term for the backend to interpret
    let params = new HttpParams().set('name', address)

    // Only add pagination params when the caller explicitly provides them
    if (typeof limit === 'number') params = params.set('limit', String(limit))
    if (typeof skip === 'number') params = params.set('skip', String(skip))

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
}
