import DarkmodeToggle from '@/components/common/darkmode-toggle';
import { Coffee } from 'lucide-react';
import { ReactNode } from 'react';

type AuthLayoutProps = {
  children: ReactNode;
};

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className='bg-muted relative flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10'>
      <div className='absolute top-4 right-4'>
        <DarkmodeToggle />
      </div>
      <div className='flex w-full max-w-sm flex-col gap-6'>
        <div className='flex items-center gap-2 self-center font-medium'>
          <div className='flex items-center justify-center rounded-md bg-teal-500 p-2'>
            <Coffee className='size-4' />
          </div>
          WPU Cafe
        </div>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
