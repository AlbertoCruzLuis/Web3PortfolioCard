import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  Table as TableType,
  useReactTable,
  VisibilityState,
  PaginationState,
  getPaginationRowModel,
  getExpandedRowModel,
  ExpandedState,
} from "@tanstack/react-table";
import {
  CSSProperties,
  Dispatch,
  SetStateAction,
  useState,
  useEffect,
  Fragment,
} from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { VscArrowSwap } from "react-icons/vsc";
import { ChevronDown, ChevronRight } from "lucide-react";

const DEFAULT_REACT_TABLE_COLUMN_WIDTH = 150;

export interface CustomFiltersProps<TData> {
  columnFilters: ColumnFiltersState;
  setColumnFilters: Dispatch<SetStateAction<ColumnFiltersState>>;
  table: TableType<TData>;
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isFiltersEnable?: boolean;
  isHeaderEnable?: boolean;
  isPaginationEnable?: boolean;
  pageSize?: number;
  tableContainerClassname?: string;
  children?: (state: CustomFiltersProps<TData>) => React.ReactNode;
  // New props for expandable rows
  getSubRows?: (originalRow: TData, index: number) => TData[] | undefined;
  subDataColumns?: ColumnDef<TData, TValue>[];
  expandableRowRenderer?: (row: TData, subData: TData[]) => React.ReactNode;
}

export const DataTable = <TData, TValue>({
  data,
  columns,
  isHeaderEnable = true,
  isFiltersEnable = true,
  isPaginationEnable = true,
  pageSize = 50,
  tableContainerClassname = "",
  children,
  getSubRows,
  subDataColumns,
  expandableRowRenderer,
}: DataTableProps<TData, TValue>) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  // Enhanced columns with expand button if subData is available
  const enhancedColumns = [
    // Add expand column if getSubRows is provided
    ...(getSubRows
      ? [
          {
            id: "expand",
            header: "",
            size: 50,
            cell: ({ row }: { row: any }) => {
              const subData = getSubRows(row.original, row.index);
              if (!subData || subData.length === 0) return null;

              return (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => row.toggleExpanded()}
                  className="p-1"
                >
                  {row.getIsExpanded() ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              );
            },
          } as ColumnDef<TData, TValue>,
        ]
      : []),
    ...columns,
  ];

  const table = useReactTable({
    data,
    columns: enhancedColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    getSubRows: getSubRows,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      expanded,
      pagination,
    },
  });

  // Effect to expand the first row by default if it has sub-rows
  useEffect(() => {
    if (getSubRows && data.length > 0) {
      const firstRowSubData = getSubRows(data[0], 0);
      if (firstRowSubData && firstRowSubData.length > 0) {
        setExpanded({ "0": true });
      }
    }
  }, [data, getSubRows]);

  function isAccessorKeyColumn<TData, TValue>(
    col: ColumnDef<TData, TValue>
  ): col is ColumnDef<TData, TValue> & { accessorKey: string } {
    return typeof (col as any).accessorKey === "string";
  }

  const renderSubDataRow = (parentRow: any, subData: TData[]) => {
    // If custom renderer is provided, use it exclusively
    if (expandableRowRenderer) {
      return expandableRowRenderer(parentRow.original, subData);
    }

    // Default sub-data rendering only when no custom renderer
    return (
      <div className="p-4 bg-gray-50 border-t">
        <div className="mb-2 font-medium text-sm text-gray-700">
          Sub-items ({subData.length})
        </div>
        <div className="space-y-2">
          {subData.map((item, index) => (
            <div key={index} className="p-3 bg-white rounded border text-sm">
              {subDataColumns ? (
                <div className="grid gap-2">
                  {subDataColumns.map((col, colIndex) => (
                    <div key={colIndex} className="flex gap-2">
                      <span className="font-medium min-w-24">
                        {typeof col.header === "string"
                          ? col.header
                          : `Field ${colIndex + 1}`}
                        :
                      </span>
                      <span>
                        {isAccessorKeyColumn(col)
                          ? String((item as any)[col.accessorKey] || "—")
                          : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="text-xs text-gray-600">
                  {JSON.stringify(item, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col">
      {isFiltersEnable && (
        <div className="flex items-center gap-4 py-4">
          {Object.keys(rowSelection).length ? (
            <Link
              className="flex gap-2 items-center p-2 bg-blue-700 text-neutral-50 rounded-md"
              href={`/assets/${Object.keys(rowSelection)
                .map(
                  (rowIndex) => `${(data.at(Number(rowIndex)) as any)?.slug}`
                )
                .join("-vs-")}`}
            >
              Compare
              <VscArrowSwap />
            </Link>
          ) : null}
          {children && children({ table, columnFilters, setColumnFilters })}
        </div>
      )}
      <div
        className={`flex relative rounded-md border overflow-auto ${
          tableContainerClassname !== "" ? tableContainerClassname : "h-[720px]"
        }`}
      >
        <Table>
          {isHeaderEnable && (
            <TableHeader className="sticky top-0 z-10 bg-white">
              {table.getHeaderGroups().map((headerGroup) => {
                return (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const styles: CSSProperties =
                        header.getSize() !== DEFAULT_REACT_TABLE_COLUMN_WIDTH
                          ? { width: `${header.getSize()}px` }
                          : {};

                      return (
                        <TableHead key={header.id} style={styles}>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableHeader>
          )}
          <TableBody className="bg-white">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow className={row.getIsExpanded() ? "border-b-0" : ""}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && getSubRows && (
                    <TableRow key={`${row.id}-expanded`}>
                      <TableCell
                        colSpan={enhancedColumns.length}
                        className="p-0"
                      >
                        {renderSubDataRow(
                          row,
                          getSubRows(row.original, row.index) || []
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={enhancedColumns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {isPaginationEnable && data.length > pageSize && (
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          <span className="text-sm text-muted-foreground">
            {data.length} results
          </span>
        </div>
      )}
    </section>
  );
};
