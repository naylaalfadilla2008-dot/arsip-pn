const KOLOM = {
  3: 'sm:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
};

/** Panel statistik: sel-sel dipisah garis tipis (gap-px di atas latar garis). */
export default function StatStrip({ kolom = 4, children }) {
  return (
    <div className={`grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 ${KOLOM[kolom]}`}>
      {children}
    </div>
  );
}
