'use client';

import { Button } from '@/components/ui/button';
import { Ban } from 'lucide-react';
import Link from 'next/link';

export const Failed = () => {
  return (
    <div className='flex w-full flex-col items-center justify-center gap-4'>
      <Ban className='size-15 text-red-500' />
      <h1 className='text-2xl font-bold'>Payment Failed</h1>
      <Link href='/order'>
        <Button>Back To Order</Button>
      </Link>
    </div>
  );
};
