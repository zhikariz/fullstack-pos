import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/input';
import { FileImage, FileImageIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getImageData } from '@/lib/utils';
import { Preview } from '@/types/general';

const FormImage = <T extends FieldValues>({
  form,
  name,
  label,
  preview,
  setPreview,
}: {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  preview?: {
    file: File;
    displayUrl: string;
  };
  setPreview?: (preview: Preview) => void;
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field: { onChange, ...rest } }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <div className='flex items-center gap-2'>
              <Avatar className='h-9 w-9 rounded-lg'>
                <AvatarImage
                  src={preview?.displayUrl}
                  alt='preview'
                  className='object-cover'
                />
                <AvatarFallback className='rounded-lg'>
                  <FileImage className='h-4 w-4' />
                </AvatarFallback>
              </Avatar>
              <Input
                type='file'
                name={rest.name}
                ref={rest.ref}
                onBlur={rest.onBlur}
                disabled={rest.disabled}
                onChange={async (event) => {
                  onChange(event);
                  const { file, displayUrl } = getImageData(event);
                  if (file) {
                    setPreview?.({ file, displayUrl });
                  }
                }}
              />
            </div>
          </FormControl>
          <FormMessage className='text-xs' />
        </FormItem>
      )}
    />
  );
};

export default FormImage;
