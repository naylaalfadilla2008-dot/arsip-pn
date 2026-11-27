import Link from 'next/link';

/** href: fungsi (nomorHalaman) => string alamat. */
export default function Pagination({ page, pages, total, href, satuan = 'data' }) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
      <span>
        {Number(total).toLocaleString('id-ID')} {satuan} · halaman {page} dari {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 && <Link href={href(page - 1)} className="btn-secondary">← Sebelumnya</Link>}
        {page < pages && <Link href={href(page + 1)} className="btn-secondary">Berikutnya →</Link>}
      </div>
    </div>
  );
}
