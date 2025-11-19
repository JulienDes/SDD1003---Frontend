import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Estate } from '../../models/estate.model'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'

@Component({
  selector: 'app-estate-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './estate-card.component.html',
  styleUrls: ['./estate-card.component.css'],
})
export class EstateCardComponent {
  @Input() estate?: Estate | null

  fallbackExterior =
    'https://www.investopedia.com/thmb/kHA5EKXacpmwFx0RDvZ8VcLu7A4=/750x0/filters:no_upscale():max_bytes(150000):strip_icc()/GettyImages-898383411-7fbd41a7115f48189bd835265ac62277.jpg'

  fallbackInterior =
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=60'

  get imageUrl(): string {
    return (
      this.estate?.urlExterior ||
      (this.estate as any)?.imageUrl ||
      this.fallbackExterior
    )
  }

  get altImageUrl(): string {
    return (
      this.estate?.urlInterior ||
      (this.estate as any)?.altImageUrl ||
      this.fallbackInterior
    )
  }

  // Appelé si <img> échoue
  onExteriorError(e: Event) {
    ;(e.target as HTMLImageElement).src = this.fallbackExterior
  }

  onInteriorError(e: Event) {
    ;(e.target as HTMLImageElement).src = this.fallbackInterior
  }

  formatPrice(p?: number | null) {
    if (!p && p !== 0) return '—'
    return p.toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    })
  }
}
