import { ReactNode } from 'react';
import { Card } from '../ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import PaginationDataTable from './pagination-data-table';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { LIMIT_LISTS } from '@/constants/data-table-constant';

const DataTable = ({
  headers,
  data,
  isLoading,
  totalPages,
  currentPage,
  currentLimit,
  onChangePage,
  onChangeLimit,
}: {
  headers: string[];
  data: (string | ReactNode)[][];
  isLoading?: boolean;
  totalPages: number;
  currentPage: number;
  currentLimit: number;
  onChangePage: (page: number) => void;
  onChangeLimit: (limit: number) => void;
}) => {
  return (
    <div className='flex w-full flex-col gap-4'>
      <Card className='p-0'>
        <Table className='w-full overflow-hidden rounded-lg'>
          <TableHeader className='bg-muted sticky top-0 z-10'>
            <TableRow>
              {headers.map((column) => (
                <TableHead className='px-6 py-3' key={`th-${column}`}>
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.map((row, rowIndex) => (
              <TableRow key={`tr-${rowIndex}`}>
                {row.map((column, columnIndex) => (
                  <TableCell
                    className='px-6 py-3'
                    key={`tc-${rowIndex}-${columnIndex}`}
                  >
                    {column}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {data?.length === 0 && !isLoading && (
              <TableRow>
                <TableCell
                  colSpan={headers.length}
                  className='h-24 text-center'
                >
                  No Result Data
                </TableCell>
              </TableRow>
            )}
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={headers.length}
                  className='h-24 text-center'
                >
                  Loading...
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Label>Limit</Label>
          <Select
            value={currentLimit.toString()}
            onValueChange={(value) => onChangeLimit(Number(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder='Select Limit' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Limit</SelectLabel>
                {LIMIT_LISTS.map((limit) => (
                  <SelectItem key={limit} value={limit.toString()}>
                    {limit}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {totalPages > 1 && (
          <div className='flex justify-end'>
            <PaginationDataTable
              totalPages={totalPages}
              currentPage={currentPage}
              onChangePage={onChangePage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DataTable;
