import { CommonModule } from '@angular/common'
import { Component, computed, inject } from '@angular/core'
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms'
import { ApiCallsService } from '../../api-call/api-calls.service'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatSelectModule } from '@angular/material/select'
import { MatTooltipModule } from '@angular/material/tooltip'
import { RouterLink } from '@angular/router'
import {
  MlModel,
  PredictPriceRequestPayload,
} from '../../models/Prediction.model'

@Component({
  selector: 'app-estate-value-calculator',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    RouterLink,
  ],
  templateUrl: './estate-value-calculator.component.html',
  styleUrl: './estate-value-calculator.component.css',
})
export class EstateValueCalculatorComponent {
  private fb = inject(FormBuilder)

  // Lists available ML models so the UI stays aligned with backend capabilities
  modelOptions: MlModel[] = ['linear-regression', 'random-forest', 'knn']

  // Centralized options to ensure property type consistency across the app
  propertyTypes: string[] = [
    'Condo for sale',
    'Co-op for sale',
    'Townhouse for sale',
    'Multi-family home for sale',
    'Triplex',
    'Land for sale',
    'House for sale',
    'Foreclosure',
    'Contingent',
  ]

  // Standardized list of valid regions to avoid incorrect state inputs
  stateOptions: string[] = [
    'Brooklyn',
    'New York (city)',
    'Staten Island',
    'Bronx',
    'Flushing',
    'Manhattan',
    'Forest Hills',
    'Queens',
    'Jamaica',
    'Bayside',
    'Jackson Heights',
    'Rego Park',
    'Elmhurst',
    'Howard Beach',
    'Whitestone',
    'Woodside',
    'Astoria',
    'Corona',
    'Floral Park',
    'East Elmhurst',
  ]

  // Defines all required inputs for prediction and enforces minimum constraints
  form: FormGroup = this.fb.group({
    propertySqft: [0, [Validators.required, Validators.min(200)]],
    beds: [0, [Validators.required, Validators.min(0)]],
    baths: [0, [Validators.required, Validators.min(0)]],
    type: ['', Validators.required],
    state: ['', Validators.required],
    model: ['', Validators.required],
  })

  // Stores the computed prediction and additional derived metrics
  estimatedValue = 0
  pricePerSqft = 0

  // Tracks request status to allow loading indicators or UI feedback
  isLoading = false

  // Displays backend or validation errors to the user
  errorMessage = ''

  // Generates a contextual caption so users understand what the prediction refers to
  lastCaption = computed(() => {
    const state = this.form.get('state')?.value
    const type = this.form.get('type')?.value
    return `Based on ${type} in ${state}`
  })

  constructor(private backend_api: ApiCallsService) {}

  calculate(): void {
    // Prevents invalid submissions and ensures the user receives immediate feedback
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    // Normalizes form values to guarantee clean payload data for the API
    const sqft = Number(this.form.value.propertySqft) || 0
    const beds = Number(this.form.value.beds) || 0
    const baths = Number(this.form.value.baths) || 0
    const state = String(this.form.value.state || '')
    const type = String(this.form.value.type || '')
    const model = this.form.value.model as MlModel

    // Builds the payload expected by the ML prediction API
    const payload: PredictPriceRequestPayload = {
      propertysqft: sqft,
      beds,
      bath: baths,
      type,
      state,
    }

    // Flags the UI to show loading indicators while waiting for the prediction
    this.isLoading = true
    this.errorMessage = ''

    // Sends the prediction request and updates the UI according to the outcome
    this.backend_api.predictEstatePrice(model, payload).subscribe({
      next: (resp) => {
        // Stores the predicted total price
        this.estimatedValue = resp?.predicted_price ?? 0

        // Computes a derived metric to help the user understand price density
        this.pricePerSqft = sqft > 0 ? this.estimatedValue / sqft : 0

        this.isLoading = false
      },
      error: () => {
        // Provides a user-friendly error message when the backend fails
        this.errorMessage =
          'Impossible de calculer la prédiction pour le moment.'
        this.estimatedValue = 0
        this.pricePerSqft = 0
        this.isLoading = false
      },
    })
  }
}
