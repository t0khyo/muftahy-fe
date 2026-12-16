import * as React from 'react'
import { useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  KeyRound,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Archive,
  Copy,
  Tag,
  Edit,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  useKeyList,
  useInventorySummaries,
} from '../features/inventory/hooks/use-inventory'
import { useAdminProductDetail } from '../features/products/hooks/use-admin-products'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { formatNumber } from '@workspace/domain/formatters/number'
import {
  InventoryPoolDialog,
  type InventoryPoolAction,
} from '../features/inventory/components/inventory-pool-dialog'
import type { KeyResponse } from '@workspace/domain/schemas/inventory'
import { formatDate } from '@workspace/domain/formatters/date'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'
import { Tabs, TabsList, TabsTrigger } from '@workspace/ui/components/tabs'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table'
import { MaskedKeyReveal } from '../features/inventory/components/masked-key-reveal'
import { KeyBatchImportSheet } from '../features/inventory/components/key-batch-import-sheet'
import { KeyUpdateDialog } from '../features/inventory/components/key-update-dialog'
import { AdminQueryError } from '../components/feedback/admin-query-error'
import { EmptyState } from '../features/dashboard/components/empty-state'
import { AdminPageHeader } from '../components/admin-page-header'
import { DataTableColumnHeader } from '../components/data-table-column-header'
import { DataTableRowActions } from '../components/data-table-row-actions'
import {
  DataTableToolbar,
  DataTableSearch,
  DataTableActiveFilters,
  type ActiveFilterChipItem,
} from '../components/data-table/data-table-toolbar'
import { DataTablePagination } from '../components/data-table/data-table-pagination'
import { useDataTableSort } from '../hooks/use-data-table-sort'
import { useDataTablePagination } from '../hooks/use-data-table-pagination'

const STATUS_FILTERS = [
  { label: 'All Keys', value: 'all' },
  { label: 'Available', value: 'available' },
  { label: 'Sold', value: 'sold' },
  { label: 'Reported Defective', value: 'reported' },
  { label: 'Cancelled', value: 'cancelled' },
] as const

