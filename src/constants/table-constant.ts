export const HEADER_TABLE_TABLE = [
  'No',
  'Name',
  'Capacity',
  'Status',
  'Action',
];

export const TABLE_STATUS_LIST = [
  {
    value: 'available',
    label: 'Available',
  },
  {
    value: 'unavailable',
    label: 'Unavailable',
  },
  {
    value: 'reserved',
    label: 'Reserved',
  },
];

export const INITIAL_TABLE_FORM = {
  name: '',
  description: '',
  capacity: '',
  status: '',
};

export const INITIAL_STATE_TABLE = {
  status: 'idle',
  errors: {
    name: [],
    description: [],
    capacity: [],
    status: [],
    _form: [],
  },
};
