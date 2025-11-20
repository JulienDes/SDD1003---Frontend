import { Pipe, PipeTransform } from '@angular/core'

@Pipe({
  name: 'sqftRounded',
})
export class SqftRoundedPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '--'

    const rounded = Math.round(value)

    return `${rounded} sqft`
  }
}