export function AdminInventoryRoute() {
  const { lang = 'en' } = useParams<{ lang: string }>()
  const { t } = useTranslation(['admin'])
  const [searchParams, setSearchParams] = useSearchParams()
  const currentPoolParam = searchParams.get('inventory')
  const legacyProductId = currentPoolParam ? '' : searchParams.get('product') ?? ''
  const hasPoolLink = Boolean(currentPoolParam || legacyProductId)
  const legacyProduct = useAdminProductDetail(legacyProductId, { refreshOnMount: true })
  const poolQuery = useInventorySummaries({ refreshOnMount: true })
  const pools = poolQuery.data
  const requestedPoolId = currentPoolParam ?? (legacyProduct.isFetchedAfterMount ? legacyProduct.data?.inventory_id : undefined)
  const selectedPool = pools?.find((pool) => pool.id === requestedPoolId)
  const inventoryFilter = selectedPool?.id ?? 'all'

  const [selectedStatus, setSelectedStatus] = React.useState<string>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [manualImportOpen, setManualImportOpen] = React.useState(false)
  const [poolAction, setPoolAction] = React.useState<InventoryPoolAction | null>(null)
  const [selectedKeyForEdit, setSelectedKeyForEdit] = React.useState<KeyResponse | null>(null)
  const poolLinkVerified = poolQuery.isFetchedAfterMount && poolQuery.isSuccess
  const importSheetOpen = manualImportOpen ||
    (poolLinkVerified && Boolean(selectedPool) && searchParams.get('import') === '1')

  const selectPool = React.useCallback((id?: string) => {
    setSearchParams((params) => {
      const next = new URLSearchParams(params)
      next.delete('product')
      next.delete('import')
      if (id) next.set('inventory', id)
      else next.delete('inventory')
      return next
    }, { replace: true })
  }, [setSearchParams])

  React.useEffect(() => {
    if (!poolLinkVerified || !hasPoolLink) return
    const missingProduct = legacyProduct.error instanceof ApiClientError && [404, 422].includes(legacyProduct.error.status)
    if (legacyProductId && (!legacyProduct.isFetchedAfterMount || (!legacyProduct.isSuccess && !missingProduct))) return
    if (!selectedPool) {
      selectPool()
    } else if (legacyProductId) {
      const next = new URLSearchParams(searchParams)
      next.delete('product')
      next.set('inventory', selectedPool.id)
      setSearchParams(next, { replace: true })
    }
  }, [hasPoolLink, legacyProduct.error, legacyProduct.isFetchedAfterMount, legacyProduct.isSuccess,
    legacyProductId, poolLinkVerified, searchParams, selectPool, selectedPool, setSearchParams])

  function setImportSheetOpen(open: boolean) {
    setManualImportOpen(open)
    if (!open && searchParams.has('import')) selectPool(selectedPool?.id)
  }

  const {
    data: keyData,
    isLoading,
    isError: keysError,
    error: keysErr,
    refetch: refetchKeys,
    isFetching: keysFetching,
    isPlaceholderData: keysPlaceholder,
  } = useKeyList({
    inventoryId: selectedPool?.id,
    status: selectedStatus === 'all' ? undefined : selectedStatus,
  })

  const keys = React.useMemo(() => keyData || [], [keyData])

  const inventoryFilterItems = [
    { value: 'all', label: t('admin:inventoryModule.allPools') },
    ...(pools ?? []).map((pool) => ({ value: pool.id, label: pool.name })),
  ]

  const filteredKeys = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return keys
    return keys.filter((key) =>
      key.id.toLowerCase().includes(query) ||
      key.serial.toLowerCase().includes(query) ||
      key.inventory_name.toLowerCase().includes(query),
    )
  }, [keys, searchQuery])

  const { sortedItems, sortConfig, toggleSort } = useDataTableSort<KeyResponse>(
    filteredKeys,
    { column: 'created_at', direction: 'desc' }
  )

  const pagination = useDataTablePagination(sortedItems, { defaultPageSize: 20 })
  const { resetPage } = pagination

  React.useEffect(() => {
    resetPage()
  }, [searchQuery, inventoryFilter, selectedStatus, resetPage])

  const activeFilterChips = React.useMemo(() => {
    const chips: ActiveFilterChipItem[] = []
    if (searchQuery.trim()) {
      chips.push({
        id: 'search',
        label: `"${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(''),
      })
    }
    if (selectedPool) {
      chips.push({
        id: 'inventory',
        label: selectedPool.name,
        onRemove: () => selectPool(),
      })
    }
    if (selectedStatus !== 'all') {
      const statusItem = STATUS_FILTERS.find((s) => s.value === selectedStatus)
      chips.push({
        id: 'status',
        label: statusItem ? statusItem.label : selectedStatus,
        onRemove: () => setSelectedStatus('all'),
      })
    }
    return chips
  }, [searchQuery, selectedPool, selectedStatus, selectPool])

  const handleResetAllFilters = () => {
    setSearchQuery('')
    selectPool()
    setSelectedStatus('all')
  }

  const stats = (pools ?? []).reduce(
    (acc, pool) => ({
      total: acc.total + pool.available_count + pool.replacement_only_available_count +
        pool.sold_count + pool.reported_count + pool.cancelled_count + pool.replaced_count,
      available: acc.available + pool.net_available,
      sold: acc.sold + pool.sold_count,
      reported: acc.reported + pool.reported_count,
    }),
    { total: 0, available: 0, sold: 0, reported: 0 },
  )
  const count = (value: number) => formatNumber(value, { locale: lang })

  const getKeyBadgeVariant = (status: string) => {
    switch (status) {
      case 'available':
        return 'default'
      case 'sold':
        return 'secondary'
      case 'reported':
        return 'destructive'
      case 'cancelled':
        return 'outline'
      default:
        return 'secondary'
    }
  }

  return (
    <div className="space-y-6 text-start w-full">
      {/* Header */}
      <AdminPageHeader
        title={t('admin:inventory.title', 'Inventory')}
        description={t('admin:inventory.subtitle', 'License key inventory and stock management')}
      >
        <Button variant="outline" onClick={() => setPoolAction({ type: 'create' })}>
          <Plus className="size-4" />
          {t('admin:inventoryModule.createPool')}
        </Button>
        <Button
          disabled={!pools?.length}
          onClick={() => setImportSheetOpen(true)}
          className="gap-2 shrink-0 cursor-pointer shadow-xs active:translate-y-px transition-all font-medium"
        >
          <Upload className="size-4" />
          <span>{t('admin:inventory.importKeys', 'Import Keys')}</span>
        </Button>
      </AdminPageHeader>

      <Card>
        <CardHeader>
          <CardTitle>{t('admin:inventoryModule.pools')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {poolQuery.isError && (
            <AdminQueryError
              error={poolQuery.error}
              onRetry={() => poolQuery.refetch()}
              isRetrying={poolQuery.isFetching}
              variant="compact"
            />
          )}
          {poolQuery.isLoading && <p role="status">{t('admin:inventoryModule.loadingPools')}</p>}
          {pools?.length === 0 && (
            <p className="text-sm text-muted-foreground">{t('admin:inventoryModule.noPools')}</p>
          )}
          {pools?.map((pool) => (
            <div key={pool.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border p-3">
              <div className="min-w-0 space-y-2">
                <Button variant="link" className="h-auto p-0 text-start" onClick={() => selectPool(pool.id)} aria-pressed={inventoryFilter === pool.id}>
                  {pool.name}
                </Button>
                {pool.description && <p className="text-sm text-muted-foreground">{pool.description}</p>}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span>{t('admin:inventoryModule.linkedProducts')}</span>
                  {pool.linked_products.length ? pool.linked_products.map((product) => (
                    <Badge key={product.id} variant="outline">{product.name}</Badge>
                  )) : <span>{t('admin:inventoryModule.noLinkedProducts')}</span>}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('admin:inventoryModule.poolCounts', {
                    available: count(pool.available_count),
                    sellable: count(pool.net_available),
                    replacement: count(pool.replacement_only_available_count),
                    waiting: count(pool.waiting_preorder_count),
                  })}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPoolAction({ type: 'edit', pool })}>
                  <Edit className="size-3.5" />
                  {t('admin:inventoryModule.editPool')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPoolAction({ type: 'delete', pool })}>
                  <Trash2 className="size-3.5" />
                  {t('admin:inventoryModule.deletePool')}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Stock Health Metric Ribbon */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Keys */}
        <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-xs hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] ltr:font-mono ltr:uppercase ltr:tracking-wider rtl:tracking-normal text-muted-foreground font-semibold">
              {t('admin:inventory.totalKeys', 'Total Keys')}
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-muted/80">
              <Archive className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground tabular-nums">
              {count(stats.total)}
            </div>

          </div>
        </div>

        {/* Available Keys */}
        <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-xs hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] ltr:font-mono ltr:uppercase ltr:tracking-wider rtl:tracking-normal text-muted-foreground font-semibold">
              {t('admin:inventory.availableKeys', 'Available in Stock')}
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 transition-colors group-hover:bg-emerald-500/15">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
              {count(stats.available)}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              {t('admin:inventory.availableKeysDesc', 'Ready for automated delivery')}
            </p>
          </div>
        </div>

        {/* Sold / Dispatched */}
        <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-xs hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] ltr:font-mono ltr:uppercase ltr:tracking-wider rtl:tracking-normal text-muted-foreground font-semibold">
              {t('admin:inventory.soldKeys', 'Sold')}
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-500/15">
              <KeyRound className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground tabular-nums">
              {count(stats.sold)}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              {t('admin:inventory.soldKeysDesc', 'Associated with completed orders')}
            </p>
          </div>
        </div>

        {/* Reported Defective */}
        <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-xs hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] ltr:font-mono ltr:uppercase ltr:tracking-wider rtl:tracking-normal text-muted-foreground font-semibold">
              {t('admin:inventory.reportedKeys', 'Reported Defective')}
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 transition-colors group-hover:bg-rose-500/15">
              <AlertTriangle className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
              {count(stats.reported)}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              {t('admin:inventory.reportedKeysDesc', 'Requires supplier replacement')}
            </p>
          </div>
        </div>
        </div>


      {/* Streamlined Toolbar & Keys Table */}
      <div className="space-y-4">
        <DataTableToolbar
          search={
            <DataTableSearch
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t('admin:inventoryModule.searchKeys')}
            />
          }
          filters={
              <Select
                items={inventoryFilterItems}
                value={inventoryFilter}
                onValueChange={(val) => selectPool(val && val !== 'all' ? val : undefined)}
              >
                <SelectTrigger className="h-8 text-xs min-w-[150px] max-w-[200px] cursor-pointer bg-background border-border/70">
                  <SelectValue
                    placeholder={t('admin:inventoryModule.allPools')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {inventoryFilterItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
          }
          views={
            <Tabs
              value={selectedStatus}
              onValueChange={(val) => {
                if (val) setSelectedStatus(val)
              }}
            >
              <TabsList className="h-8">
                {STATUS_FILTERS.map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value} className="text-xs whitespace-nowrap">
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          }
          activeFilters={
            <DataTableActiveFilters
              chips={activeFilterChips}
              onClearAll={handleResetAllFilters}
            />
          }
        />

        {/* Keys Table */}
        <Card className="border-border/80 shadow-none overflow-hidden">
          <CardHeader className="p-4 pb-3 text-start border-b border-border/40 bg-muted/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold tracking-tight">
                  {t('admin:inventory.keysTableTitle', 'Inventory Keys')}
                  <span className="ms-2 font-mono text-xs font-normal text-muted-foreground tabular-nums">
                    ({filteredKeys.length} {t('admin:common.records', 'records')})
                  </span>
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground mt-0.5">
                  {t('admin:inventory.keysTableDesc', 'View and manage digital keys. Reveal actions are recorded in the audit log.')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {keysError && (!keyData || keysPlaceholder) ? (
              <div className="p-6">
                <AdminQueryError
                  error={keysErr}
                  onRetry={() => refetchKeys()}
                  isRetrying={keysFetching}
                  variant="section"
                />
              </div>
            ) : isLoading ? (
              <div className="py-20 text-center text-sm font-mono text-muted-foreground">
                {t('admin:common.loading', 'Loading keys...')}
              </div>
            ) : filteredKeys.length === 0 ? (
              keys.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={KeyRound}
                    title={t('admin:inventory.emptyTitle', 'No keys found')}
                    description={t(
                      'admin:inventory.emptyDesc',
                      'No keys match the chosen filter. Use Import Keys to stock your catalog.'
                    )}
                    actionLabel={t('admin:inventory.importKeys', 'Import Keys')}
                    onAction={() => setImportSheetOpen(true)}
                  />
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  {t('admin:common.noFilteredResults', 'No records match your active filters')}
                </div>
              )
            ) : (
              <>
                <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="ps-4 pe-3 py-3.5 text-start">
                      <DataTableColumnHeader
                        column="id"
                        title={t('admin:inventory.keyId', 'Key ID')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                      />
                    </TableHead>
                    <TableHead className="px-3 py-3.5 text-start">
                      <DataTableColumnHeader
                        column="inventory_name"
                        title={t('admin:inventoryModule.pool')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                      />
                    </TableHead>
                    <TableHead className="px-3 py-3.5 text-start">
                      <DataTableColumnHeader
                        column="serial"
                        title={t('admin:inventory.activationCode', 'Activation Code')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                      />
                    </TableHead>
                    <TableHead className="px-3 py-3.5 text-center">
                      <DataTableColumnHeader
                        column="status"
                        title={t('admin:inventory.status', 'Status')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                        align="center"
                      />
                    </TableHead>
                    <TableHead className="px-3 py-3.5 text-center">
                      <DataTableColumnHeader
                        column="replacement_only"
                        title={t('admin:inventory.pool', 'Pool Type')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                        align="center"
                      />
                    </TableHead>
                    <TableHead className="px-3 py-3.5 text-end">
                      <DataTableColumnHeader
                        column="created_at"
                        title={t('admin:inventory.dateAdded', 'Date Added')}
                        sortConfig={sortConfig}
                        onSort={toggleSort}
                        align="end"
                      />
                    </TableHead>
                    <TableHead className="ps-3 pe-4 py-3.5 text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground w-20">
                      {t('admin:common.actions', 'Actions')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagination.paginatedItems.map((keyRecord) => (
                    <TableRow key={keyRecord.id} className="border-border/40 hover:bg-muted/20 transition-colors">
                      <TableCell className="font-mono text-xs font-bold text-start text-foreground ps-4 pe-3 py-3.5">
                        #{keyRecord.id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-start text-muted-foreground px-3 py-3.5">
                        {keyRecord.inventory_name || keyRecord.inventory_id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="text-start px-3 py-3.5">
                        <MaskedKeyReveal serial={keyRecord.serial} />
                      </TableCell>
                      <TableCell className="text-center px-3 py-3.5">
                        <Badge
                          variant={getKeyBadgeVariant(keyRecord.status)}
                          className="capitalize text-[10px] font-mono tracking-tight"
                        >
                          {keyRecord.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center px-3 py-3.5">
                        <Badge variant="outline" className="text-[10px] font-mono capitalize border-border/60 bg-muted/40">
                          {keyRecord.replacement_only ? 'Replacement' : 'Standard'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-end text-muted-foreground font-mono tabular-nums px-3 py-3.5">
                        {formatDate(keyRecord.created_at, {
                          locale: lang,
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </TableCell>
                      <TableCell className="text-center ps-3 pe-4 py-3.5">
                        <div className="inline-flex items-center justify-center">
                          <DataTableRowActions
                            items={[
                              {
                                label: t('admin:inventoryModule.editKey', 'Edit Key & Allocation'),
                                icon: Edit,
                                onClick: () => setSelectedKeyForEdit(keyRecord),
                              },
                              {
                                label: t('admin:inventory.copySerial', 'Copy Serial Key'),
                                icon: Copy,
                                onClick: () => navigator.clipboard.writeText(keyRecord.serial),
                              },
                              {
                                label: t('admin:inventory.copyKeyId', 'Copy Key ID'),
                                icon: Copy,
                                onClick: () => navigator.clipboard.writeText(keyRecord.id),
                              },
                              {
                                label: t('admin:inventoryModule.copyPoolId'),
                                icon: Tag,
                                onClick: () => navigator.clipboard.writeText(keyRecord.inventory_id),
                                separatorBefore: true,
                              },
                            ]}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredKeys.length > 0 && (
                <DataTablePagination
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  totalItems={pagination.totalItems}
                  pageSizeOptions={[10, 20, 50, 100]}
                  onPageChange={pagination.setPage}
                  onPageSizeChange={pagination.setPageSize}
                />
              )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Import keys */}
      <KeyBatchImportSheet
        open={importSheetOpen}
        onOpenChange={setImportSheetOpen}
        preselectedInventoryId={selectedPool?.id}
      />

      <InventoryPoolDialog
        action={poolAction}
        onClose={() => setPoolAction(null)}
        onDeleted={(id) => { if (id === inventoryFilter) selectPool() }}
      />

      {/* Key Update & Allocation Dialog */}
      <KeyUpdateDialog
        keyRecord={selectedKeyForEdit}
        open={Boolean(selectedKeyForEdit)}
        onOpenChange={(open) => {
          if (!open) setSelectedKeyForEdit(null)
        }}
      />
    </div>
  )
}
