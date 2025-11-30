import { CommonModule } from '@angular/common'
import { Component, inject, Input, OnInit, signal } from '@angular/core'
import { ApiCallsService } from '../../api-call/api-calls.service'
import { Estate, fromBackendDocument } from '../../models/estate.model'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatIconModule } from '@angular/material/icon'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatCardModule } from '@angular/material/card'
import { MatButtonModule } from '@angular/material/button'
import { BathDescriptionPipe } from '../../utils/BathDescriptionPipe'
import { BedDescriptionPipe } from '../../utils/bedDescriptionPipe'
import { SqftRoundedPipe } from '../../utils/SqftRoundedPipe'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatSelectModule } from '@angular/material/select'
import { Router, RouterLink } from '@angular/router'

@Component({
  selector: 'app-estate-view',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    BathDescriptionPipe,
    BedDescriptionPipe,
    SqftRoundedPipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
  ],
  templateUrl: './estate-view.component.html',
  styleUrls: ['./estate-view.component.css'],
})
export class EstateViewComponent implements OnInit {
  // Tracks whether the estate data is currently being fetched or an operation is in progress
  isLoading = signal(false)

  // Indicates whether the component is in "edit mode" (form) or "view mode"
  isEditing = signal(false)

  // Router is injected to allow redirection after destructive actions like delete
  router = inject(Router)

  // Holds any user-facing error message to display in the UI
  error: string | null = null

  // Identifier of the estate provided by the parent component; mandatory to load the correct record
  @Input({ required: true }) estateId!: string

  // Currently displayed estate data in read-only mode
  estate: Estate | null = null

  // Editable copy of the estate used as a buffer so unsaved changes do not affect the original model
  estateToEdit: Estate = {
    _id: '',
    address: '',
    type: '',
    state: '',
    actualPrice: 0,
    discountedPrice: 0,
    beds: 0,
    bath: 0,
    propertySqft: 0,
    urlExterior: '',
    urlInterior: '',
  }

  constructor(private apiService: ApiCallsService) {}

  ngOnInit(): void {
    // When the component is initialized, load the estate details from the backend
    this.isLoading.set(true)
    this.apiService.getEstateById(this.estateId).subscribe({
      next: (data) => {
        // Normalize backend payload into the front-end Estate model before binding to the UI
        this.estate = fromBackendDocument(data)
        this.isLoading.set(false)
      },
      error: (err) => {
        // Show a simple error message if loading fails
        this.error = 'Failed to load estate data.'
        this.isLoading.set(false)
      },
    })
  }

  saveEstate(): void {
    // If for any reason there is no editable estate, do not attempt to save
    if (!this.estateToEdit) {
      return
    }

    // Persist the edited estate to the backend; on success, sync view model and exit edit mode
    this.apiService.updateEstate(this.estateId, this.estateToEdit).subscribe({
      next: (data) => {
        this.estate = fromBackendDocument(data)
        this.isEditing.set(false)
      },
      error: (err) => {
        // Show a simple error message if update fails
        this.error = 'Failed to update estate data.'
      },
    })
  }

  deleteEstate(): void {
    // Trigger deletion on the backend; on success, redirect user away from now-invalid detail page
    this.apiService.deleteEstate(this.estateId).subscribe({
      next: () => {
        // After successful deletion, navigate back to a safe landing page
        this.router.navigate(['/dashboard'])
      },
      error: (err) => {
        // Show a simple error message if deletion fails
        this.error = 'Failed to delete estate.'
      },
    })
  }

  // Format price as localized currency string; return placeholder if invalid
  formatPrice(p?: number | null) {
    if (!p && p !== 0) return '--'
    return p.toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    })
  }

  editEstate(): void {
    // Prevent entering edit mode if there is no estate loaded or editing is already in progress
    if (!this.estate || this.isEditing()) {
      return
    }

    // Create an editable snapshot of the current estate so changes can be discarded if needed
    this.estateToEdit = { ...(this.estate as Estate) }
    this.isEditing.set(true)
  }

  cancelEdit(): void {
    // Exit edit mode and reset the editable copy back to the last saved values
    this.isEditing.set(false)
    this.estateToEdit = { ...(this.estate as Estate) }
  }

  // Default exterior image if none is provided or if the provided one fails to load
  fallbackExterior =
    'https://www.investopedia.com/thmb/kHA5EKXacpmwFx0RDvZ8VcLu7A4=/750x0/filters:no_upscale():max_bytes(150000):strip_icc()/GettyImages-898383411-7fbd41a7115f48189bd835265ac62277.jpg'

  // Default interior image if none is provided or if the provided one fails to load
  fallbackInterior =
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=60'

  get imageUrl(): string {
    // Prefer exterior image; fall back to alternative fields or default
    return (
      this.estate?.urlExterior ||
      (this.estate as any)?.imageUrl ||
      this.fallbackExterior
    )
  }

  get altImageUrl(): string {
    // Prefer interior image; fall back to alternative fields or default
    return (
      this.estate?.urlInterior ||
      (this.estate as any)?.altImageUrl ||
      this.fallbackInterior
    )
  }

  // Handle error loading exterior image by setting fallback
  onExteriorError(e: Event) {
    ;(e.target as HTMLImageElement).src = this.fallbackExterior
  }

  // Handle error loading interior image by setting fallback
  onInteriorError(e: Event) {
    ;(e.target as HTMLImageElement).src = this.fallbackInterior
  }
}
