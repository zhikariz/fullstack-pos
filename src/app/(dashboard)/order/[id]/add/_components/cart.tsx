import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { INITIAL_STATE_ACTION } from '@/constants/general-constant';
import { useDebounce } from '@/hooks/use-debounce';
import { convertIDR } from '@/lib/utils';
import { Cart } from '@/types/order';
import { Menu } from '@/validations/menu-validation';
import Image from 'next/image';
import { Dispatch, SetStateAction, useActionState } from 'react';
import { addOrderItem } from '../../../actions';
import { Loader2 } from 'lucide-react';

export const CartSection = ({
  order,
  carts,
  setCarts,
  onAddToCart,
  isLoading,
  onOrder,
}: {
  order:
    | {
        customer_name: string;
        tables: {
          name: string;
        }[];
        status: string;
      }
    | null
    | undefined;
  carts: Cart[];
  setCarts: Dispatch<SetStateAction<Cart[]>>;
  onAddToCart: (menu: Menu, action: 'increment' | 'decrement') => void;
  isLoading: boolean;
  onOrder: () => void;
}) => {
  const debounce = useDebounce();

  const handleAddNote = (menuId: string, notes: string) => {
    setCarts(
      carts.map((item) => (item.menu_id === menuId ? { ...item, notes } : item))
    );
  };

  return (
    <Card className='w-full shadow-sm'>
      <CardContent className='space-y-4'>
        <h3 className='text-lg font-semibold'>Customer Information</h3>
        {order && (
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label>Name</Label>
              <Input value={order?.customer_name} disabled />
            </div>
            <div className='space-y-2'>
              <Label>Table</Label>
              <Input
                value={
                  (order?.tables as unknown as { name: string })?.name ||
                  'Take Away'
                }
                disabled
              />
            </div>
          </div>
        )}
        <Separator />
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold'>Cart</h3>
          {carts.length > 0 ? (
            carts?.map((item: Cart) => (
              <div className='space-y-2' key={item.menu_id}>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Image
                      src={item.menu.image_url as string}
                      alt={item.menu.name}
                      width={30}
                      height={30}
                      className='rounded'
                    />
                    <div>
                      <p className='text-sm'>{item.menu.name}</p>
                      <p className='text-muted-foreground text-xs'>
                        {convertIDR(item.nominal / item.quantity)}
                      </p>
                    </div>
                  </div>
                  <p className='text-sm'>{convertIDR(item.nominal)}</p>
                </div>
                <div className='flex w-full items-center gap-4'>
                  <Input
                    placeholder='Add Notes here'
                    className='w-full'
                    onChange={(e) =>
                      debounce(
                        () => handleAddNote(item.menu!.id, e.target.value),
                        500
                      )
                    }
                  />
                  <div className='flex items-center gap-4'>
                    <Button
                      className='cursor-pointer font-semibold'
                      variant='outline'
                      onClick={() => onAddToCart(item.menu, 'decrement')}
                    >
                      -
                    </Button>
                    <p className='font-semibold'>{item.quantity}</p>
                    <Button
                      className='cursor-pointer font-semibold'
                      variant='outline'
                      onClick={() => onAddToCart(item.menu, 'increment')}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className='text-muted-foreground text-sm'>No items in cart.</p>
          )}
          <Button
            onClick={() => onOrder()}
            className='w-full cursor-pointer bg-teal-500 font-semibold text-white hover:bg-teal-600'
          >
            {isLoading ? <Loader2 className='animate-spin' /> : 'Order'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
