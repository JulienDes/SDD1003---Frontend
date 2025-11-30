import { Pipe, PipeTransform } from '@angular/core'

@Pipe({
  name: 'bedDescription',
})
export class BedDescriptionPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '--'

    const beds = Math.floor(value)

    let result = ''

    // beds
    if (beds === 0) {
      return 'studio'
    }

    result = beds === 1 ? '1 bed' : `${beds} beds`

    return result
  }
}
