import { createContext, useContext } from 'react';

const DEFAULT_PENDING_ACTIONS = {
  pendingUpdates: [],
  activePendingUpdates: [],
  pendingUpdatesByTalentId: {},
  standByCount: 0,
  pendingPolasCount: 0,
  totalPendingCount: 0,
};

export const PendingActionsContext = createContext(DEFAULT_PENDING_ACTIONS);

export function usePendingActions() {
  return useContext(PendingActionsContext) || DEFAULT_PENDING_ACTIONS;
}
