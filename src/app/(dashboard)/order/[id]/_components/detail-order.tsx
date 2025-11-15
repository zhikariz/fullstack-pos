'use client';

import DataTable from '@/components/common/data-table';
import { Button } from '@/components/ui/button';
import { HEADER_TABLE_DETAIL_ORDER } from '@/constants/order-constant';
import useDataTable from '@/hooks/use-data-table';
import { createClientSupabase } from '@/lib/supabase/default';
import { cn, convertIDR } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { startTransition, useActionState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { Summary } from './summary';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EllipsisVertical } from 'lucide-react';
import { updateStatusOrderItem } from '../../actions';
import { INITIAL_STATE_ACTION } from '@/constants/general-constant';
import { useAuthStore } from '@/stores/auth-store';
import Receipt from './receipt';

export const DetailOrder = ({ id }: { id: string }) => {
  const profile = useAuthStore((state) => state.profile);
  const supabase = createClientSupabase();
  const { currentPage, currentLimit, handleChangePage, handleChangeLimit } =
    useDataTable();

  const { data: order } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const result = await supabase
        .from('orders')
        .select(
          'id, customer_name, status, payment_token, tables (name, id), created_at'
        )
        .eq('order_id', id)
        .single();

      if (result.error)
        toast.error('Get Order Data Failed', {
          description: result.error.message,
        });

      return result.data;
    },
    enabled: !!id,
  });

  const {
    data: orderMenu,
    isLoading: isLoadingOrderMenu,
    refetch: refetchOrderMenu,
  } = useQuery({
    queryKey: ['orders_menus', order?.id, currentPage, currentLimit],
    queryFn: async () => {
      const result = await supabase
        .from('orders_menus')
        .select('*, menus(id, name, image_url, price)', { count: 'exact' })
        .eq('order_id', order?.id)
        .order('status');

      if (result.error)
        toast.error('Get Order Menu Data Failed', {
          description: result.error.message,
        });

      return result;
    },
    enabled: !!order?.id,
  });

  const [updateStatusOrderState, updateStatusOrderAction] = useActionState(
    updateStatusOrderItem,
    INITIAL_STATE_ACTION
  );

  const handleUpdateStatusOrder = async (data: {
    id: string;
    status: string;
  }) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    startTransition(() => {
      updateStatusOrderAction(formData);
    });
  };

  useEffect(() => {
    if (updateStatusOrderState?.status === 'error') {
      toast.error('Update Status Order Failed', {
        description: updateStatusOrderState?.errors?._form?.[0],
      });
    }
    if (updateStatusOrderState?.status === 'success') {
      toast.success('Update Status Order Success');
    }
  }, [updateStatusOrderState]);

  const filteredData = useMemo(() => {
    return (orderMenu?.data || [])?.map((item, index) => {
      return [
        currentLimit * (currentPage - 1) + index + 1,
        <div className='flex items-center gap-2'>
          <Image
            src={item.menus.image_url}
            alt={item.menus.name}
            width={40}
            height={40}
            className='rounded'
          />
          <div className='flex flex-col'>
            {item.menus.name} x {item.quantity}
            <span className='text-muted-foreground text-xs'>
              {item.notes || 'No notes'}
            </span>
          </div>
        </div>,
        <div>{convertIDR(item.menus.price * item.quantity)}</div>,
        <div
          className={cn('w-fit rounded-full px-2 py-1 text-white capitalize', {
            'bg-gray-500': item.status === 'pending',
            'bg-yellow-500': item.status === 'process',
            'bg-blue-500': item.status === 'ready',
            'bg-green-500': item.status === 'served',
          })}
        >
          {item.status}
        </div>,
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              className={cn(
                'data-[state=open]:bg-muted text-muted-foreground flex size-8',
                { hidden: item.status === 'served' }
              )}
              size='icon'
            >
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-40'>
            {['pending', 'process', 'ready'].map((status, index) => {
              const nextStatus = ['process', 'ready', 'served'][index];
              return (
                item.status === status && (
                  <DropdownMenuItem
                    key={status}
                    className='capitalize'
                    onClick={() =>
                      handleUpdateStatusOrder({
                        id: item.id,
                        status: nextStatus,
                      })
                    }
                  >
                    {nextStatus}
                  </DropdownMenuItem>
                )
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>,
      ];
    });
  }, [orderMenu?.data]);

  const totalPages = useMemo(() => {
    return orderMenu && orderMenu.count !== null
      ? Math.ceil(orderMenu.count / currentLimit)
      : 0;
  }, [orderMenu]);

  useEffect(() => {
    if (!order?.id) return;
    const channel = supabase
      .channel('change-order')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders_menus',
          filter: `order_id=eq.${order.id}`,
        },
        () => {
          refetchOrderMenu();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [order?.id]);

  return (
    <div className='w-full space-y-4'>
      <div className='flex w-full items-center justify-between gap-4'>
        <h1 className='text-2xl font-bold'>Detail Order</h1>
        {order?.status !== 'settled' && profile.role !== 'kitchen' && (
          <Link href={`/order/${id}/add`}>
            <Button>Add Order Item</Button>
          </Link>
        )}
        {order?.status === 'settled' && (
          <Receipt order={order} orderMenu={orderMenu?.data} orderId={id} />
        )}
      </div>
      <div className='flex w-full flex-col gap-4 lg:flex-row'>
        <div className='lg:w-2/3'>
          <DataTable
            headers={HEADER_TABLE_DETAIL_ORDER}
            data={filteredData}
            isLoading={isLoadingOrderMenu}
            totalPages={totalPages}
            currentPage={currentPage}
            currentLimit={currentLimit}
            onChangePage={handleChangePage}
            onChangeLimit={handleChangeLimit}
          />
        </div>
        <div className='w-1/3'>
          {order && (
            <Summary order={order} orderMenu={orderMenu?.data} id={id} />
          )}
        </div>
      </div>
    </div>
  );
};
