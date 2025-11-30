import { Component } from '@angular/core'
import { DashboardComponent } from './_component/dashboard/dashboard.component'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { RouterOutlet } from '@angular/router'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    MatIconModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatToolbarModule,
    RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'frontend'

  darkMode = false
  lang: 'fr' | 'en' = 'fr'

  toggleDark() {
    this.darkMode = !this.darkMode
  }

  toggleLang() {
    this.lang = this.lang === 'fr' ? 'en' : 'fr'
  }

  signIn() {
    // placeholder: open login or navigate
    alert('Sign-in clicked (placeholder)')
  }
}
