// Dates côté Edge Functions : elles tournent en UTC, les personnes vivent à Paris.

/** Jour civil à Paris (AAAA-MM-JJ). Jamais `toISOString()`, qui rend la veille juste après minuit. */
export function jourParis(d = new Date()): string {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(d)
}
