import { Component, inject } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatSelectModule } from '@angular/material/select'
import { Estate } from '../../models/estate.model'
import { ApiCallsService } from '../../api-call/api-calls.service'
import { Router, RouterLink } from '@angular/router'

@Component({
  selector: 'app-add-estate',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    FormsModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
  ],
  templateUrl: './add-estate.component.html',
  styleUrl: './add-estate.component.css',
})
export class AddEstateComponent {
  router = inject(Router)

  estateToEdit: Estate = {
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

  saveEstate(): void {
    this.apiService.createEstate(this.estateToEdit).subscribe({
      next: (response) => {
        console.log('Estate added successfully:', response)
        this.router.navigate(['/dashboard'])
      },
      error: (error) => {
        console.error('Error adding estate:', error)
        alert('An error occurred while adding the estate. Please try again.')
      },
    })
  }
}
