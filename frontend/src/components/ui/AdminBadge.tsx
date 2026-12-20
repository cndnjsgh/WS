// 관리자 이름 옆에 붙는 표시 (헤더, 게시글, 댓글에서 같이 사용)
export function AdminBadge() {
  return (
    <span
      title="관리자"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-linear-to-r from-brand-500 to-brand-700 px-2 py-0.5 align-middle text-[11px] font-semibold leading-4 text-white shadow-sm"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className="size-3" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M10 1.5 3 4.5v5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9v-5l-7-3Zm3.2 6.3a.75.75 0 0 0-1.1-1l-2.9 3.2-1.4-1.4a.75.75 0 1 0-1.06 1.06l1.95 1.95a.75.75 0 0 0 1.09-.03l3.42-3.78Z"
          clipRule="evenodd"
        />
      </svg>
      관리자
    </span>
  );
}
