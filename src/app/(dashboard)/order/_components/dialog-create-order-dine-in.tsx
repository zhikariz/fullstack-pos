import {
  INITIAL_ORDER,
  INITIAL_STATE_ORDER,
  STATUS_CREATE_ORDER,
} from '@/constants/order-constant';
import { OrderForm, orderFormSchema } from '@/validations/order-validation';
import { Table } from '@/validations/table-validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { startTransition, useActionState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createOrder } from '../actions';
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
import FormSelect from '@/components/common/form-select';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const DialogCreateOrderDineIn = ({
  tables,
  closeDialog,
  selectedTable,
}: {
  tables?: Table[] | undefined | null;
  closeDialog: () => void;
  selectedTable?: {
    id: string;
    name: string;
  };
}) => {
  const form = useForm<OrderForm>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: INITIAL_ORDER,
  });
  const [createOrderState, createOrderAction, isPendingCreateOrder] =
    useActionState(createOrder, INITIAL_STATE_ORDER);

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

  useEffect(() => {
    if (selectedTable) {
      form.setValue('table_id', `${selectedTable.id}`);
    }
  }, [selectedTable]);
  return (
    <DialogContent className='sm:max-w-[425px]'>
      <Form {...form}>
        <DialogHeader>
          <DialogTitle>Create Order Dine In</DialogTitle>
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
            {selectedTable ? (
              <div className='space-y-2'>
                <Label>Table</Label>
                <Input name='table_id' value={selectedTable.name} disabled />
              </div>
            ) : (
              <FormSelect
                form={form}
                name='table_id'
                label='Table'
                selectItem={(tables || [])?.map((table: Table) => ({
                  value: `${table.id}`,
                  label: `${table.name} - ${table.status} (${table.capacity} pax)`,
                  disabled: table.status !== 'available',
                }))}
              />
            )}

            <FormSelect
              form={form}
              name='status'
              label='Status'
              selectItem={STATUS_CREATE_ORDER}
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

export default DialogCreateOrderDineIn;
