'use client';
import { Button } from '@/components/ui/button';
import createClient from '@/lib/supabase/client';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export const Success = () => {
  const supabase = createClient();
  const searchParam = useSearchParams();
  const orderId = searchParam.get('order_id') || '';
  const { mutate } = useMutation({
    mutationKey: ['mutateUpdateStatusOrder'],
    mutationFn: async () => {
      const { data } = await supabase
        .from('orders')
        .update({ status: 'settled' })
        .eq('order_id', orderId)
        .select()
        .single();

      if (data && data.table_id) {
        await supabase
          .from('tables')
          .update({ status: 'available' })
          .eq('id', data.table_id);
      }
    },
  });
  useEffect(() => {
    mutate();
  }, [orderId]);

  return (
    <div className='flex w-full flex-col items-center justify-center gap-4'>
      <CheckCircle className='size-15 text-green-400' />
      <h1 className='text-2xl font-bold'>Payment Success</h1>
      <Link href='/order'>
        <Button>Back to Order</Button>
      </Link>
    </div>
  );
};
