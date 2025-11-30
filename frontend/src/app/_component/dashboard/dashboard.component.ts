import { Component, OnInit, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Estate, fromBackendDocument } from '../../models/estate.model'
import { EstateCardComponent } from '../estate-card/estate-card.component'
import { ApiCallsService } from '../../api-call/api-calls.service'
import { MatButtonModule } from '@angular/material/button'
import { finalize, map } from 'rxjs'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { RouterModule } from '@angular/router'
import { MatExpansionModule } from '@angular/material/expansion'

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    EstateCardComponent,
    MatButtonModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    RouterModule,
    MatExpansionModule,
    FormsModule,
  ],

  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  estates: Estate[] = [] // List of estates currently displayed in the dashboard
  estates_suggestions: Estate[] = [] // Current autocomplete suggestions shown under the search field

  loading = false // Indicates to the UI that data is being fetched
  error: string | null = null // Holds a human-readable error message to display when something goes wrong

  pageSize = 30 // Number of estates to show per page
  page = 1 // Current page index
  total = 0 // Total number of estates available on the backend (for pagination)

  queryValue = '' // Current raw search query typed by the user
  queryValueVector: string = '' // Current raw vector search query typed by the user

  constructor(private backend_api: ApiCallsService) {}

  ngOnInit(): void {
    // When the component is initialized, immediately load the first page of results
    this.loadEstatesPage(this.page)
    // Initialize autocomplete with an empty query.
    this.autocomplete('')
  }

  // Search estates by address
  searchByAddress() {
    if (!this.queryValue) return

    this.loading = true // Inform the UI that a search is running

    this.backend_api.searchEstatesByAddress(this.queryValue).subscribe({
      next: ({ items, total }) => {
        // Keep track of how many search results exist server-side
        this.total = total

        // normalize backend docs into Estate models
        this.estates = Array.isArray(items)
          ? items.map(fromBackendDocument)
          : []

        // Reset pagination to the first page of search results
        this.page = 1
        this.loading = false
      },

      error: (err) => {
        // Preserve a human-readable error to display in the UI
        this.error = err?.message ?? 'Search failed'
        this.loading = false
      },
    })
  }

  // Trigger a search that uses vector embeddings for semantic similarity instead of plain text matching
  searchByVector() {
    if (!this.queryValueVector) return

    // Signal to the UI that a search is in progress
    this.loading = true

    this.backend_api.hybridSearchEstates(this.queryValueVector).subscribe({
      next: ({ results, count }) => {
        // Keep track of how many search results exist server-side
        this.total = count

        // Convert backend vector search results into Estate models
        this.estates = Array.isArray(results)
          ? results.map(fromBackendDocument)
          : []

        // Reset pagination to the first page of search results
        this.page = 1
        this.loading = false
      },

      error: (err) => {
        // Preserve a human-readable error to display in the UI
        this.error = err?.message ?? 'Search failed'
        this.loading = false
      },
    })
  }

  // Refresh the autocomplete suggestion list
  autocomplete(query: string): void {
    // This helper is kept callable from multiple places to avoid duplicating logic
    this.backend_api.autocompleteEstates(query).subscribe({
      next: (results) => {
        // Safely convert backend results into Estate models for consistent use in the UI
        this.estates_suggestions = Array.isArray(results.results)
          ? results.results.map(fromBackendDocument)
          : []
      },
      // On error, clear suggestions to avoid showing stale data
      error: () => (this.estates_suggestions = []),
    })
  }

  // When the user picks an option from the autocomplete dropdown,
  // sync the selected value into the query input model.
  onOptionSelected(event: MatAutocompleteSelectedEvent) {
    const value = event.option.value ?? event.option.viewValue
    this.queryValue = typeof value === 'string' ? value : ''
  }

  // When the user types in the search field, update the query model and refresh suggestions.
  onKeyup(event: KeyboardEvent): void {
    const target = event.target as HTMLInputElement | null
    if (!target) return
    this.queryValue = target.value
    this.autocomplete(target.value)
  }

  // Reset the dashboard to its initial state, clearing search and reloading first page
  resetDashboard(): void {
    this.queryValue = ''
    this.estates_suggestions = []
    this.loadEstatesPage(1)
    this.autocomplete('')
  }

  // Fetches a specific page of estates and updates the UI state accordingly
  loadEstatesPage(page: number): void {
    // Tell the UI that a new request is in progress and clear any previous error
    this.loading = true
    this.error = null

    // Calculate how many items to skip so the backend returns the correct page
    const skip = (page - 1) * this.pageSize

    this.backend_api
      // Request a slice of estates from the backend based on pageSize and skip
      .getNYEstates(this.pageSize, skip) // Observable<{ items; total }>
      .pipe(
        // Normalize and transform the raw backend response into domain objects
        map((res) => {
          // Ensure total is always defined to keep pagination logic robust
          const total = res.total ?? 0
          // Ensure items is always a valid array, even if backend behaves unexpectedly
          const items = Array.isArray(res.items) ? res.items : []

          // Convert each raw backend document into a strongly typed Estate model
          return {
            total,
            items: items.map(fromBackendDocument),
          }
        }),
        // Ensure the loading state is reset when the request finishes, regardless of success or error
        finalize(() => {
          this.loading = false
        }),
      )
      .subscribe({
        // When the request succeeds, update the list, total count and current page
        next: ({ total, items }) => {
          this.total = total
          this.estates = items
          this.page = page
        },
        // When the request fails, capture a user-friendly error message
        error: (err) => {
          this.error = err?.message ?? 'Unknown error'
        },
      })
  }

  // Move one page forward, if there is another page available
  nextPage() {
    const maxPage = Math.max(1, Math.ceil(this.total / this.pageSize))
    if (this.page < maxPage) this.loadEstatesPage(this.page + 1)
  }

  // Move one page backward, stopping at the first page
  prevPage() {
    if (this.page > 1) this.loadEstatesPage(this.page - 1)
  }

  // Jump directly to a given page number, clamped between 1 and the last page
  goToPage(n: number) {
    const maxPage = Math.max(1, Math.ceil(this.total / this.pageSize))
    const target = Math.min(maxPage, Math.max(1, n))
    this.loadEstatesPage(target)
  }

  // Builds a compact, human-friendly pagination list.
  getPageList(): Array<number | '...'> {
    const total = this.getTotalPages() // Total number of available pages
    const current = this.page // Currently selected page
    const result: Array<number | '...'> = [] // Final list mixing page numbers and ellipses

    // If the total number of pages is small, show all pages directly, no need for ellipses
    if (total <= 7) {
      for (let i = 1; i <= total; i++) result.push(i)
      return result
    }

    // Always include the first page
    result.push(1)

    // Determine the range of pages to show around the current page,
    // ensuring at least one page before and after when possible.
    const left = Math.max(2, current - 1)
    const right = Math.min(total - 1, current + 1)

    // Add an ellipsis when there is a hidden gap between page 1 and the middle block,
    if (left > 2) result.push('...')

    // Add the calculated range of pages around the current page
    for (let i = left; i <= right; i++) {
      result.push(i)
    }

    // Add an ellipsis when there is a gap between the middle block and the last page
    if (right < total - 1) result.push('...')

    // Always include the last page to give a clear navigation endpoint.
    result.push(total)

    return result
  }

  // This is used to display pagination information (e.g., "Page X of Y").
  getTotalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize))
  }
}
