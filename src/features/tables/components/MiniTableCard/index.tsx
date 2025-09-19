import { DataTable } from "@/components/DataTable";

export interface MiniTableCardProps {
  title: string;
  data: any;
  columns: any[];
}

export const MiniTableCard = ({ title, data, columns }: MiniTableCardProps) => {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-medium">{title}</h3>
      <DataTable
        data={data}
        columns={columns}
        isHeaderEnable={false}
        isFiltersEnable={false}
        isPaginationEnable={false}
        tableContainerClassname={"h-full"}
      />
    </section>
  );
};
