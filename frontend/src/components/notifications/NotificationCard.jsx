export default function NotificationCard({ notification }) {
  return <div>{notification?.message || "Notification"}</div>;
}
