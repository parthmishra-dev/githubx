import apiClient from "./apiClient";

/* =========================================
    RESOLVE MERGE CONFLICT
========================================= */

export const resolveConflict = async (
  data
) => {

  return apiClient.post(
    "/api/conflicts/resolve",
    data
  );

};