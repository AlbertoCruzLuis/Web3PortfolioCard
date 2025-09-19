import { Column } from "@tanstack/react-table";
import { BsArrowDownShort, BsArrowUpShort } from "react-icons/bs";
import { HTMLAttributes } from "react";

interface DataTableColumnHeaderProps<TData, TValue>
  extends HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
  id?: string;
}

export const DataTableColumnHeader = <TData, TValue>({
  column,
  title,
  id,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) => {
  const renderSortIcon = () => {
    const sort = column.getIsSorted();
    if (!sort) {
      return null;
    }
    return sort === "desc" ? (
      <BsArrowDownShort className="ml-2 h-4 w-4" />
    ) : (
      <BsArrowUpShort className="ml-2 h-4 w-4" />
    );
  };

  if (!column.getCanSort()) {
    return <div className={className}>{title}</div>;
  }
  return (
    <div className={className}>
      <button
        className="flex items-center h-8"
        onClick={(event) => {
          const toggleHandler = column.getToggleSortingHandler();
          if (toggleHandler) {
            toggleHandler(event);
          }
        }}
      >
        <span>{title}</span>
        {renderSortIcon()}
      </button>
    </div>
  );
};
