import {
  decodeEntities,
  parsePressBody,
  parsePressList,
  pressDate,
  pressUrl,
} from './fsc-press';

const LIST = `
<div class="board-list-wrap">
    <ul>
    <li>
            <div class="inner">
                <div class="count">15556</div>
                <div class="cont">
                    <div class="subject">
                        <a href="/no010101/88433?srchCtgry=&curPage=&srchKey=&srchText=&srchBeginDt=&srchEndDt=" title="상호금융권의 구조적 문제 해결과 미래 대응을 위해 관계기관과 민간 전문가가 힘을 모으겠습니다." class="new">상호금융권의 구조적 문제 해결과 미래 대응을 위해 관계기관과 민간 전문가가 힘을 모으겠습니다.<span class="newbbs-span">. 금일 등록된 게시글</span></a>
                    </div>
                    <div class="info">
                    <span>담당부서 : 상호금융팀</span>
                        <span>조회수 : 1052</span>
                    </div>
                    <div class="file"><div class="file-list"><a href="/comm/getFile?srvcId=BBSTY1&amp;upperNo=88433&amp;fileTy=ATTACH&amp;fileNo=1" title="첨부.hwpx"><span class="name">첨부.hwpx</span></a></div></div>
                </div>
                <div class="day">2026-12-21</div>
            </div>
    </li>
    <li>
            <div class="inner">
                <div class="cont">
                    <div class="subject">
                        <a href="/no010101/88429?srchCtgry=" title="이억원 금융위원장, 포용금융을 확산하는 &lsquo;사람 살리는 금융&rsquo; 릴레이 캠페인 동참">제목</a>
                    </div>
                </div>
                <div class="day">2026-12-20</div>
            </div>
    </li>
    </ul>
</div>`;

const DETAIL = `
<div class="board-view-wrap"><div class="header"><div class="subject">제목</div></div>
<div class="body"> <div class="cont"> <p style="margin-left: 27.4pt;"><span><br></span></p>
<table><tbody><tr><td><p><span>1. 협의회 개요</span><span class="hnc_page_break">&nbsp;</span></p></td></tr></tbody></table>
<p><span>&nbsp; </span><span style="font-weight: bold;">&rsquo;26.12.21.</span><span>(월)</span><span style="font-weight: bold;"> 금융위원회</span><span>는 신협&middot;농협&middot;수협 등과 회의를 개최하였다.</span></p>
</div>
<div class="file"> <div class="title">첨부파일 (2)</div></div>
</div>`;

describe('parsePressList', () => {
  it('목록에서 번호·제목·담당부서·날짜를 읽는다', () => {
    expect(parsePressList(LIST)).toEqual([
      {
        id: '88433',
        title:
          '상호금융권의 구조적 문제 해결과 미래 대응을 위해 관계기관과 민간 전문가가 힘을 모으겠습니다.',
        department: '상호금융팀',
        date: '2026-12-21',
      },
      {
        id: '88429',
        title:
          '이억원 금융위원장, 포용금융을 확산하는 ‘사람 살리는 금융’ 릴레이 캠페인 동참',
        department: null,
        date: '2026-12-20',
      },
    ]);
  });

  it('제목의 겹친 공백을 한 칸으로 줄인다', () => {
    const html =
      '<li><a href="/no010101/1" title="혁신금융서비스 지정  정기신청   개시">x</a><div class="day">2026-12-21</div></li>';
    expect(parsePressList(html)[0].title).toBe(
      '혁신금융서비스 지정 정기신청 개시',
    );
  });

  it('구조가 다르면 빈 배열', () => {
    expect(parsePressList('<html><body>점검 중</body></html>')).toEqual([]);
  });
});

describe('parsePressBody', () => {
  it('본문만 글자로 바꾸고 첨부파일 칸은 뺀다', () => {
    expect(parsePressBody(DETAIL)).toBe(
      '1. 협의회 개요 ’26.12.21.(월) 금융위원회는 신협·농협·수협 등과 회의를 개최하였다.',
    );
  });

  it('길이를 넘으면 잘라서 끝에 …를 붙인다', () => {
    const short = parsePressBody(DETAIL, 10)!;
    expect(short).toHaveLength(10);
    expect(short.endsWith('…')).toBe(true);
  });

  it('본문이 없으면 null', () => {
    expect(parsePressBody('<div>없음</div>')).toBeNull();
  });
});

describe('helpers', () => {
  it('원문 주소와 한국 날짜', () => {
    expect(pressUrl('88433')).toBe('https://www.fsc.go.kr/no010101/88433');
    expect(pressDate('2026-12-21').toISOString()).toBe(
      '2026-12-20T15:00:00.000Z',
    );
  });

  it('HTML 엔티티', () => {
    expect(decodeEntities('&quot;A&quot; &amp; B &#39;C&#39; &#x2192;')).toBe(
      `"A" & B 'C' →`,
    );
  });
});
