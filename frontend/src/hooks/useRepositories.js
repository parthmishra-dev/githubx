import { useState } from "react";

export const useRepositories = () => {
  const [repositories, setRepositories] = useState([]);
  return { repositories, setRepositories };
};
