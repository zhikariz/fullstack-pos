import {
  INITIAL_ORDER_TAKE_AWAY,
  INITIAL_STATE_ORDER_TAKE_AWAY,
} from '@/constants/order-constant';
import {
  OrderTakeAwayForm,
  orderTakeAwayFormSchema,
} from '@/validations/order-validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { startTransition, useActionState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createOrderTakeAway } from '../actions';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import FormInput from '@/components/common/form-input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const DialogCreateOrderTakeAway = ({
  closeDialog,
}: {
  closeDialog: () => void;
}) => {
  const form = useForm<OrderTakeAwayForm>({
    resolver: zodResolver(orderTakeAwayFormSchema),
    defaultValues: INITIAL_ORDER_TAKE_AWAY,
  });
  const [createOrderState, createOrderAction, isPendingCreateOrder] =
    useActionState(createOrderTakeAway, INITIAL_STATE_ORDER_TAKE_AWAY);

  const onSubmit = form.handleSubmit(async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });
    startTransition(() => {
      createOrderAction(formData);
    });
  });
  useEffect(() => {
    if (createOrderState?.status === 'error') {
      toast.error('Create Order Failed', {
        description: createOrderState?.errors?._form?.[0],
      });
    }
    if (createOrderState?.status === 'success') {
      toast.success('Create Order Success');
      form.reset();
      closeDialog();
    }
  }, [createOrderState]);
  return (
    <DialogContent className='sm:max-w-[425px]'>
      <Form {...form}>
        <DialogHeader>
          <DialogTitle>Create Order Take Away</DialogTitle>
          <DialogDescription>Insert a new Order</DialogDescription>
        </DialogHeader>
        <form action='' onSubmit={onSubmit} className='space-y-4'>
          <div className='max-h-[50vh] space-y-4 overflow-y-auto p-1'>
            <FormInput
              form={form}
              name='customer_name'
              label='Customer Name'
              placeholder='Insert customer name here'
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant='outline'>Cancel</Button>
            </DialogClose>
            <Button type='submit'>
              {isPendingCreateOrder ? (
                <Loader2 className='animate-spin'></Loader2>
              ) : (
                'Create'
              )}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default DialogCreateOrderTakeAway;
