
import { ColumnDef } from "@tanstack/react-table";
import React from "react";
import { DataTableColumnHeader } from "../DataTable/DataTableColumHeader";
import { DataTable } from "../DataTable";

const formatters = {
  index: (_: any, __: any, rowIndex: number) => (
    <span className="text-sm text-neutral-600">#{rowIndex + 1}</span>
  ),
  currency: (value: any) => (
    <span className="font-semibold text-neutral-800">
      ${Number(value).toFixed(2)}
    </span>
  ),
  percent: (value: any) => (
    <span className="font-semibold text-neutral-800">
      {Number(value).toFixed(2)}%
    </span>
  ),
  text: (value: any) => <span>{String(value ?? "")}</span>,
  date: (value: any) => {
    if (!value) return <span>-</span>;
    const date = new Date(value);
    return <span>{date.toLocaleDateString("es-ES")}</span>;
  },
};

type FormatType = keyof typeof formatters;

export type TableConfig = {
  columns: {
    id: string;
    label?: string;
    format?: FormatType;
    render?: (value: any, rowData: any, rowIndex: number) => React.ReactNode;
  }[];
  options?: {
    sortHeadersEnable?: boolean;
    isFiltersEnable?: boolean;
  };
};

type BaseTableProps<T extends object> = {
  config: TableConfig;
  data: T[];
};

export function BaseTable<T extends object>({
  config,
  data,
}: BaseTableProps<T>) {
  const columns: ColumnDef<T>[] = config.columns.map((col) => ({
    id: col.id,
    accessorKey: col.id,
    header: ({ column }) =>
      config.options?.sortHeadersEnable ? (
        <DataTableColumnHeader column={column} title={col.label ?? col.id} />
      ) : (
        <span>{col.label ?? col.id}</span>
      ),
    cell: ({ row }) => {
      const value = (row.original as any)[col.id];

      // ✅ If column has a custom render function, use it
      if (col.render) {
        return col.render(value, row.original, row.index);
      }

      // Use formatter as fallback
      const formatKey: FormatType = col.format ?? "text";
      const formatter = formatters[formatKey];

      if (typeof formatter !== "function") {
        console.warn(
          `No formatter found for "${formatKey}", falling back to text`
        );
        return formatters.text(value);
      }

      return formatter(value, row.original, row.index);
    },
  }));

  return (
    <DataTable
      columns={columns}
      data={data}
      isFiltersEnable={config.options?.isFiltersEnable}
      tableContainerClassname="min-h-96"
    />
  );
}
