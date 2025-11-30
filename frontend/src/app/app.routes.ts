import { Routes } from '@angular/router'
import { DashboardComponent } from './_component/dashboard/dashboard.component'
import { EstateViewComponent } from './_component/estate-view/estate-view.component'
import { AddEstateComponent } from './_component/add-estate/add-estate.component'

export const routes: Routes = [
  { path: 'home', component: DashboardComponent },
  { path: 'estate/add', component: AddEstateComponent },
  { path: 'estate/:estateId', component: EstateViewComponent },
  { path: '**', redirectTo: 'home' },
]
