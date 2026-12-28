export default function SocketStatus({ connected = false }) {
  return <span>{connected ? "Connected" : "Disconnected"}</span>;
}
