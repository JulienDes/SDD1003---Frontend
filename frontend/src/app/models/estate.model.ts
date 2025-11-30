export interface Estate {
  _id?: string | null
  type?: string | null
  beds?: number | null
  bath?: number | null
  propertySqft?: number | null
  address?: string | null
  state?: string | null
  discountedPrice?: number | null
  actualPrice?: number | null
  urlExterior?: string | null
  urlInterior?: string | null
  description?: string | null
}

// Mapper: convert backend document (as returned by API / Mongo) to frontend Estate
export function fromBackendDocument(doc: any): Estate {
  if (!doc) return {}
  const toNum = (val: any): number | null => {
    if (typeof val === 'number') return val
    if (typeof val === 'string') {
      const match = val.replace(/,/g, '').match(/\d+/)
      return match ? Number(match[0]) : null
    }
    if (typeof val === 'boolean') return null
    return val ? (Number(val) ?? null) : null
  }

  return {
    _id: doc._id ?? null,
    type: doc.TYPE ?? doc.type ?? null,
    beds: toNum(doc.BEDS),
    bath: toNum(doc.BATH),
    propertySqft: toNum(doc.PROPERTYSQFT),
    address: doc.ADDRESS ?? null,
    state: doc.STATE ?? null,
    actualPrice: toNum(doc.actual_price),
    discountedPrice: toNum(doc.discounted_price),
    urlExterior: doc.url_exterior ?? null,
    urlInterior: doc.url_interior ?? null,
    description: doc.description ?? doc.DESCRIPTION ?? null,
  }
}

// Mapper: convert frontend Estate to backend-shaped object (ready to send to API)
export function toBackendDocument(e: Estate): any {
  return {
    ...(e._id ? { _id: e._id } : {}),
    ...(e.type ? { TYPE: e.type } : {}),
    ...(typeof e.beds === 'number' ? { BEDS: e.beds } : {}),
    ...(typeof e.bath === 'number' ? { BATH: e.bath } : {}),
    ...(typeof e.propertySqft === 'number'
      ? { PROPERTYSQFT: e.propertySqft }
      : {}),
    ...(e.address ? { ADDRESS: e.address } : {}),
    ...(e.state ? { STATE: e.state } : {}),
    ...(typeof e.actualPrice === 'number'
      ? { actual_price: e.actualPrice }
      : {}),
    ...(typeof e.discountedPrice === 'number'
      ? { discounted_price: e.discountedPrice }
      : {}),
    ...(e.urlExterior ? { url_exterior: e.urlExterior } : {}),
    ...(e.urlInterior ? { url_interior: e.urlInterior } : {}),
    ...(e.description ? { description: e.description } : {}),
  }
}
