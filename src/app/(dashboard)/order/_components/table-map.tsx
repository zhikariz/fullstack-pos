import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { cn } from '@/lib/utils';
import { TableMapType } from '@/validations/table-validation';
import { Background, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useEffect, useMemo } from 'react';

export const TableNodes = ({
  data,
}: {
  data: {
    label: string;
    capacity: number;
    status: string;
  };
}) => {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div
          className={cn(
            'bg-muted flex items-center justify-center rounded-lg outline-2 outline-offset-4 outline-dashed',
            {
              'h-20 w-20': data.capacity === 2,
              'h-20 w-32': data.capacity === 4,
              'h-20 w-38': data.capacity === 6,
              'h-20 w-48': data.capacity === 8,
              'h-20 w-64': data.capacity === 10,
            },
            {
              'outline-amber-600': data.status === 'reserved',
              'outline-green-600': data.status === 'available',
              'outline-blue-600': data.status === 'unavailable',
            }
          )}
        >
          {data.label}
        </div>
      </HoverCardTrigger>
      <HoverCardContent className='mt-2'>
        <div className='flex flex-col gap-2'>
          <h4 className='text-sm font-semibold'>Table {data.label}</h4>
          <p className='text-muted-foreground text-sm'>
            Capacity: {data.capacity}
          </p>
          <p className='text-muted-foreground text-sm'>Status: {data.status}</p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export const TableMap = ({ tables }: { tables: TableMapType[] }) => {
  const nodeTypes = {
    tableNode: TableNodes,
  };
  const initialNodes = useMemo(() => {
    return tables.map((table) => ({
      id: table.id,
      position: { x: table.position_x, y: table.position_y },
      data: {
        label: table.name,
        capacity: table.capacity,
        status: table.status,
      },
      type: 'tableNode',
    }));
  }, [tables]);

  return (
    <div className='h-[80vh] w-[100%] rounded-lg border'>
      <ReactFlow
        proOptions={{ hideAttribution: true }}
        nodes={initialNodes}
        nodeTypes={nodeTypes}
      >
        <Background />
      </ReactFlow>
    </div>
  );
};
