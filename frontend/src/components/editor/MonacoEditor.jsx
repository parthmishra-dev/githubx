export default function MonacoEditor({ value = "", onChange }) {
  return <textarea value={value} onChange={(event) => onChange?.(event.target.value)} />;
}
