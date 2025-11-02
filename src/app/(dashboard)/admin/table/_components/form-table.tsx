import FormInput from '@/components/common/form-input';
import FormSelect from '@/components/common/form-select';
import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { TABLE_STATUS_LIST } from '@/constants/table-constant';
import { Loader2 } from 'lucide-react';
import { FormEvent } from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';

export const FormTable = <T extends FieldValues>({
  form,
  onSubmit,
  isLoading,
  type,
}: {
  form: UseFormReturn<T>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  type: 'Create' | 'Update';
}) => {
  return (
    <DialogContent className='sm:max-w-[425px]'>
      <Form {...form}>
        <DialogHeader>
          <DialogTitle>{type} Table</DialogTitle>
          <DialogDescription>
            {type === 'Create'
              ? 'Insert a new Table'
              : 'Make Changes Table Here'}
          </DialogDescription>
        </DialogHeader>
        <form action='' onSubmit={onSubmit} className='space-y-4'>
          <FormInput
            form={form}
            name={'name' as Path<T>}
            label='Table Name'
            placeholder='Insert table name'
          />
          <FormInput
            form={form}
            name={'description' as Path<T>}
            label='Description'
            placeholder='Insert table description'
          />
          <FormInput
            form={form}
            name={'capacity' as Path<T>}
            label='Capacity'
            placeholder='Insert table capacity'
            type='number'
          />
          <FormSelect
            form={form}
            name={'status' as Path<T>}
            label='Status'
            selectItem={TABLE_STATUS_LIST}
          />

          <DialogFooter>
            <DialogClose asChild>
              <Button variant='outline'>Cancel</Button>
            </DialogClose>
            <Button type='submit'>
              {isLoading ? <Loader2 className='animate-spin'></Loader2> : type}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};
