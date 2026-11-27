export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  const gaya =
    type === 'success'
      ? 'border-green-200 bg-green-50 text-green-700'
      : type === 'warning'
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-red-200 bg-red-50 text-red-700';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 text-sm ${gaya}`}>
      {children}
    </div>
  );
}
