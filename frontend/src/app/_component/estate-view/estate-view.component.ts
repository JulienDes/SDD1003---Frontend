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
  isLoading = signal(false)
  isEditing = signal(false)

  router = inject(Router)

  error: string | null = null

  @Input({ required: true }) estateId!: string

  estate: Estate | null = null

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
    this.isLoading.set(true)
    this.apiService.getEstateById(this.estateId).subscribe({
      next: (data) => {
        this.estate = fromBackendDocument(data)
        this.isLoading.set(false)
      },
      error: (err) => {
        this.error = 'Failed to load estate data.'
        this.isLoading.set(false)
      },
    })
  }

  editEstate(): void {
    if (!this.estate || this.isEditing()) {
      return
    }
    this.estateToEdit = { ...(this.estate as Estate) }
    this.isEditing.set(true)
  }

  cancelEdit(): void {
    this.isEditing.set(false)
    this.estateToEdit = { ...(this.estate as Estate) }
  }

  saveEstate(): void {
    if (!this.estateToEdit) {
      return
    }

    this.apiService.updateEstate(this.estateId, this.estateToEdit).subscribe({
      next: (data) => {
        this.estate = fromBackendDocument(data)
        this.isEditing.set(false)
      },
      error: (err) => {
        this.error = 'Failed to update estate data.'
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
