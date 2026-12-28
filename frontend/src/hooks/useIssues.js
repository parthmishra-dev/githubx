import { useState } from "react";

export const useIssues = () => {
  const [issues, setIssues] = useState([]);
  return { issues, setIssues };
};
