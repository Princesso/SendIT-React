import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as parcelsApi from '../api/parcels.js';

export const parcelKeys = {
  all: ['parcels'],
  detail: (id) => ['parcels', String(id)],
};

export function useParcels() {
  return useQuery({
    queryKey: parcelKeys.all,
    queryFn: ({ signal }) => parcelsApi.listParcels({ signal }),
  });
}

export function useParcel(id) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: parcelKeys.detail(id),
    queryFn: ({ signal }) => parcelsApi.getParcel(id, { signal }),
    // Show the row from the list instantly while the detail request refreshes it.
    placeholderData: () =>
      queryClient.getQueryData(parcelKeys.all)?.find((p) => String(p.id) === String(id)),
  });
}

/** Mutation that refreshes parcel queries afterwards and caches the returned parcel. */
function useParcelMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (parcel) => {
      if (parcel?.id !== undefined) queryClient.setQueryData(parcelKeys.detail(parcel.id), parcel);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: parcelKeys.all }),
  });
}

export const useCreateParcel = () => useParcelMutation(parcelsApi.createParcel);
export const useChangeDestination = () =>
  useParcelMutation(({ id, toAddress }) => parcelsApi.changeDestination(id, toAddress));
export const useCancelParcel = () => useParcelMutation((id) => parcelsApi.cancelParcel(id));
export const useUpdateStatus = () =>
  useParcelMutation(({ id, status }) => parcelsApi.updateStatus(id, status));
export const useUpdateLocation = () =>
  useParcelMutation(({ id, currentLocation }) => parcelsApi.updateLocation(id, currentLocation));
