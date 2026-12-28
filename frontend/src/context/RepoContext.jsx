import React, { createContext, useContext, useState } from "react";

const RepoContext = createContext(null);

export const RepoProvider = ({ children }) => {
  const [repositories, setRepositories] = useState([]);
  return (
    <RepoContext.Provider value={{ repositories, setRepositories }}>
      {children}
    </RepoContext.Provider>
  );
};

export const useRepoContext = () => useContext(RepoContext);
