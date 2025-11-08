'use client';

import { LineCharts } from '@/components/common/line-chart';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import createClient from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';

export const Dashboard = () => {
  const supabase = createClient();

  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  lastWeek.setHours(0, 0, 0, 0);

  const {
    data: orders,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['orders-per-day'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('created_at')
        .gte('created_at', lastWeek.toISOString())
        .order('created_at');

      const counts: Record<string, number> = {};

      (data || []).forEach((order) => {
        const date = new Date(order.created_at).toISOString().slice(0, 10);
        counts[date] = (counts[date] || 0) + 1;
      });

      return Object.entries(counts).map(([name, total]) => ({ name, total }));
    },
  });
  return (
    <div className='w-full'>
      <div className='mb-4 flex w-full flex-col justify-between gap-2 lg:flex-row'>
        <h1 className='text-2xl font-bold'>Dashboard</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Order Create per Week</CardTitle>
          <CardDescription>
            Showing order from {lastWeek.toLocaleDateString()} to{' '}
            {new Date().toLocaleDateString()}
          </CardDescription>
        </CardHeader>
        <div className='h-64 w-full p-6'>
          <LineCharts data={orders || []} />
        </div>
      </Card>
    </div>
  );
};
