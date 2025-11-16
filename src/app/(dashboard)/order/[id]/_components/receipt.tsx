import { Button } from '@/components/ui/button';
import { usePricing } from '@/hooks/use-pricing';
import { convertIDR } from '@/lib/utils';
import { Menu } from '@/validations/menu-validation';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

const Receipt = ({
  order,
  orderMenu,
  orderId,
}: {
  order: {
    customer_name: string;
    tables: { name: string }[];
    status: string;
    created_at: string;
  };
  orderMenu:
    | {
        id: string;
        menus: Menu;
        quantity: number;
        nominal: number;
        status: string;
      }[]
    | null
    | undefined;
  orderId: string;
}) => {
  const { grandTotal, totalPrice, tax, service } = usePricing(orderMenu || []);
  const contentRef = useRef<HTMLDivElement>(null);
  const reactToPrint = useReactToPrint({ contentRef });
  return (
    <div className='relative'>
      <Button onClick={reactToPrint}>Print Receipt</Button>
      <div
        ref={contentRef}
        className='absolute top-0 -z-10 flex w-full flex-col p-8'
      >
        <h4 className='border-b border-dashed pb-4 text-center text-2xl font-bold'>
          My Cafe
        </h4>
        <div className='space-y-2 border-b border-dashed py-4 text-sm'>
          <p>
            Bill No : <span className='font-bold'>{orderId}</span>
          </p>
          <p>
            Table :{' '}
            <span className='font-bold'>
              {(order?.tables as unknown as { name: string })?.name}
            </span>
          </p>
          <p>
            Customer : <span className='font-bold'>{order?.customer_name}</span>
          </p>
          <p>
            Date :{' '}
            <span className='font-bold'>
              {new Date(order?.created_at).toLocaleString()}
            </span>
          </p>
        </div>
        <div className='flex flex-col gap-2 border-b border-dashed py-4 text-sm'>
          {orderMenu?.map((item, index) => (
            <div key={item.id} className='flex items-center justify-between'>
              <p>
                {item.menus.name} x {item.quantity}
              </p>
              <p>{convertIDR(item.menus.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className='flex flex-col gap-2 py-4 text-sm'>
          <div className='flex items-center justify-between'>
            <p>Sub Total</p>
            <p>{convertIDR(totalPrice)}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p>Tax</p>
            <p>{convertIDR(tax)}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p>Service</p>
            <p>{convertIDR(service)}</p>
          </div>
          <div className='flex items-center justify-between'>
            <p>Grand Total</p>
            <p>{convertIDR(grandTotal)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receipt;
