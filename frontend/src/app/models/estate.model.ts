export interface Estate {
  _id?: string | null
  name?: string | null
  city?: string | null
  neighbourhood?: string | null
  yearBuilt?: string | null
  beds?: string | null
  baths?: string | null
  ac?: string | null
  area?: number | null
  actualPrice?: number | null
  discountedPrice?: number | null
  urlExterior?: string | null
  urlInterior?: string | null
  propertyType?: PropertyType | null
}

// Property types
export type PropertyType =
  | 'Studio'
  | 'Condo / Apartment'
  | 'Loft'
  | 'Townhouse / Row House'
  | 'Single-Family Home'
  | 'Luxury Home'

// Mapper: convert backend document (as returned by API / Mongo) to frontend Estate
export function fromBackendDocument(doc: any): Estate {
  if (!doc) return {}
  return {
    _id: doc._id ?? null,
    name: doc.Name ?? null,
    city: doc.City ?? null,
    neighbourhood: doc.Neighbourhood ?? null,
    yearBuilt: doc['Year Built'] ?? null,
    beds: doc.Beds ?? null,
    baths: doc.Baths ?? null,
    ac: doc['A/C'] ?? null,
    area:
      typeof doc.area === 'number'
        ? doc.area
        : doc.area
          ? Number(doc.area)
          : null,
    actualPrice:
      typeof doc.actual_price === 'number'
        ? doc.actual_price
        : doc.actual_price
          ? Number(doc.actual_price)
          : null,
    discountedPrice:
      typeof doc.discounted_price === 'number'
        ? doc.discounted_price
        : doc.discounted_price
          ? Number(doc.discounted_price)
          : null,
    urlExterior: doc.url_exterior ?? null,
    urlInterior: doc.url_interior ?? null,
    propertyType: doc.property_type ?? null,
  }
}
