import type { ButtonHTMLAttributes } from 'react';

type Props = { page: number; totalPages: number; onChange: (page: number) => void };

export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);

  return (
    <nav className="mt-6 flex justify-center gap-1">
      <PageButton disabled={page === 1} onClick={() => onChange(page - 1)}>
        이전
      </PageButton>
      {pages.map((p) => (
        <PageButton key={p} active={p === page} onClick={() => onChange(p)}>
          {p}
        </PageButton>
      ))}
      <PageButton disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        다음
      </PageButton>
    </nav>
  );
}

function PageButton({ active = false, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={`min-w-9 rounded-lg px-3 py-1.5 text-sm disabled:opacity-40 ${
        active ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 hover:bg-brand-100'
      }`}
      {...props}
    />
  );
}
