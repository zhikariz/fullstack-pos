import { Button } from '@/components/ui/button';
import Link from 'next/link';

const Home = () => {
  return (
    <div className='bg-muted flex h-screen flex-col items-center justify-center space-y-4'>
      <h1 className='text-4xl font-semibold'>Welcome Helmi Adi Prasetyo</h1>
      <Link href='/admin'>
        <Button className='cursor-pointer bg-teal-500 text-white'>
          Access Dashboard
        </Button>
      </Link>
    </div>
  );
};

export default Home;
