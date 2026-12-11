export function inventoryPath(lang: string, inventoryId?: string | null, openImport = false) {
  if (!inventoryId) return `/${lang}/inventory`
  const query = new URLSearchParams({ inventory: inventoryId })
  if (openImport) query.set('import', '1')
  return `/${lang}/inventory?${query}`
}
