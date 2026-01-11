import { useMutation, useQuery, type UseMutationOptions, type UseQueryOptions } from '@tanstack/react-query';

import { api, type ApiResponse } from '../services/api';

type QueryKey = readonly unknown[];

export const useApiQuery = <T>(
  queryKey: QueryKey,
  url: string,
  options?: Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await api.get<ApiResponse<T>>(url);
      return response.data.data as T;
    },
    ...options,
  });
};

export const useApiMutation = <TVariables, TData = unknown>(
  url: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  options?: Omit<UseMutationOptions<TData, Error, TVariables>, 'mutationFn'>
) => {
  return useMutation({
    mutationFn: async (variables: TVariables) => {
      const response = await api.request<ApiResponse<TData>>({
        url,
        method,
        data: variables,
      });
      return response.data.data as TData;
    },
    ...options,
  });
};

export const useApiMutationCustom = <TVariables, TData = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, Error, TVariables>, 'mutationFn'>
) => {
  return useMutation({
    mutationFn,
    ...options,
  });
};
