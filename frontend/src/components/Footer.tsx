// 금융 정보를 다루는 서비스라 데이터 출처와 "참고용" 안내를 모든 화면 아래에 둠
export function Footer() {
  return (
    <footer className="border-t border-brand-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:items-start sm:gap-10">
        <div>
          <p className="text-base font-bold text-brand-600">WS</p>
          <p className="mt-1 whitespace-nowrap">적금 추천 · 금융 뉴스 · 커뮤니티</p>
        </div>
        <div className="flex-1 leading-6">
          <p>데이터 출처: 금융감독원 금융상품통합비교공시 (매일 오전 6시 갱신)</p>
          <p>표시된 금리와 수령액은 참고용이며 실제 가입 조건에 따라 달라질 수 있어요.</p>
        </div>
        <div className="leading-6 sm:text-right">
          <a href="https://github.com/cndnjsgh/WS" target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
            GitHub
          </a>
          <p>© {new Date().getFullYear()} WS</p>
        </div>
      </div>
    </footer>
  );
}
