import clsx from 'clsx'
import { flexRender } from '@tanstack/react-table'

export function AdminTable({ table, className }) {
  return (
    <div className={clsx('overflow-hidden rounded-2xl bg-white shadow-admin-card ring-1 ring-admin-border/70', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto text-sm">
          <thead className="sticky top-0 z-10 bg-admin-bg text-left text-admin-text-secondary">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className="whitespace-nowrap px-4 py-3 font-semibold">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, idx) => (
              <tr
                key={row.id}
                className={clsx(
                  'h-[52px] border-t border-admin-border/70',
                  idx % 2 === 0 ? 'bg-white' : 'bg-admin-bg/30',
                  'hover:bg-admin-bg/70',
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-middle text-admin-text">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

