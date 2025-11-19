import { Injectable } from '@angular/core'
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http'
import {
  catchError,
  count,
  firstValueFrom,
  map,
  Observable,
  retry,
  timer,
} from 'rxjs'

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
}
