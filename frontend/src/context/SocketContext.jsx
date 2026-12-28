import React, { createContext, useContext } from "react";
import socket from "../api/websocket.api";

const SocketContext = createContext(socket);

export const SocketProvider = ({ children }) => (
  <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
);

export const useSocketContext = () => useContext(SocketContext);
