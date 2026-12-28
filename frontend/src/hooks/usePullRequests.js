import { useState } from "react";

export const usePullRequests = () => {
  const [pullRequests, setPullRequests] = useState([]);
  return { pullRequests, setPullRequests };
};
