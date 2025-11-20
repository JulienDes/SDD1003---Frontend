import { Pipe, PipeTransform } from '@angular/core'

@Pipe({
  name: 'bathDescription',
})
export class BathDescriptionPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '--'

    const baths = Math.floor(value)
    const hasSalleDeau = !Number.isInteger(value)

    let result = ''

    // baths
    if (baths === 0) {
      result = hasSalleDeau ? "salle d'eau" : '0 bath'
      return result
    }

    result = baths === 1 ? '1 bath' : `${baths} baths`

    // salle d'eau
    if (hasSalleDeau) {
      result += " and salle d'eau"
    }

    return result
  }
}
