export const HEADER_TABLE_MENU = [
  'No',
  'Name',
  'Category',
  'Price',
  'Available',
  'Action',
];

export const CATEGORY_LIST = [
  {
    value: 'Coffee',
    label: 'Coffee',
  },
  {
    value: 'Seafood Entrees',
    label: 'Seafood Entrees',
  },
  {
    value: 'Desserts',
    label: 'Desserts',
  },
  {
    value: 'Breakfast',
    label: 'Breakfast',
  },
  {
    value: 'Salads',
    label: 'Salads',
  },
  {
    value: 'Cold Beverages',
    label: 'Cold Beverages',
  },
];

export const AVAILABILITY_LIST = [
  {
    value: 'true',
    label: 'Available',
  },
  {
    value: 'false',
    label: 'Not Available',
  },
];

export const INITIAL_MENU_FORM = {
  name: '',
  description: '',
  category: '',
  price: '',
  discount: '',
  image_url: '',
  is_available: '',
};

export const INITIAL_STATE_MENU = {
  status: 'idle',
  errors: {
    name: [],
    description: [],
    category: [],
    price: [],
    discount: [],
    image_url: [],
    is_available: [],
    _form: [],
  },
};
