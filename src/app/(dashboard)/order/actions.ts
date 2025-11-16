'use server';

import createClient from '@/lib/supabase/server';
import { FormState } from '@/types/general';
import { Cart, OrderFormState } from '@/types/order';
import {
  orderFormSchema,
  orderTakeAwayFormSchema,
} from '@/validations/order-validation';
import { redirect } from 'next/navigation';
import z from 'zod';
import midtrans from 'midtrans-client';
import { environment } from '@/configs/environment';

export const createOrder = async (
  prevState: OrderFormState,
  formData: FormData
) => {
  const validatedFields = orderFormSchema.safeParse({
    customer_name: formData.get('customer_name'),
    table_id: formData.get('table_id'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      status: 'error',
      errors: {
        ...z.flattenError(validatedFields.error),
        _form: [],
      },
    };
  }

  const supabase = await createClient();

  const orderId = `MYCAFE-${Date.now()}`;

  const [orderResult, tableResult] = await Promise.all([
    supabase.from('orders').insert({
      order_id: orderId,
      customer_name: validatedFields.data.customer_name,
      table_id: validatedFields.data.table_id,
      status: validatedFields.data.status,
    }),
    supabase
      .from('tables')
      .update({
        status:
          validatedFields.data.status === 'reserved'
            ? 'reserved'
            : 'unavailable',
      })
      .eq('id', validatedFields.data.table_id),
  ]);

  const orderError = orderResult.error;
  const tableError = tableResult.error;

  if (orderError || tableError) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [
          ...(orderError ? [orderError.message] : []),
          ...(tableError ? [tableError.message] : []),
        ],
      },
    };
  }

  return {
    status: 'success',
  };
};

export const updateReservation = async (
  prevState: FormState,
  formData: FormData
) => {
  const supabase = await createClient();

  const [orderResult, tableResult] = await Promise.all([
    supabase
      .from('orders')
      .update({
        status: formData.get('status'),
      })
      .eq('id', formData.get('id')),
    supabase
      .from('tables')
      .update({
        status:
          formData.get('status') === 'process' ? 'unavailable' : 'available',
      })
      .eq('id', formData.get('table_id')),
  ]);

  const orderError = orderResult.error;
  const tableError = tableResult.error;

  if (orderError || tableError) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [
          ...(orderError ? [orderError.message] : []),
          ...(tableError ? [tableError.message] : []),
        ],
      },
    };
  }

  return {
    status: 'success',
  };
};

export const addOrderItem = async (
  prevState: OrderFormState,
  data: {
    order_id: string;
    items: Cart[];
  }
) => {
  const supabase = await createClient();
  const payload = data.items.map(({ total, menu, ...item }) => item);

  const { error } = await supabase.from('orders_menus').insert(payload);

  if (error) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [error.message],
      },
    };
  }

  redirect(`/order/${data.order_id}`);
};

export const updateStatusOrderItem = async (
  prevState: FormState,
  formData: FormData
) => {
  const supabase = await createClient();

  const { error } = await supabase
    .from('orders_menus')
    .update({
      status: formData.get('status'),
    })
    .eq('id', formData.get('id'));

  if (error) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [error.message],
      },
    };
  }

  return {
    status: 'success',
  };
};

export const generatePayment = async (
  prevState: FormState,
  formData: FormData
) => {
  const supabase = await createClient();
  const orderId = formData.get('id') as string;
  const grossAmount = formData.get('gross_amount');
  const customerName = formData.get('customer_name');

  const snap = new midtrans.Snap({
    isProduction: false,
    serverKey: environment.MIDTRANS_SERVER_KEY!,
  });

  const parameter = {
    transaction_details: {
      order_id: `${orderId}`,
      gross_amount: parseFloat(grossAmount as string),
    },
    customer_details: {
      first_name: customerName,
    },
  };

  const result = await snap.createTransaction(parameter);

  if (result.error_messages) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [result.error_messages],
      },
      data: {
        payment_token: '',
      },
    };
  }
  const { error } = await supabase
    .from('orders')
    .update({
      payment_token: result.token,
    })
    .eq('order_id', orderId);

  if (error) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [error.message],
      },
    };
  }

  return {
    status: 'success',
    data: {
      payment_token: `${result.token}`,
    },
  };
};

export const createOrderTakeAway = async (
  prevState: OrderFormState,
  formData: FormData
) => {
  const validatedFields = orderTakeAwayFormSchema.safeParse({
    customer_name: formData.get('customer_name'),
  });

  if (!validatedFields.success) {
    return {
      status: 'error',
      errors: {
        ...z.flattenError(validatedFields.error),
        _form: [],
      },
    };
  }

  const supabase = await createClient();

  const orderId = `MYCAFE-${Date.now()}`;

  const { error } = await supabase.from('orders').insert({
    order_id: orderId,
    customer_name: validatedFields.data.customer_name,
    status: 'process',
  });

  if (error) {
    return {
      status: 'error',
      errors: {
        ...prevState.errors,
        _form: [error.message],
      },
    };
  }

  return {
    status: 'success',
  };
};
