import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { cn } from '@/lib/utils';
import { TableMapType } from '@/validations/table-validation';
import { Background, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import DialogCreateOrderDineIn from './dialog-create-order-dine-in';

export const TableNodes = ({
  data,
}: {
  data: {
    id: string;
    label: string;
    capacity: number;
    status: string;
    order?: {
      id: string;
      order_id: string;
      customer_name: string;
    };
    handleReservation: (id: string, table_id: string, status: string) => void;
  };
}) => {
  const [openCreateOrder, setOpenCreateOrder] = useState(false);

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
          {data.order ? (
            <div className='flex flex-col gap-2'>
              <p className='text-muted-foreground text-xs'>
                Order ID : {data.order.order_id}
              </p>
              <p className='text-muted-foreground text-xs'>
                Customer Name: {data.order.customer_name}
              </p>
              {data.status === 'unavailable' ? (
                <Link
                  href={`/order/${data.order.order_id}`}
                  className='mt-2 w-full'
                >
                  <Button>View Detail Order</Button>
                </Link>
              ) : (
                <div className='flex w-full gap-2'>
                  <Button
                    variant='destructive'
                    onClick={() =>
                      data.handleReservation(
                        `${data.order?.id}`,
                        data.id,
                        'cancelled'
                      )
                    }
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() =>
                      data.handleReservation(
                        `${data.order?.id}`,
                        data.id,
                        'process'
                      )
                    }
                  >
                    Process
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Dialog open={openCreateOrder} onOpenChange={setOpenCreateOrder}>
              <DialogTrigger asChild>
                <Button>Create Order</Button>
              </DialogTrigger>
              <DialogCreateOrderDineIn
                closeDialog={() => setOpenCreateOrder(false)}
                selectedTable={{
                  id: data.id,
                  name: data.label,
                }}
              />
            </Dialog>
          )}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export const TableMap = ({
  tables,
  activeOrders,
  handleReservation,
}: {
  tables: TableMapType[];
  activeOrders: {
    order_id: string;
    customer_name: string;
    tables: unknown;
  }[];
  handleReservation: (id: string, table_id: string, status: string) => void;
}) => {
  const nodeTypes = {
    tableNode: TableNodes,
  };
  const initialNodes = useMemo(() => {
    return tables.map((table) => ({
      id: table.id,
      position: { x: table.position_x, y: table.position_y },
      data: {
        id: table.id,
        label: table.name,
        capacity: table.capacity,
        status: table.status,
        order: activeOrders.find((order) => {
          return (order.tables as unknown as { id: string })?.id === table.id;
        }),
        handleReservation,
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
