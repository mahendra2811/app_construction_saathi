type RefreshableQuery = {
  isFetching: boolean;
  isError: boolean;
  dataUpdatedAt: number;
  refetch: (options: { throwOnError: boolean; cancelRefetch: boolean }) => Promise<unknown>;
};

export function queryRefresh(query: RefreshableQuery) {
  return {
    fetching: query.isFetching,
    updatedAt: query.dataUpdatedAt,
    failed: query.isError,
    onRefresh: () => query.refetch({ throwOnError: true, cancelRefetch: false }),
  };
}
