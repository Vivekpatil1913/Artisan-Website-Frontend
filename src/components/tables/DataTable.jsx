export function DataTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border-gray bg-white shadow-card">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-light-gray">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 font-semibold text-text-secondary"
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} className="border-t border-border-gray">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
