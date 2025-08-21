import { TablePreview, TableRow } from "@sanity/table";
import { PreviewProps } from "sanity";

interface Table {
  rows?: TableRow[];
  title?: string;
}

interface TableValueProps {
  table?: Table;
  caption?: string;
}
export function TableWidget(props: TableValueProps & PreviewProps) {
  const { table, caption, title, ...rest } = props;
  const tablePreviewProps = { ...rest, rows: table?.rows || [] };

  return (
    <>
      {title && (
        <h3 className="px-3 text-lg font-bold">
          {typeof title === "string" ? title : "Table"}
        </h3>
      )}
      <div className="px-3">
        <em className="text-sm font-semibold not-italic">
          {caption ?? "Untitled Table"}
        </em>
      </div>
      <TablePreview {...tablePreviewProps} description={caption} />
    </>
  );
}
