'use client';

import DataTable from '@/components/common/data-table';
import DropdownAction from '@/components/common/dropdown-action';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import useDataTable from '@/hooks/use-data-table';
import { createClientSupabase } from '@/lib/supabase/default';
import { useQuery } from '@tanstack/react-query';
import {
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'sonner';
import { Table } from '@/validations/table-validation';
import { cn } from '@/lib/utils';
import { HEADER_TABLE_ORDER } from '@/constants/order-constant';
import DialogCreateOrderDineIn from './dialog-create-order-dine-in';
import { INITIAL_STATE_ACTION } from '@/constants/general-constant';
import { updateReservation } from '../actions';
import { Ban, Link2Icon, Package, ScrollText, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DialogCreateOrderTakeAway from './dialog-create-order-take-away';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TableMap } from './table-map';

export const OrderManagement = () => {
  const profile = useAuthStore((state) => state.profile);
  const supabase = createClientSupabase();
  const {
    currentPage,
    currentLimit,
    currentSearch,
    handleChangePage,
    handleChangeLimit,
    handleChangeSearch,
  } = useDataTable();

  const {
    data: orders,
    isLoading,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ['orders', currentPage, currentLimit, currentSearch],
    queryFn: async () => {
      const query = supabase
        .from('orders')
        .select(
          `id, order_id, customer_name, status, payment_token, tables (name, id)`,
          {
            count: 'exact',
          }
        )
        .range((currentPage - 1) * currentLimit, currentPage * currentLimit - 1)
        .order('created_at');

      if (currentSearch) {
        query.or(
          `order_id.ilike.%${currentSearch}%,customer_name.ilike.%${currentSearch}%`
        );
      }

      const result = await query;

      if (result.error)
        toast.error('Get Order Data Failed', {
          description: result.error.message,
        });

      return result;
    },
  });

  const { data: activeOrders, refetch: refetchActiveOrders } = useQuery({
    queryKey: ['active-orders'],
    queryFn: async () => {
      const query = supabase
        .from('orders')
        .select(
          `id, order_id, customer_name, status, payment_token, tables (name, id)`
        )
        .in('status', ['process', 'reserved'])
        .order('created_at');

      const result = await query;

      if (result.error)
        toast.error('Get Active Order Data Failed', {
          description: result.error.message,
        });

      return result.data;
    },
  });

  const { data: tables, refetch: refetchTables } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => {
      const result = await supabase
        .from('tables')
        .select('*')
        .order('created_at')
        .order('status');

      return result.data;
    },
  });

  const totalPages = useMemo(() => {
    return orders && orders.count !== null
      ? Math.ceil(orders.count / currentLimit)
      : 0;
  }, [orders]);

  const [reservedState, reservedAction] = useActionState(
    updateReservation,
    INITIAL_STATE_ACTION
  );

  const handleReservation = async ({
    id,
    table_id,
    status,
  }: {
    id: string;
    table_id: string;
    status: string;
  }) => {
    const formData = new FormData();
    Object.entries({ id, table_id, status }).forEach(([key, value]) => {
      formData.append(key, value);
    });
    startTransition(() => {
      reservedAction(formData);
    });
  };

  useEffect(() => {
    if (reservedState?.status === 'error') {
      toast.error('Update Reservation Failed', {
        description: reservedState?.errors?._form?.[0],
      });
    }
    if (reservedState?.status === 'success') {
      toast.success('Update Reservation Success');
    }
  }, [reservedState]);

  const reservedActionList = [
    {
      label: (
        <span className='flex items-center gap-2'>
          <Link2Icon /> Process
        </span>
      ),
      action: (id: string, table_id: string) => {
        handleReservation({ id, table_id, status: 'process' });
      },
    },
    {
      label: (
        <span className='flex items-center gap-2'>
          <Ban className='text-red-500' /> Cancel
        </span>
      ),
      action: (id: string, table_id: string) => {
        handleReservation({ id, table_id, status: 'cancelled' });
      },
    },
  ];

  const filteredData = useMemo(() => {
    return (orders?.data || [])?.map((order, index) => {
      return [
        currentLimit * (currentPage - 1) + index + 1,
        order.order_id,
        order.customer_name,
        (order.tables as unknown as { name: string })?.name || 'Take Away',
        <div
          className={cn('w-fit rounded-full px-2 py-1 text-white capitalize', {
            'bg-lime-600': order.status === 'settled',
            'bg-sky-600': order.status === 'process',
            'bg-amber-600': order.status === 'reserved',
            'bg-red-600': order.status === 'cancelled',
          })}
        >
          {order.status}
        </div>,
        <DropdownAction
          menu={
            order.status === 'reserved' && profile.role !== 'kitchen'
              ? reservedActionList.map((item) => ({
                  label: item.label,
                  action: () =>
                    item.action(
                      order.id,
                      (order.tables as unknown as { id: string })?.id
                    ),
                }))
              : [
                  {
                    label: (
                      <Link
                        href={`/order/${order.order_id}`}
                        className='flex items-center gap-2'
                      >
                        <ScrollText /> Detail
                      </Link>
                    ),
                    type: 'link',
                  },
                ]
          }
        />,
      ];
    });
  }, [orders]);

  const [openCreateOrder, setOpenCreateOrder] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel('change-order')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          refetchOrders();
          refetchTables();
          refetchActiveOrders();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className='w-full'>
      <Tabs defaultValue='list'>
        <div className='mb-4 flex w-full flex-col justify-between gap-2 lg:flex-row'>
          <h1 className='text-2xl font-bold'>Order Management</h1>
          <TabsList>
            <TabsTrigger value='list'>Order List</TabsTrigger>
            <TabsTrigger value='map'>Table Map</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value='list'>
          <div className='mb-4 flex justify-between gap-2'>
            <Input
              placeholder='Search...'
              className='max-w-64'
              onChange={(e) => handleChangeSearch(e.target.value)}
            />
            {profile.role !== 'kitchen' && (
              <DropdownMenu
                open={openCreateOrder}
                onOpenChange={setOpenCreateOrder}
              >
                <DropdownMenuTrigger asChild>
                  <Button variant='outline'>Create</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel className='font-bold'>
                    Create Order
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <Dialog>
                    <DialogTrigger className='hover:bg-muted flex w-full items-center gap-2 rounded-md p-2 text-sm'>
                      <Utensils className='size-4' />
                      Dine In
                    </DialogTrigger>
                    <DialogCreateOrderDineIn
                      tables={tables}
                      closeDialog={() => setOpenCreateOrder(false)}
                    />
                  </Dialog>
                  <Dialog>
                    <DialogTrigger className='hover:bg-muted flex w-full items-center gap-2 rounded-md p-2 text-sm'>
                      <Package className='size-4' />
                      Take Away
                    </DialogTrigger>
                    <DialogCreateOrderTakeAway
                      closeDialog={() => setOpenCreateOrder(false)}
                    />
                  </Dialog>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          <DataTable
            headers={HEADER_TABLE_ORDER}
            data={filteredData}
            isLoading={isLoading}
            totalPages={totalPages}
            currentPage={currentPage}
            currentLimit={currentLimit}
            onChangePage={handleChangePage}
            onChangeLimit={handleChangeLimit}
          />
        </TabsContent>
        <TabsContent value='map'>
          <TableMap
            tables={tables || []}
            activeOrders={activeOrders || []}
            handleReservation={(
              id: string,
              table_id: string,
              status: string
            ) => {
              handleReservation({ id, table_id, status });
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
