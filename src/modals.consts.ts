import { ReportPrintModal } from './parcels/card-details/ReportPrintModal/ReportPrintModal';
import { CreateListModal } from './parcels/lists/modals/CreateListModal/CreateListModal';
import { EditListModal } from './parcels/lists/modals/EditListModal/EditListModal';
import type { ModalRegistry } from './parcels/modals/types';

export const modalRegistry = {
  createList: {
    component: CreateListModal,
  },
  editList: {
    component: EditListModal,
  },
  reportPrint: {
    component: ReportPrintModal,
  },
} as const satisfies ModalRegistry;
