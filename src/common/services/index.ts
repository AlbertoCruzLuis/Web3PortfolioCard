import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { Repository } from "../api/repository/Repository";

export function createCrudHooks<
  T extends { id: ID },
  ID = number,
  CreateInput = Partial<T>,
>(repository: Repository<T, ID, CreateInput>) {
  const baseKey = ["crud", repository.url];

  return {
    useMany: (filter: Partial<T> = {}, options?: UseQueryOptions<T[], Error>) =>
      useQuery({
        queryKey: [...baseKey, "many", filter],
        queryFn: () => repository.findManyBy(filter),
        ...options,
      }),

    useOne: (filter: Partial<T>, options?: UseQueryOptions<T | null, Error>) =>
      useQuery({
        queryKey: [...baseKey, "one", filter],
        queryFn: () => repository.findFirstBy(filter),
        enabled: Object.keys(filter)?.length > 0,
        ...options,
      }),

    useCreate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: (data: CreateInput) => repository.create(data),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [...baseKey, "many"] });
        },
      });
    },

    useUpdate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: (updates: Partial<T> & { id: ID }) => {
          const { id, ...rest } = updates;
          return repository.update(id, rest);
        },
        onSuccess: (_data, variables) => {
          queryClient.invalidateQueries({ queryKey: [...baseKey, "many"] });
          queryClient.invalidateQueries({
            queryKey: [...baseKey, "one", { id: variables.id }],
          });
        },
      });
    },

    useDelete: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: (id: ID) => repository.delete(id),
        onSuccess: (_data, id) => {
          queryClient.invalidateQueries({ queryKey: [...baseKey, "many"] });
          queryClient.invalidateQueries({
            queryKey: [...baseKey, "one", { id }],
          });
        },
      });
    },
  };
}
