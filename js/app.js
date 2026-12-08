/* ===== 0차 app.js (v8) =====
 * 장소 데이터는 data/*.json 에서 불러옵니다.
 *   - 서점/도서관/공원: 서울 열린데이터 기반 실제 데이터
 *   - 카페/쇼핑: data/sample_cafe_shop.json (샘플 · 좌표 근사값, 실제 데이터/API로 교체 필요)
 * API 데이터 추가: addApiPlaces([{n, c, lat, lng, e?, s?, addr?, tel?, url?}])
 *
 * v2 변경 요약
 *  - 지역 선택(5곳) · 장소/지역 검색 · 카테고리 복수 선택 · 정렬(가까운 순/체류 짧은 순) · 목록/카드 보기
 *  - localStorage 저장(새로고침해도 웨이팅·코스·관심 공간 유지)
 *  - 시간이 줄어 장소가 빠질 때 토스트로 안내(기존엔 말없이 삭제)
 *  - 진행 중: 대기시간 ±10분 조정, 상태 배너(10분 전 경고 등), 길찾기 링크
 *  - 장소 상세: 주소/전화/홈페이지/길찾기, 도서관은 실제 휴관일·운영시간 표시
 *  - 지도 화면: 지도+시간 막대 고정, 아래 시트만 스크롤
 *
 * v3 변경 요약
 *  - 웨이팅 등록: 식당 입력·지역 선택 삭제 → 지도(Leaflet)에서 현재 위치 지정(클릭/핀 드래그/내 위치 버튼)
 *  - 웨이팅 등록: 남은 시간 + 내 앞 팀 수를 동시에 입력 (팀 수 변경 시 남은 시간 자동 계산, 시간은 직접 수정 가능)
 *  - STEP 2/3: 담은 장소의 체류 시간을 숫자로 자유 입력, '체류 짧은 순' 정렬 삭제
 *
 * v4 변경 요약
 *  - STEP 1: 팀 수/남은 시간 자동 환산 제거 → 각각 따로 저장. 앞 팀 수를 먼저 입력(①)해야 남은 시간(②) 탭이 열림
 *  - 이동 수단: STEP 1에서 제거 → STEP 3(코스 확인)에서 선택. 도보·대중교통·자동차·자전거, 수단별 총 소요시간/코스 안내
 *  - STEP 2: 체류 시간 자유 입력 범위 5~240분
 *
 * v5 변경 요약
 *  - STEP 1 분리: 1-1 내 현재 위치(지도) → 1-2 대기시간 입력. 복귀 목표 시각이 입력에 맞춰 바로 아래에 표시
 *  - 코스 시간 막대: 선택 순서대로 색 구분(1 빨강, 2 초록 …). 같은 색 번호를 핀 · 담은 장소 체류 시간 줄 왼쪽에 표시
 *
 * v6 변경 요약
 *  - 홈: 히어로 영역을 화면 중앙까지 확장 · 등록 버튼 재디자인 · '최근 웨이팅' 삭제 · 추천 코스를 정사각형 2열로
 *  - 웨이팅 장소(1-1): 지도 높이 2배 · 빨간 핀 · 안내 문구 삭제
 *  - 대기시간(1-2): 앞 팀 수 삭제 · 시간 입력 영역 확대
 *  - STEP 2/3: 검색창을 지도 위로 · 지도 확대 · 카테고리/담기만 남기고 나머지 삭제
 *
 * v7 변경 요약
 *  - 1-2 대기시간: 시간 칩 크기 축소
 *  - STEP 2: 카테고리 칩 축소 · 카페 카테고리 항상 표시(API 연결 전엔 빈 목록) · 장소를 누르면 주소/전화/운영·휴무 상세가 펼쳐짐
 *  - 담기 시 모든 장소 체류 시간을 10분(DSTAY)으로 가정해 시간 부족을 계산 (STEP 2 화면에는 표시 안 함)
 *  - 검색: 장소 이름만 · 필터(장소 묶음/영업중/정렬) · 대기 60분 이하는 체류 0분 가정 · 진행 중 홈 원형 표시 · 마이페이지 코스 번호
 *  - API 장소 선택 필드: pop(인기 점수, 클수록 인기) · openNow(true/false) · hours({open,close} 또는 {weekday,saturday,holiday})
 *  - STEP 3: 여유 시간 막대 → 원형 타이머 모양 · 이동 수단 한 줄 · 장소 순서는 ⋮⋮ 핸들 드래그(방향키도 가능) · 체류 시간 조절 한 줄 카드
 *
 * v8 변경 요약
 *  - 이동 수단 기능 삭제: 도보 이동시간만 참고용으로 남김 (장소 목록·상세·코스 타임라인)
 *  - 지도: 반경 점선 원 삭제 · 지도에 보이는 범위(확대/축소/이동)의 장소는 모두 핀으로 표시
 *    웨이팅 시간에 비례한 반경(km) 안의 핀은 크고 진하게, 밖의 핀은 작고 흐리게 강조 · 모든 핀을 웨이팅 장소 선택 핀 모양으로 통일
 *  - 로고: 숫자 0을 핀 모양으로 만든 0차 로고 · 헤더 로고를 누르면 홈으로 이동
 *  - 코스 수정 흐름: 코스 확인 ↔ 지도 / 진행 중 코스 수정 / 마이페이지 코스 수정 (돌아갈 곳이 항상 보임)
 *  - 관심 공간 하트(♡/♥) 버튼 복구 (장소 목록 · 상세)
 *  - 각 페이지 상단 STEP 표기 대신 안내·참고·주의 한두 문장
 *
 * v9 변경 요약
 *  - 로고: 숫자 0을 '코스가 채워지는 원형 타이머' 링으로 교체 (선택 순서 색 호 + 남은 여유 구간)
 *  - 길찾기: 누르면 앱 선택 시트가 열림. 구글지도(웹·앱 어디서나, 전체 경로 자동 입력) / 네이버지도 앱(휴대폰)
 *  - 마이페이지: 코스를 원형 타이머 카드 2열 격자로 표시 (자세한 정보는 눌러서 확인)
 *
 * v10 변경 요약
 *  - 헤더: 우측을 관심 공간 하트(♥) 바로가기로 표시 (숫자 없음)
 *  - 진행 화면: 대기시간 ±10분 조절을 작게·가운데 정렬 / 코스 타임라인은 '도보 · 체류'를 한 줄로, 장소 간격 확대
 *  - 코스 종료 화면: '오늘의 코스' 가운데 정렬
 *  - 마이페이지 코스 카드: [원형 타이머 | 코스 제목·날짜·대기 | 장소 목록]을 한 행에 배치
 *  - 관심 공간: 간략 주소 표시 · 지도 아래와 같은 형태의 필터(장소/영업중/정렬)
 *  - 코스 상세: 하단 버튼을 '다시 시작 + 장소 바꾸기' 한 줄로 정리(하단 메뉴 중앙 버튼과 겹침 해소), 삭제는 본문 맨 아래로
 *
 * v11 변경 요약
 *  - 헤더: 알림(🔔) 아이콘 추가 · 코스별로 '장소 출발 5분 전'(DEP_PRE), '웨이팅 차례 10분 전'(WAIT_PRE) 알림
 *  - 웨이팅 장소: 검색창 추가(카카오 장소 검색) · 입력하면 관련 장소 목록 · 엔터를 누르면 지도에 마커로 표시 → 마커를 눌러 선택
 *  - 웨이팅 장소 선택 + 대기시간 입력을 한 페이지로 통합(기존 '대기시간 입력' 페이지 삭제) · 장소를 고르면 아래에 대기시간 입력이 나타남
 *
 * v12 변경 요약
 *  - 코스 검색(지도) 화면: 정렬 '거리 가까운 순'을 기본·맨 위로 · 담기 버튼을 카트 아이콘으로 · 장소 이름 검색창을 목록 위 필터 자리로 이동
 *  - 장소 종류 필터를 지도 안(위쪽 칩)으로 이동: 서점 버튼을 누르면 서점만 표시 (다시 누르면 전체)
 *  - '장소를 1곳 이상 담아주세요' 버튼 삭제: 카트 아이콘으로 담으면 그때 '코스 확인' 버튼이 나타남
 *  - 모든 화면: 뒤로가기는 < 아이콘 하나로 통일(옆 글자 삭제) · 안내/참고/주의 문구는 우측 정렬 ? 툴팁(눌러서 열기)
 *
 * v13 변경 요약
 *  - 웨이팅 장소: 지도 삭제 · 검색(입력 시 관련 장소 / 엔터 시 검색 결과) 목록에서 눌러 바로 선택
 *  - 코스 확인: 담은 장소가 1곳이면 ✕ 숨김 · '다른 장소 더 담기' 버튼 대신 '오늘의 0차 코스' 옆 ＋ 아이콘 · 하단 [코스 시작하기(메인) | 저장(작게)] 좌우 배치
 *  - 코스 시작하기 / 저장 모두 마이페이지에 저장 · 진행 화면에 웨이팅 남은 시간 실시간(초 단위) 카운트
 *  - 코스 담기(지도): 장소 이름 검색창을 영업중 · 정렬과 같은 행·같은 높이로
 *  - 헤더: 하트(관심 공간) 제거 · 알림은 '현재 진행 중인 코스'의 출발/웨이팅 알림이 시간에 맞춰 차례로 도착
 *
 * v14 변경 요약
 *  - 마이페이지: 처음 상태의 샘플 코스 2개 · 관심 공간 삭제(새로고침하면 비어 있음)
 *  - 코스 이름: '코스 N' 대신 사용자가 정한 웨이팅 음식점 이름 · 내 코스에 검색(음식점·장소) · 기간(오늘/7일/30일) · 정렬(최신/오래된/대기 긴 순) 필터
 *  - 관심 공간: '♥ 해제' 대신 쓰레기통 아이콘으로 삭제
 *  - 모든 화면: ? 툴팁을 페이지 제목과 같은 행에 배치 · 상단 여백 축소
 *  - 진행 화면: 웨이팅 남은 시간 타이머 · '코스 종료' 버튼 삭제 → 대기시간이 끝나면 자동 종료 후 만족도 조사(좋아요/별로에요)
 *  - 미니 플레이어: 남은 시간(굵고 크게) + 옆에 'N시까지 복귀' + 아래에 이동해야 할 장소
 *
 * v16 변경 요약
 *  - 로그인 화면 추가: 마이페이지 · 홈 '웨이팅 시간 등록하기' · 하단 등록 버튼(그 밖에 로그인이 필요한 화면 포함)은 로그인 전이면 로그인 화면으로
 *  - 로그인 후 원래 가려던 화면으로 이동 · '로그인 상태 유지'를 켜면 새로고침해도 유지(localStorage '0cha:auth') · 마이페이지 맨 아래 로그아웃
 *  - 지금은 서버 없이 화면 흐름만 동작 (아이디·비밀번호가 비어 있지 않으면 로그인, 간편 로그인도 데모 로그인)
 *
 * v17 변경 요약
 *  - 박물관·미술관·쇼핑은 data/seoul_museum.json · seoul_gallery.json · seoul_shopping.json 에서 읽음 (장소 상세에 '분류' 표시)
 *  - 비짓서울 API는 카페 · 체험관광(공예체험 Cq3m6s6 · 전통체험 Cd0m9o0)만 호출 · 마트/창고형 제외
 *  - 전시회 버튼·데이터 삭제 (비짓서울 전시회 데이터가 대부분 2022~2023년에 끝난 전시라 제외)
 *  - 홈 리디자인(v17): 스톱워치 히어로 · 안내 문구 3장 · 인기 있는 공간 · 추천 코스 카드 · 떠 있는 하단 메뉴 (사진 자리는 네모 박스)
 *  - 계정별 저장 정리: 관심 공간·내 코스를 계정 키로 저장 · 로그아웃하면 화면에서만 지우고 다시 로그인하면 복원
 *    장소키에 좌표 포함(같은 이름 지점 구분) · 장소가 늦게 올라와도 저장된 코스가 잘리지 않음
 *
 * v18 변경 요약 (디자인 시안 반영 · 세룰리안 블루 테마)
 *  - 전체 화면 컬러 통일: 로얄 블루 #4169E1 · 라이트 블루 #E8EDFF · 네이비 #1F2D5B · 그레이 블루 #6B7A99 · 화이트 #F8FAFF
 *  - 헤더: 로고 + 흰 원형 알림 버튼 / 하단 메뉴: 떠 있는 둥근 바 + 큰 원(마이페이지에서는 마이페이지가 큰 원)
 *  - 로그인·회원가입: 상단 [로그인 | 회원가입] 탭 · 로그인 상태 유지 + 비밀번호 찾기 한 줄 · 하단 '아직 회원이 아니신가요?'
 *  - 웨이팅 장소: 검색 결과를 흰 카드 목록(이름 / 분류 | 주소 / >)으로 · 입력 지우기(✕)
 *  - 웨이팅 정보: 선택한 장소 카드 · 대기시간 카드(10분·30분·1시간·2시간·3시간) · '오후 3시 30분에 대기 완료 예정' 안내 · 등록하기
 *  - 지도: 카테고리 칩을 지도 위 줄로 · 확대/축소·웨이팅 장소·코스 길찾기 버튼 · 웨이팅 장소는 파란 점
 *    장소 목록: 카테고리 아이콘 원 · '도보 N분 • 거리' · 하트 · 담기 알약 버튼 / 영업중·정렬은 드롭다운
 *  - 코스 확인: 원형 여유 카드 · 한 줄 장소 카드(⋮⋮ · 번호 · 아이콘 · −/+) · 타임라인 장소 카드 · 복귀 여유 깃발 박스
 *  - 진행: '식당 > 동네' 경로 · '지금' 카드(사진 자리 + 길찾기) · 복귀 여유 초록 알약 · 현재 장소 강조 타임라인
 *  - 마이페이지: 프로필 카드(아이디 · 일반 회원 · 로그아웃) · 코스 카드(총 N분 링 · 장소 번호 목록 · >) · 관심 공간 카드(휴지통)
 */
const AREAS=[
 {n:'성수동',lat:37.5446,lng:127.0557},
 {n:'건대입구',lat:37.5404,lng:127.0692},
 {n:'서울숲',lat:37.5444,lng:127.0374},
 {n:'홍대입구',lat:37.5572,lng:126.9245},
 {n:'강남역',lat:37.4979,lng:127.0276}];
const CAT_ORDER=['서점','도서관','공원','카페','쇼핑','체험관광','미술관','박물관'];
const CE={서점:'📚',도서관:'🏛️',공원:'🌳',카페:'☕',쇼핑:'🛍️',체험관광:'🎨',미술관:'🖌️',박물관:'🏺'};
const BUF=10;             // 복귀 여유 시간(분)
const DSTAY=10;           // 담을 때 가정하는 기본 체류 시간(분) — 시간 부족 계산에만 쓰고 STEP 2에는 표시하지 않음
const COL=['#4169E1','#2E9E5B','#E07B2E','#8B5CF6','#0E8FA3','#D9467F','#5B6B8C','#A15C1F'];   // v18: 선택 순서별 색 (1 로얄 블루 · 2 초록 · 3 주황 …, 흰 글자 대비 확보)
const colr=j=>COL[j%COL.length];
const CC={서점:'#4f6bed',도서관:'#8b5cf6',공원:'#16a56b',카페:'#8B5A2B',쇼핑:'#e5528a',체험관광:'#E8831F',미술관:'#3F4652',박물관:'#0f766e'};   // v18.3: 카페 갈색 · 미술관 회흑색 (체험관광 주황·도서관 보라와 구분)   // 카테고리 색
const ICP={
 서점:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6"/>',
 도서관:'<path d="M3.5 9.5 12 4l8.5 5.5z"/><path d="M6 12v6M10 12v6M14 12v6M18 12v6M4 20.5h16"/>',
 공원:'<path d="M12 21v-6.5"/><path d="M12 14.5c-3.4 0-6-2.4-6-5.4 0-1.8 1-3.2 2.4-3.9C9 3.7 10.3 3 12 3s3 .7 3.6 2.2C17 5.9 18 7.3 18 9.1c0 3-2.6 5.4-6 5.4z"/>',
 카페:'<path d="M5 9h11v4.5A5.5 5.5 0 0 1 10.5 19 5.5 5.5 0 0 1 5 13.5z"/><path d="M16 10.5h1.5a2.3 2.3 0 0 1 0 4.6H16M8 3.5v2M12 3.5v2"/>',
 쇼핑:'<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
 체험관광:'<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
 미술관:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.3-1.1-1.5-1.1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r=".9"/><circle cx="10.5" cy="7.2" r=".9"/><circle cx="15" cy="7.8" r=".9"/>',
 박물관:'<path d="M9 3.5h6M10 3.5v2.3C7.3 7.2 5.6 9.7 5.6 13c0 4 2.8 7 6.4 7.5 3.6-.5 6.4-3.5 6.4-7.5 0-3.3-1.7-5.8-4.4-7.2V3.5"/><path d="M6.3 11.5h11.4M6.6 15.5h10.8"/>',   // v23: 도자기(항아리) — 도서관 기둥 아이콘과 구분
 기타:'<circle cx="12" cy="12" r="5"/>'};
const ico=c=>`<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true">${ICP[c]||ICP.기타}</svg>`;
const cb=c=>`<span class="cb" style="--c:${CC[c]||'#667085'}">${ico(c)}</span>`;   // 테두리 있는 장소 배지
const TGT='<svg class="ic2 tg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="8" fill="none"/></svg>';   // 웨이팅 장소(과녁)
const P=[];               // 장소 목록 (인덱스 = 장소 ID, 추가만 하고 순서는 바꾸지 않음)
let loadError=false;

const num=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:null};
const vsRows=d=>Array.isArray(d)?d:(d&&(d.DATA||d.data))||[];   // 비짓서울 JSON: {meta, DATA:[...]} (배열만 있는 파일도 허용)
const SOURCES=[
 {url:'data/seoul_bookstore_100.json',pick:d=>d.DATA,
  map:x=>({n:x.store_name,c:'서점',e:CE.서점,s:30,lat:num(x.xcnts),lng:num(x.ydnts),addr:x.adres?'서울 '+x.adres:'',tel:x.tel_no,url:x.hmpg_url||x.sns,
   hrsTxt:x.hours,closedTxt:x.closed,note:x.hours_note,wk:parseWeek(x.hours),cd:parseClosed(x.closed)})},
 {url:'data/seoul_library_100.json',pick:d=>d.libraries,
  map:x=>({n:x.name,c:'도서관',e:CE.도서관,s:40,lat:x.coordinates&&x.coordinates.latitude,lng:x.coordinates&&x.coordinates.longitude,addr:x.address,tel:x.phone,url:x.website,closed:x.closedDays,hours:x.hours})},
 {url:'data/seoul_park_130.json',pick:d=>d.DATA,
  map:x=>({n:x.park_nm,c:'공원',e:CE.공원,s:40,lat:num(x.ycrd),lng:num(x.xcrd),addr:x.park_addr,tel:x.telno,url:x.url})},
 // 박물관·미술관·쇼핑: 비짓서울 데이터를 미리 받아 둔 JSON (tools/visitseoul_json.html 로 생성 · {meta, DATA:[...]} 형식)
 {url:'data/seoul_museum.json',pick:vsRows,map:x=>({...x,c:'박물관',e:CE.박물관,lat:num(x.lat),lng:num(x.lng)})},
 {url:'data/seoul_gallery.json',pick:vsRows,map:x=>({...x,c:'미술관',e:CE.미술관,lat:num(x.lat),lng:num(x.lng)})},
 {url:'data/seoul_shopping.json',pick:vsRows,map:x=>({...x,c:'쇼핑',e:CE.쇼핑,lat:num(x.lat),lng:num(x.lng)})}];

function addPlaces(list,fromJson){
 list.forEach(p=>{
  p.n=String(p.n||'').trim();
  if(!p.n||p.lat==null||p.lng==null||p.lat<33||p.lat>39||p.lng<124||p.lng>132)return;   // 좌표 없거나 범위 밖이면 제외
  P.push({e:'📍',...p,s:DSTAY,j:!!fromJson});   // 출처별 s 값과 상관없이 기본 체류는 DSTAY
  indexPlace(P.length-1);
 });
 resolveFavs();   // 저장해 둔 관심 공간 중 방금 올라온 장소가 있으면 복원
 if(rehydrateCourses())courseDirty=true;   // 저장해 둔 코스 중 장소가 덜 채워졌던 것을 다시 채움
}
function addApiPlaces(list){addPlaces(list,false);draw()}

// 기준 위치(R={lat,lng}) 대비 도보 시간(w, 분)·방향(a, 도). 위치별로 계산 후 캐시
const GC=new Map();
const aref=n=>AREAS.find(a=>a.n==n)||AREAS[0];
const locOf=c=>c.loc||aref(c.area);          // 코스의 기준 위치 (예전 저장 데이터는 지역 이름으로 복원)
const dkm=(a,b)=>{const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const areaLabel=l=>{let b=null,m=1.5;AREAS.forEach(a=>{const d=dkm(a,l);if(d<m){m=d;b=a.n}});return b||'선택한 위치'};   // 가까운 동네 이름(1.5km 이내) 없으면 '선택한 위치'
function geo(k,R){
 const key=R.lat.toFixed(5)+','+R.lng.toFixed(5)+'|'+k;let g=GC.get(key);
 if(!g){
  const p=P[k],r=Math.PI/180,cos=Math.cos(R.lat*r),dx=(p.lng-R.lng)*cos,dy=p.lat-R.lat;
  const a=Math.sin((p.lat-R.lat)*r/2)**2+cos*Math.cos(p.lat*r)*Math.sin((p.lng-R.lng)*r/2)**2;
  const km=12742*Math.asin(Math.sqrt(a));
  g={w:Math.max(1,Math.round(km*1.3/4.5*60)),a:Math.atan2(-dy,dx)/r};   // 직선거리×1.3 ÷ 도보 4.5km/h (v18.3: 사람 평균 걷는 속도)
  GC.set(key,g);
 }
 return g;
}

/* ---------- 상태 + 저장 ---------- */
const KEY='0cha:v2';
const SAVED=(()=>{try{const v=JSON.parse(localStorage.getItem(KEY));   // 새로고침(F5)하면 저장값을 지우고 처음 상태(홈)로 시작 — 단, 진행 중인 코스가 있으면 유지
 if(v&&v.active&&Number.isFinite(v.start)&&Array.isArray(v.sel)&&v.sel.length){const w=v.wr,end=w&&Number.isFinite(w.at)&&Number.isFinite(w.w)?w.at+w.w*60000:v.start+(v.wait||0)*60000;if(Date.now()<end)return v}
 localStorage.removeItem(KEY)}catch(e){}return null})();
const S={mpick:[],msel:null,mdd:null,ffoc:null,cfOpen:false,cfd:null,wr:null,wsrch:false,rtab:'hot',rsort:'def',rfc:[],rfn:[],rfOpen:false,rfTab:'c',rfd:null,rcur:null,rpend:false,theme:'heal',hth:'heal',ncat:'all',sheetX:'c',i:'home',from:'map',wait:120,cats:[],sel:[],stay:{},focus:null,view:'list',q:'',start:null,rest:'웨이팅 중인 식당',area:'성수동',loc:{lat:AREAS[0].lat,lng:AREAS[0].lng},fin:null,editId:null,active:false,curId:null,seg:'c',cid:null,sort:'near',onow:false,catOpen:false,favs:[],courses:[],toast:'',top:0,rsheet:false,fcats:[],fcatOpen:false,fonow:false,fsort:'def',wadj:false,mback:null,picked:false,wq:'',sugg:[],sgst:'',res:[],rstat:'',cand:null,swait:false,nopen:false,unread:0,nfired:{},nlog:[],hs:0,cq:'',cdate:'all',csort:'new',sat:'',user:null,after:null,lid:'',lpw:'',lkeep:true,lerr:'',lbusy:false,jid:'',jpw:'',jpw2:'',jerr:''};
// 로그인: '로그인 상태 유지'를 켜면 새로고침해도 유지 (코스 저장값과 별도 키)
const AUTH='0cha:auth';
// 회원정보 저장소: 구글 시트(member) ← Apps Script 웹앱 (컬럼: userId | password(해시) | createdate)
const MEMBER_API='https://script.google.com/macros/s/AKfycbyoKyI4dQK8vx73z06E0QxpaneA3qi429dzX4G8hO2js_bsdhsLsKmwJibgiC1B9ish/exec';
async function memberApi(payload){
 const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
 try{
  const r=await fetch(MEMBER_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:ctl.signal});   // text/plain → CORS preflight 없이 호출
  return await r.json();
 }catch(e){return{ok:false,message:'서버에 연결하지 못했어요. 잠시 후 다시 시도해주세요'}}
 finally{clearTimeout(tm)}
}
S.user=(()=>{try{const v=JSON.parse(localStorage.getItem(AUTH));return v&&typeof v.id=='string'&&v.id?{id:v.id.slice(0,40),via:v.via||'id'}:null}catch(e){return null}})();
const ONB='0cha:onb';   // 온보딩을 본 적 있으면 '1'. 주소 끝에 ?onb 를 붙이면 다시 볼 수 있음
S.ob=0;S.obanim=0;try{if(!localStorage.getItem(ONB)||/[?&]onb\b/.test(location.search))S.i='onb'}catch(e){}
/* ---------- 계정별 저장: 관심 공간 · 내 코스 (localStorage) ----------
 *   관심 공간 키: 0cha:favs:<로그인방식>:<아이디>    값: ["장소키", ...]
 *   내 코스  키: 0cha:courses:<로그인방식>:<아이디> 값: [{id, sel:["장소키"...], stay:{"장소키":분}, wait, rest, area, loc, date, review}, ...]
 *   장소키 = "카테고리|장소명|위도|경도" (같은 이름의 체인 지점도 구분). 예전에 저장한 "카테고리|장소명" 도 그대로 읽음
 *   장소 ID(P의 순번)는 데이터가 올라오는 순서에 따라 바뀌어서 장소키로 저장하고, 불러올 때 현재 ID로 되돌린다
 *   로그아웃: 화면(메모리)에서만 지우고 저장소는 그대로 → 같은 계정으로 다시 로그인하면 그대로 다시 나옴
 *   장소가 아직 안 올라온 코스는 원본(_raw)을 그대로 보관 → 늦게 올라와도, 끝내 못 찾아도 저장된 내용이 지워지지 않음 */
const FAVP='0cha:favs:',COURSEP='0cha:courses:';
const acctKey=pre=>S.user?pre+(S.user.via||'id')+':'+encodeURIComponent(S.user.id):pre+'guest';   // v21: 로그인 전에 만든 코스도 'guest' 키에 저장 → 로그인하면 그 계정으로 옮김
const pkey=p=>p.c+'|'+p.n+'|'+(+p.lat).toFixed(5)+'|'+(+p.lng).toFixed(5);
const PIDX=new Map();   // 장소키 · 예전 키(카테고리|장소명) → 장소 ID
function indexPlace(k){const p=P[k],a=pkey(p),b=p.c+'|'+p.n;if(!PIDX.has(a))PIDX.set(a,k);if(!PIDX.has(b))PIDX.set(b,k)}
const findKey=s=>PIDX.has(s)?PIDX.get(s):-1;
const readJSON=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let jsonDone=false,apiDone=false,placesFinal=false;   // 장소 받기(JSON 파일 + 비짓서울 API)가 모두 끝났는지
let courseDirty=false;   // 늦게 올라온 장소로 코스가 채워졌는지 (마이페이지 다시 그리기용)

// 관심 공간
let favMiss=[];   // 저장돼 있지만 아직 장소 목록에 안 올라온 장소키
function resolveFavs(){if(!favMiss.length)return;favMiss=favMiss.filter(s=>{const k=findKey(s);if(k<0)return true;if(!S.favs.includes(k))S.favs.push(k);return false})}
function loadFavs(){S.favs=[];favMiss=[];const k=acctKey(FAVP);if(!k)return;const v=readJSON(k);if(Array.isArray(v))favMiss=v.filter(x=>typeof x=='string').slice(0,500);resolveFavs()}
function saveFavs(){const k=acctKey(FAVP);if(!k)return;try{localStorage.setItem(k,JSON.stringify([...S.favs.filter(i=>P[i]).map(i=>pkey(P[i])),...favMiss]))}catch(e){}}

// 내 코스
let cLast='';   // 마지막으로 저장한 내용 (바뀐 때만 다시 씀)
function hydrate(r){   // 저장 형태 → 화면용 (장소키 → 장소 ID)
 const names=(Array.isArray(r.sel)?r.sel:[]).filter(x=>typeof x=='string'),sel=names.map(findKey).filter(k=>k>=0),stay={};
 Object.entries(r.stay&&typeof r.stay=='object'?r.stay:{}).forEach(([n,v])=>{const k=findKey(n);if(k>=0&&Number.isFinite(v))stay[k]=v});
 const {_raw,_miss,...c}={...r,sel,stay},miss=names.length-sel.length;
 return miss?{...c,_raw:r,_miss:miss}:c}
function toRaw(c){   // 화면용 → 저장 형태. 장소가 덜 올라온 코스는 원본을 그대로 저장
 if(c._raw)return c._raw;
 const {_raw,_miss,...o}=c;
 return {...o,sel:c.sel.filter(k=>P[k]).map(k=>pkey(P[k])),stay:Object.fromEntries(Object.entries(c.stay||{}).filter(([k])=>P[k]).map(([k,v])=>[pkey(P[k]),v]))}}
function loadCourses(){S.courses=[];cLast='';const k=acctKey(COURSEP);if(!k)return;const v=readJSON(k);if(!Array.isArray(v))return;
 S.courses=v.filter(r=>r&&typeof r=='object'&&Number.isFinite(r.id)&&Array.isArray(r.sel)&&r.sel.length).slice(0,200).map(hydrate);
 cLast=JSON.stringify(S.courses.map(toRaw))}
function rehydrateCourses(){let ch=false;S.courses=S.courses.map(c=>{if(!c._miss)return c;const n=hydrate(c._raw);if((n._miss||0)!==c._miss)ch=true;return n});return ch}
function saveCourses(){const k=acctKey(COURSEP);if(!k)return;try{const s=JSON.stringify(S.courses.map(toRaw));if(s!==cLast){localStorage.setItem(k,s);cLast=s}}catch(e){}}

// 로그인 · 로그아웃 · 장소 받기 완료
function loadAccount(){loadFavs();loadCourses()}
// v21: 로그인 전(guest)에 저장한 코스·관심 공간을 방금 로그인한 계정으로 합치고 guest 저장소는 비움
function mergeGuest(){const gc=readJSON(COURSEP+'guest'),gf=readJSON(FAVP+'guest');
 if(Array.isArray(gc)&&gc.length){const have=new Set(S.courses.map(c=>c.id));gc.filter(r=>r&&Number.isFinite(r.id)&&Array.isArray(r.sel)&&r.sel.length&&!have.has(r.id)).forEach(r=>S.courses.push(hydrate(r)));saveCourses()}
 if(Array.isArray(gf)&&gf.length){gf.filter(x=>typeof x=='string').forEach(x=>{const k=findKey(x);if(k>=0){if(!S.favs.includes(k))S.favs.push(k)}else if(!favMiss.includes(x))favMiss.push(x)});saveFavs()}
 try{localStorage.removeItem(COURSEP+'guest');localStorage.removeItem(FAVP+'guest')}catch(e){}}
function clearAccount(){S.favs=[];favMiss=[];S.courses=[];cLast=''}
function checkFinal(){if(jsonDone&&apiDone&&!placesFinal){placesFinal=true;if(['my','mc'].includes(S.i))draw()}}
function placesDone(){apiDone=true;checkFinal()}   // 비짓서울 API 코드가 받기를 마치면 호출 (성공·실패 상관없이)
loadAccount();   // 새로고침 후에도 '로그인 상태 유지'면 그 계정의 관심 공간·코스를 읽어옴
(function(){const v=SAVED;if(!v||typeof v!='object')return;
 if(Number.isFinite(v.wait))S.wait=Math.min(300,Math.max(10,v.wait));
 if(Array.isArray(v.cats))S.cats=v.cats.filter(c=>CAT_ORDER.includes(c));
 if(typeof v.rest=='string')S.rest=v.rest.slice(0,40);
 {const l=v.loc,ok=l&&Number.isFinite(l.lat)&&Number.isFinite(l.lng)&&l.lat>33&&l.lat<39&&l.lng>124&&l.lng<132;
  if(ok)S.loc={lat:l.lat,lng:l.lng};else if(AREAS.some(a=>a.n==v.area)){const a=aref(v.area);S.loc={lat:a.lat,lng:a.lng}}
  S.area=areaLabel(S.loc)}
 if(['list','card'].includes(v.view))S.view=v.view;
 if(['def','near'].includes(v.sort))S.sort=v.sort;
 if(v.onow===true)S.onow=true;
 if(v.active&&Number.isFinite(v.start)){S.active=true;S.start=v.start}
 {const w=v.wr;if(w&&typeof w=='object'&&typeof w.n=='string'&&Number.isFinite(w.at)&&Number.isFinite(w.w))S.wr={n:w.n.slice(0,40),at:w.at,w:Math.min(300,Math.max(10,w.w))}}   // 웨이팅 등록 정보 (홈 히어로)
 if(Number.isFinite(v.editId))S.editId=v.editId;
 if(Number.isFinite(v.curId))S.curId=v.curId;
 if(S.active){if(v.nfired&&typeof v.nfired=='object')S.nfired=v.nfired;if(Array.isArray(v.nlog))S.nlog=v.nlog.filter(a=>a&&Number.isFinite(a.at));if(Number.isFinite(v.unread))S.unread=v.unread}   // 새로고침해도 이미 받은 알림은 다시 울리지 않게
})();
const WRK='0cha:wr';   // 웨이팅 등록 정보 {n,at,w,lat,lng,u} — 새로고침해도 유지 (대기 완료 예정 시각이 지나면 무시)
function loadWr(boot){try{const v=JSON.parse(localStorage.getItem(WRK));   // boot: 새로고침 직후 / 아니면 다시 로그인했을 때
 if(!v||typeof v.n!='string'||!Number.isFinite(v.at)||!Number.isFinite(v.w)||!Number.isFinite(v.lat)||!Number.isFinite(v.lng))return;
 if(Date.now()>=v.at+v.w*60000){localStorage.removeItem(WRK);return}
 if(!S.user||v.u!==S.user.id){if(boot&&!S.user)return;if(boot)localStorage.removeItem(WRK);return}   // 로그아웃 상태면 지우지 않고 남겨 둠 (같은 계정으로 다시 로그인하면 복원)
 S.wr={n:v.n.slice(0,40),at:v.at,w:Math.min(300,Math.max(10,v.w)),lat:v.lat,lng:v.lng};S.rest=S.wr.n;S.wait=S.wr.w;S.picked=true;
 S.loc={lat:v.lat,lng:v.lng};S.area=areaLabel(S.loc);if(boot&&S.i!=='onb')S.i='home'}catch(e){}}
loadWr(true);
if(S.active&&SAVED){const v=SAVED;if(typeof v.rest=='string')S.rest=v.rest.slice(0,40);if(Number.isFinite(v.wait))S.wait=Math.min(300,Math.max(10,v.wait));const l=v.loc;if(l&&Number.isFinite(l.lat)&&Number.isFinite(l.lng)){S.loc={lat:l.lat,lng:l.lng};S.area=areaLabel(S.loc)}}   // 진행 중인 코스 복원: 코스 기준 위치·식당·대기시간 유지
let wrLast=S.wr?'':'-';   // '-' = 지울 것 없음 (로그아웃 상태에서 남겨 둔 웨이팅 정보를 지우지 않음)
function saveWr(){try{if(S.wr&&S.user){const t=JSON.stringify({...S.wr,u:S.user.id});if(t!==wrLast){localStorage.setItem(WRK,t);wrLast=t}}else if(wrLast!=='-'){localStorage.removeItem(WRK);wrLast='-'}}catch(e){}}
const nm=a=>a.map(k=>P[k].n);
const nmap=m=>Object.fromEntries(Object.entries(m).filter(([k])=>P[k]).map(([k,v])=>[P[k].n,v]));
function save(){try{localStorage.setItem(KEY,JSON.stringify({wait:S.wait,cats:S.cats,rest:S.rest,area:S.area,loc:S.loc,view:S.view,sort:S.sort,onow:S.onow,active:S.active,start:S.start,wr:S.wr,editId:S.editId,curId:S.curId,sel:nm(S.sel),stay:nmap(S.stay),nfired:S.nfired,nlog:S.nlog,unread:S.unread}))}catch(e){}}
// 저장된 장소 이름 → 현재 장소 ID (데이터 로드 후 복원)
function restore(){
 const v=SAVED;if(!v||typeof v!='object')return false;if(S.sel.length)return false;   // 장소를 받는 동안 새로 담은 코스가 있으면 덮어쓰지 않음
 const ids=a=>(Array.isArray(a)?a:[]).map(n=>P.findIndex(p=>p.n==n)).filter(k=>k>=0);
 const sm=m=>Object.fromEntries(Object.entries(m||{}).map(([n,x])=>[P.findIndex(p=>p.n==n),x]).filter(([k])=>k>=0));
 S.sel=ids(v.sel);S.stay=sm(v.stay);
 return true;
}
async function loadPlaces(){
 const res=await Promise.allSettled(SOURCES.map(async s=>{const r=await fetch(s.url);if(!r.ok)throw new Error(r.status+' '+s.url);return s.pick(await r.json()).map(s.map)}));
 res.forEach(r=>{if(r.status=='fulfilled')addPlaces(r.value,true);else{loadError=true;console.error(r.reason)}});
 restore();
 jsonDone=true;checkFinal();
 draw();
}

/* ---------- 계산 ---------- */
const ttx=(k,ar)=>geo(k,ar||S.loc).w;   // 도보 이동시간(분) — 참고용
const dstay=w=>(w??S.wait)<=60?0:DSTAY;   // 대기 60분 이하(30분·1시간 등)는 체류 0분으로 가정, 그 외 10분
const sx=(k,m,w)=>m[k]??dstay(w);
const tt=k=>ttx(k),stay=k=>sx(k,S.stay),cost=k=>tt(k)*2+stay(k);          // cost = 왕복 이동 + 체류
// 코스 시간 = 실제 걷는 순서대로: 웨이팅 장소 → 1 → 2 → … → 웨이팅 장소 (각 장소 체류 포함 · 추천 코스 상세와 같은 계산)
const legs=(sel,stm,ar,w)=>{ar=ar||S.loc;let from=ar;const seg=sel.map(k=>{const a=ttx(k,from);from=P[k];return{k,w:a,s:sx(k,stm,w)}});return{seg,back:sel.length?ttx(sel[sel.length-1],ar):0}};
const legTot=r=>r.seg.reduce((a,x)=>a+x.w+x.s,0)+r.back;
const legShare=r=>r.seg.map((x,i)=>x.w+x.s+(i==r.seg.length-1?r.back:0));   // 장소별 몫 (마지막 장소에 복귀 도보 포함)
// 남은 시간 기준: 웨이팅 등록 시각 + 대기시간 = 입장 예정 시각(wEnd). 진행 중이면 코스 시작~입장 예정, 웨이팅 중이면 지금~입장 예정, 그 외엔 입력한 대기시간
const wEnd=()=>S.wr?S.wr.at+(S.hedit&&!S.active?S.wait:S.wr.w)*60000:S.active&&S.start?S.start+S.wait*60000:0;
const bud=()=>S.active&&S.start?Math.max(0,Math.round((wEnd()-S.start)/60000)):S.wr&&Date.now()<wEnd()?Math.max(0,Math.floor((wEnd()-Date.now())/60000)):S.wait;
const total=()=>legTot(legs(S.sel,S.stay,S.loc)),rem=()=>bud()-total(),fit=k=>legTot(legs([...S.sel,k],S.stay,S.loc))<=bud()-BUF;
const ctot=c=>legTot(legs(c.sel,c.stay,locOf(c),c.wait));
const cwalk=c=>{const r=legs(c.sel,c.stay,locOf(c),c.wait);return r.seg.reduce((a,x)=>a+x.w,0)+r.back};   // 코스 도보 합계(참고)
const fm=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const f2=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const ro=n=>{const c=String(n).trim().slice(-1).charCodeAt(0)-0xAC00,b=c>=0&&c<11172?c%28:-1;return n+((b==0||b==8)?'로':'으로')};   // 받침에 따라 로/으로
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const base=()=>{if(S.active&&S.start){const d=new Date(S.start);return d.getHours()*60+d.getMinutes()}return clock()};   // 진행 중이면 시작 시각 기준
const elapsed=()=>S.active&&S.start?Math.floor((Date.now()-S.start)/1000):0;
const remSec=()=>S.active&&S.start?Math.max(0,Math.floor((wEnd()-Date.now())/1000)):Math.max(0,S.wait*60);   // 입장 예정 시각까지 남은 초
const hms=s=>Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const backAt=()=>S.active&&S.start?fms(wEnd()):f2(base()+bud());   // 복귀(입장 예정) 시각

// 안전한 링크/전화 (데이터에 이상한 값이 있어도 javascript: 같은 스킴은 막는다)
const safeUrl=u=>{u=String(u||'').trim();if(/^https?:\/\//i.test(u))return u;if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))return 'https://'+u;return ''};
const safeTel=t=>String(t||'').replace(/[^\d+\-]/g,'').slice(0,20);
const kakaoLink=k=>`https://map.kakao.com/link/to/${encodeURIComponent(P[k].n)},${P[k].lat},${P[k].lng}`;

// 도서관 운영 정보: 실제 휴관일/운영시간 데이터 사용
const DAYS=['일','월','화','수','목','금','토'];
const ORD={첫째:1,둘째:2,셋째:3,넷째:4,다섯째:5};
function libClosed(p){   // 오늘이 휴관일인지 (요일 + 몇째 주)
 if(!p.closed)return false;
 const now=new Date(),d=now.getDay(),wk=Math.ceil(now.getDate()/7);
 const cl=String(p.closed||'').replace(/[가-힣]*공휴일/g,'').replace(/\(일요일 제외\)|일요일을 제외한/g,'');
 return cl.split(/[+,]/).some(seg=>{
  const ords=[...seg.matchAll(/첫째|둘째|셋째|넷째|다섯째/g)].map(m=>ORD[m[0]]);
  const w=seg.replace(/\s/g,'').replace(/첫째|둘째|셋째|넷째|다섯째/g,'').replace(/매[주월]?/g,'').replace(/^주/,'').replace(/주(?=[월화수목금토일])/g,'')[0];
  return w==DAYS[d]&&(!ords.length||ords.includes(wk))});
}
function libInfo(p){
 if(!p.hours)return '';
 const d=new Date().getDay(),h=d==0?p.hours.holiday:d==6?p.hours.saturday:p.hours.weekday;
 return (libClosed(p)?'⚠ 오늘은 휴관일일 수 있어요 · ':'')+(h?`오늘 ${h.open}–${h.close} · `:'')+'휴관 '+(p.closed||'정보 없음');
}
// 영업 여부: true 영업중 / false 영업 아님 / null 정보 없음 (공원은 상시 개방으로 간주)
const mins=t=>{const m=/(\d{1,2}):?(\d{2})/.exec(String(t||''));return m?+m[1]*60+ +m[2]:null};
// 서점 운영시간 문자열 → 요일별 시간. 예) '월~금 11:00-20:30 / 토 11:00-18:30' · '평일 10:00-17:00' · '화-금 13:00-23:00 / 주말·공휴일 11:00-23:00' · '10:00-22:00'(매일)
const WD='일월화수목금토';
function parseWeek(s){
 s=String(s||'').trim();if(!s||s=='미확인')return null;
 const w=Array(7).fill(null);let hol=null,any=false;
 s.split('/').forEach(seg=>{
  const m=/^(.*?)\s*(\d{1,2}:\d{2})\s*[-~–]\s*(\d{1,2}:\d{2})\s*$/.exec(seg.trim());if(!m)return;
  const t={open:m[2],close:m[3]},spec=m[1].trim(),days=[];
  if(!spec)days.push(0,1,2,3,4,5,6);
  else spec.split(/[·,\s]+/).forEach(tok=>{
   if(!tok)return;
   if(tok=='평일'){days.push(1,2,3,4,5);return}
   if(tok=='주말'){days.push(0,6);return}
   if(tok=='공휴일'){hol=t;return}
   const r=/^([일월화수목금토])[~\-–]([일월화수목금토])$/.exec(tok);
   if(r){let a=WD.indexOf(r[1]);const b=WD.indexOf(r[2]);for(let i=0;i<7;i++){days.push(a);if(a==b)break;a=(a+1)%7}return}
   if(tok.length==1&&WD.includes(tok))days.push(WD.indexOf(tok));
  });
  if(days.length){days.forEach(d=>{w[d]=t});any=true}
 });
 return any?{w,hol}:null;
}
// 서점 휴무 문자열 → 쉬는 요일 Set. 예) '일요일' · '월요일, 화요일' · '월~목요일' · '금요일, 토요일 정기휴무' (설날·추석·공휴일은 요일이 아니므로 무시)
function parseClosed(s){
 const set=new Set();
 const rest=String(s||'').replace(/([일월화수목금토])\s*[~\-–]\s*([일월화수목금토])\s*요일/g,(_,a,b)=>{let i=WD.indexOf(a);const e=WD.indexOf(b);for(let n=0;n<7;n++){set.add(i);if(i==e)break;i=(i+1)%7}return ' '});
 rest.replace(/([일월화수목금토])\s*요일/g,(_,a)=>{set.add(WD.indexOf(a));return ' '});
 return set;
}
// 서점 영업 여부: true 영업중 / false 휴무·영업시간 아님 / null 정보 없음
function bookState(p){
 const d=new Date().getDay();
 if(p.cd&&p.cd.has(d))return false;
 const t=p.wk&&p.wk.w[d];if(!t)return null;
 const o=mins(t.open);let c=mins(t.close);if(o==null||c==null)return null;
 if(c==0)c=1440;
 const n=clock();return c>o?(n>=o&&n<c):(n>=o||n<c);   // 마감이 시작보다 이르면 자정을 넘기는 영업
}
// 장소 상세용 오늘 운영시간 {t:'19:00 - 21:00', st:'영업중', c:'ok|err|'}
function todayHrs(p){
 const d=new Date().getDay(),n=clock();
 const mk=t=>{const o=mins(t.open);return{t:`${t.open} - ${t.close}`,st:openState(p)===true?'영업중':(o!=null&&n<o?'영업 전':'영업 종료'),c:openState(p)===true?'ok':''}};
 if(p.c=='서점'&&'wk' in p){
  if(p.cd&&p.cd.has(d))return{t:'',st:'휴무',c:'err'};
  const t=p.wk&&p.wk.w[d];return t?mk(t):{t:'',st:p.wk?'확인 필요':'정보 없음',c:''};
 }
 if(p.c=='도서관'&&p.hours){
  if(libClosed(p))return{t:'',st:'휴관',c:'err'};
  const t=p.hours.open!=null?p.hours:(d==0?p.hours.holiday:d==6?p.hours.saturday:p.hours.weekday);
  return t&&t.open?mk(t):{t:'',st:'정보 없음',c:''};
 }
 if(p.c=='공원')return{t:'상시 개방',st:'',c:''};
 if(p.hrsTxt){const v=vsParse(p),o=vsState(p),d=new Date().getDay();return{t:p.hrsTxt,st:o===true?'영업중':o===false?(v.w[d].length?'영업 시간 아님':'오늘 휴무'):'',c:o===true?'ok':o===false&&!v.w[d].length?'err':''}}   // v23: 지금 영업 여부도 표시   // 비짓서울 장소: 이용시간 원문(자유 텍스트) 그대로 표시
 return{t:'',st:'정보 없음',c:''};
}

/* ---------- v23 비짓서울 장소(박물관·미술관·쇼핑·카페·체험관광) 영업 여부 ----------
 * 이용시간 원문(hrsTxt) · 영업일(bizDays) · 휴무(closedTxt)를 읽어 지금 시각과 비교. 예)
 *   '월~금, 일 09:30 ~ 17:30 / 토요일 09:30 ~ 21:00' · '[평일] 9:00 ~ 18:00 / [주말 및 공휴일] 9:30 ~ 17:30' · '11:30~다음날 02:00'
 *   요일 없는 시간은 영업일(bizDays) 요일에 적용 · 하절기/동절기는 이번 달로 고름 · '※ 매월 마지막 수요일' 같은 예외 줄과 부속 시설 줄은 무시
 *   휴무는 '매주 월요일' 처럼 매주 쉬는 요일만 반영 (첫째·마지막 주, 명절, 날짜 휴무는 판단하지 않음) */
const DAYRX='[일월화수목금토]';
function vsDays(t){   // 글 → 요일 번호 Set (0=일)
 const set=new Set();if(!t)return set;
 t=String(t).replace(/\([^)]*\)/g,' ').replace(/\d+\s*[월일주]/g,' ').replace(/[가-힣]*(공휴일|휴일|기념일|당일|명절|연휴)/g,' ');
 if(/매일|연중/.test(t))[0,1,2,3,4,5,6].forEach(d=>set.add(d));
 if(/평일/.test(t))[1,2,3,4,5].forEach(d=>set.add(d));
 if(/주말/.test(t)){set.add(0);set.add(6)}
 t=t.replace(new RegExp('(?<![가-힣])('+DAYRX+')(?:요[일알])?\\s*[~\\-–]\\s*('+DAYRX+')(?:요[일알])?(?![가-힣])','g'),(_,a,b)=>{let i=WD.indexOf(a);const e=WD.indexOf(b);for(let n=0;n<7;n++){set.add(i);if(i==e)break;i=(i+1)%7}return ' '});
 t.replace(new RegExp('(?<![가-힣])('+DAYRX+')(?:요[일알])?(?![가-힣])','g'),(_,a)=>{set.add(WD.indexOf(a));return ' '});
 return set}
function vsParse(p){
 if(p._vw!==undefined)return p._vw;
 const raw=String(p.hrsTxt||(hasTime(p.bizDays)?p.bizDays:'')||'');
 const w=Array(7).fill(null);let def=null,defSeason=false,any=false;
 const mon=new Date().getMonth()+1,winter=mon>=11||mon<=2;
 raw.split(/\s*[\/\n|]\s*/).forEach(seg0=>{
  if(/^[※*]/.test(seg0.trim()))return;                                  // 예외 안내 줄
  const season=/동절기|겨울/.test(seg0)?'w':/하절기|여름/.test(seg0)?'s':'';
  if(season&&(season=='w')!==winter)return;                              // 이번 달에 해당하지 않는 계절
  const seg=seg0.replace(/\([^)]*\)/g,' ');
  const rr=[],rx=/(\d{1,2})\s*:\s*(\d{2})\s*[~\-–]\s*(?:다음\s*날|익일)?\s*(\d{1,2})\s*:\s*(\d{2})/g;let m,first=-1;
  while((m=rx.exec(seg))){if(first<0)first=m.index;let o=+m[1]*60+ +m[2],c=+m[3]*60+ +m[4];if(c==0)c=1440;rr.push([o,c])}
  if(!rr.length)return;any=true;
  const days=vsDays(seg.slice(0,first));
  if(days.size)days.forEach(d=>{w[d]=rr});
  else if(!def||(season&&!defSeason)){def=rr;defSeason=!!season}          // 요일 없는 줄: 첫 줄(계절이 맞으면 그 줄)만 기본 시간
 });
 if(!any)return p._vw=null;
 const biz=vsDays(hasTime(p.bizDays)?'':p.bizDays),cl=new Set();
 String(p.closedTxt||'').split(/[,\/·\n]|및/).forEach(x=>{
  if(/무휴|째|마지막|매[월달]|\d\s*주|번째|경우|1회|리뉴얼|공사|인스타|홈페이지|확인|상이|차이/.test(x))return;
  vsDays(x.replace(/매주|휴무|휴관|휴점|정기|[-:]/g,' ')).forEach(d=>cl.add(d))});
 const hasW=w.some(Boolean);
 for(let d=0;d<7;d++){if(cl.has(d)){w[d]=[];continue}if(!w[d]&&def&&(!biz.size||biz.has(d))&&!(hasW&&!def))w[d]=def;if(!w[d])w[d]=[]}
 return p._vw={w}}
function vsState(p){
 const v=vsParse(p);if(!v)return null;
 const d=new Date().getDay(),y=(d+6)%7,n=clock();
 if(v.w[y].some(([o,c])=>c<=o&&n<c))return true;                          // 어제 시작해 자정을 넘긴 영업
 return v.w[d].some(([o,c])=>c>o?(n>=o&&n<c):(n>=o))}
function openState(p){
 if(p.c=='공원')return true;
 if(p.c=='서점'&&'wk' in p)return bookState(p);
 if(typeof p.openNow=='boolean')return p.openNow;
 const h=p.hours;if(!h)return (p.hrsTxt||p.bizDays)?vsState(p):null;
 if(libClosed(p))return false;
 const d=new Date().getDay(),t=h.open!=null?h:(d==0?h.holiday:d==6?h.saturday:h.weekday);
 const o=t&&mins(t.open),c=t&&mins(t.close);if(o==null||c==null)return null;
 const n=clock();return n>=o&&n<c;
}
const isOpen=k=>openState(P[k]);
const TIP={서점:'영업시간·휴무는 방문 전에 확인하세요',공원:'대부분 상시 개방이에요 (시설별 운영시간은 다를 수 있어요)',카페:'영업시간은 방문 전에 확인하세요',쇼핑:'영업시간은 방문 전에 확인하세요'};

/* ---------- 토스트 ---------- */
let toastT;
function toast(m){S.toast=m;clearTimeout(toastT);toastT=setTimeout(()=>{S.toast='';const el=document.querySelector('.toast');if(el)el.remove()},3000)}
// 시간이 바뀌어 초과되면 뒤에서부터 장소를 빼되, 사용자에게 알려준다
const prune=()=>{const out=[];while(rem()<0&&S.sel.length)out.push(P[S.sel.pop()].n);if(out.length)toast(`시간이 줄어 ${out.join(', ')}을(를) 뺐어요`)};
const resetSel=msg=>{if(S.sel.length){S.sel=[];S.stay={};toast(msg)}S.focus=null};
// 현재 위치 변경: 담은 장소는 비우고(이동시간이 달라지므로) 지도 중심을 옮길지(center) 정한다
let recenter=false;
function moveTo(lat,lng,center){
 if(S.active)return false;lat=+lat;lng=+lng;if(!Number.isFinite(lat)||!Number.isFinite(lng))return false;
 if(Math.abs(lat-S.loc.lat)<1e-5&&Math.abs(lng-S.loc.lng)<1e-5){if(center)recenter=true;return false}
 S.loc={lat:+lat.toFixed(5),lng:+lng.toFixed(5)};S.area=areaLabel(S.loc);GC.clear();recenter=!!center;
 resetSel('위치가 바뀌어 담은 장소를 비웠어요');return true}
const setLoc=(lat,lng)=>{if(S.active)return;S.picked=true;S.rest='웨이팅 중인 식당';S.swait=true;moveTo(lat,lng);draw()};

/* ---------- 진행 단계 ---------- */
const stages=()=>{const r=legs(S.sel,S.stay,S.loc),n=r.seg.length;return r.seg.flatMap((x,i)=>[{t:`${ro(P[x.k].n)} 이동`,m:x.w},{t:`${P[x.k].n}에서 머무르기`,m:x.s},{t:'식당 방향으로 복귀 이동',m:i==n-1?r.back:0}])};   // 장소 사이는 바로 다음 장소로 이동 (복귀는 마지막에 한 번)
const curStage=()=>{const e=elapsed()/60,st=stages();let c=0;for(let j=0;j<st.length;j++){c+=st[j].m;if(e<c)return j}return st.length};
const stageTxt=()=>{const st=stages(),j=curStage();return !st.length?'등록한 코스가 없어요':j>=st.length?'코스를 모두 마쳤어요 · 식당으로 돌아가요':st[j].t+' · 약 '+st[j].m+'분'};
// 진행 화면 '지금' 카드용: 제목(단계)과 부제(도착/종료 시각 · 소요)를 나눠서 돌려준다
const stageInfo=()=>{const st=stages(),j=curStage();
 if(!st.length)return{t:'등록한 코스가 없어요',s:''};
 if(j>=st.length)return{t:'지금 식당으로 돌아가세요',s:'코스를 모두 마쳤어요'};
 let c=0;for(let i=0;i<=j;i++)c+=st[i].m;
 const m=st[j].m,at=f2(base()+c);
 return{t:st[j].t,s:j%3==1?`${at}까지 · 체류 ${m}분`:`${at} 도착 · 도보 ${m}분`}};
const leftTxt=()=>remSec()<=0?'· 예상 대기시간 종료':`· ${fm(Math.ceil(remSec()/60))} 남음`;
const stagePlace=()=>{const j=curStage();if(j>=S.sel.length*3||j%3==2)return null;return S.sel[Math.floor(j/3)]};   // 길찾기 대상(이동/체류 단계의 장소)
// v1.9 지금 단계 한눈에: p 0 이동 · 1 머무르기 · 2 복귀 이동 · 3 끝 / left 이 단계 남은 분 / endAt 이 단계 끝나는 시각
const stNow=()=>{const st=stages(),e=elapsed()/60;let c=0;for(let j=0;j<st.length;j++){c+=st[j].m;if(st[j].m>0&&e<c){const i=Math.floor(j/3);return{j,p:j%3,i,k:S.sel[i],left:Math.max(1,Math.ceil(c-e)),endAt:f2(base()+Math.round(c))}}}return{j:st.length,p:3}};
const banner=()=>{const r=rem(),s=remSec();
 if(s<=0)return{c:'err',t:'⚠ 예상 대기시간이 끝났어요. 지금 식당으로 돌아가세요'};
 if(r<0)return{c:'err',t:`⚠ 코스가 대기시간보다 ${fm(-r)} 길어요. 마지막 장소를 빼거나 일찍 복귀하세요`};
 if(s<=600)return{c:'warn',t:'🔔 10분 안에 식당으로 돌아갈 준비를 해주세요'};
 return{c:'ok',t:`✓ 복귀까지 여유 있어요 · 코스 여유 ${fm(r)}`}};

/* ---------- 공통 UI ---------- */
const svg=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={home:svg('<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'),
 clock:svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
 route:svg('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
 user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
 userF:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.6" r="4.4"/><path d="M3.6 21c0-4.4 3.9-7 8.4-7s8.4 2.6 8.4 7z"/></svg>'};
// v18 디자인 공통 아이콘
const sv2=(p,w,sw)=>`<svg viewBox="0 0 24 24" width="${w||20}" height="${w||20}" fill="none" stroke="currentColor" stroke-width="${sw||2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const UI={
 chev:sv2('<path d="m9 6 6 6-6 6"/>',22,2.2),
 chevS:sv2('<path d="m9 6 6 6-6 6"/>',16,2.4),
 down:sv2('<path d="m6 9 6 6 6-6"/>',18,2.4),
 search:sv2('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',26,2),
 searchS:sv2('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',20,2),
 x:sv2('<path d="M6 6l12 12M18 6 6 18"/>',22,2),
 info:sv2('<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.6" r=".6" fill="currentColor"/>',22,1.9),
 clock:sv2('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',18,2),
 cal:sv2('<rect x="3.5" y="5" width="15" height="14.5" rx="3"/><path d="M3.5 10h15M8 3v4M14 3v4"/><circle cx="18" cy="18" r="3.6" fill="#fff"/><path d="M18 16.6v1.6l1 .7"/>',46,1.6),
 flag:sv2('<path d="M6 21V4"/><path d="M6 4h11l-2.5 4L17 12H6"/>',22,1.9),
 plane:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M21.4 2.6a1 1 0 0 0-1.1-.2L2.9 9.7a1 1 0 0 0 .1 1.9l7 2.3 2.3 7a1 1 0 0 0 1.9.1l7.3-17.4a1 1 0 0 0-.1-1z"/></svg>',
 planeO:sv2('<path d="M21 3 3 10.5l7.2 2.6L13 21z"/><path d="m10.2 13.1 4-4"/>',22,2),
 pin:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"/></svg>',
 feet:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="currentColor"><ellipse cx="8" cy="7.5" rx="3.2" ry="4.6"/><ellipse cx="8" cy="15.6" rx="2.2" ry="1.8"/><ellipse cx="16" cy="11.5" rx="3.2" ry="4.6"/><ellipse cx="16" cy="19.6" rx="2.2" ry="1.8"/></g></svg>',
 trash:sv2('<path d="M4 6.5h16M9 6.5V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8v1.7M6.2 6.5l.9 12.6a2 2 0 0 0 2 1.9h5.8a2 2 0 0 0 2-1.9l.9-12.6M10 10.5v6M14 10.5v6"/>',24,1.9),
 crown:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#F5A623" d="M3 8.5l4.5 3.5L12 5l4.5 7L21 8.5 19.3 18H4.7z"/><rect x="4.7" y="18.6" width="14.6" height="2" rx="1" fill="#E8931A"/></svg>',
 plus:sv2('<path d="M12 5v14M5 12h14"/>',22,2.2),
 minus:sv2('<path d="M5 12h14"/>',22,2.2),
 shoe:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 15.5c0-1.5.6-3 1.8-4.2L7 9l2.6 2.4c.9.8 2.1 1.1 3.3.8l2.3-.6c1.6 2.4 4.1 3.4 6.3 3.9.3.1.5.4.5.7v1.3c0 .8-.7 1.5-1.5 1.5H5.5A2.5 2.5 0 0 1 3 16.5z"/></svg>',
 me:sv2('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',26,2),
 fork:sv2('<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.6-3.5 6.5V13H17"/>',22,2),
 sparkle:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 9 3 4M11 7l1-5M14 12h5"/></svg>'};
// 거리 표시: 120m · 1.2km
const distTxt=(k,ar)=>{const m=dkm(ar||S.loc,P[k])*1000*1.3;return m<1000?Math.round(m/10)*10+'m':(m/1000).toFixed(1)+'km'};
// 시각 표시: 오후 3시 30분
const wrOn=()=>!!(S.wr&&Date.now()<S.wr.at+S.wr.w*60000);   // 웨이팅 등록 후 대기 완료 예정 시각 전까지
const wrEnd=()=>{const d=new Date(S.wr.at);return d.getHours()*60+d.getMinutes()+S.wr.w};   // 등록한 시각 + 대기시간 (분)
const ampm=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mi=m%60,h12=h%12||12;return `${h<12?'오전':'오후'} ${h12}시${mi?' '+mi+'분':''}`};
const tabOf=()=>{const i=S.i;if(i=='prog')return S.active?'':'home';   // v2.0 진행 화면(아래 진행 바로 들어옴)은 하단 메뉴 어느 것도 칠하지 않음
if(i=='reg')return S.rpend?'reg':'home';if(i=='map'&&S.mback=='home'&&!S.active)return 'home';return {home:'home',done:'home',theme:'home',reg:'reg',map:'reg',confirm:'reg',rc:'reg',rd:'reg',my:'my',mc:'my'}[i]};
const nav=()=>{const a=tabOf(),go=S.active&&!S.sel.length?'map':'rc';   // v1.9 코스 진행 중에도 '코스'는 추천 코스 (진행 중인 코스는 아래 진행 바로)   // v18.3: 담던 장소가 있으면 지도로 이어서   // v18.1: 모든 화면 같은 모양 — 가운데 큰 원 '코스'
 return `<nav class="nav nav2" aria-label="메인 메뉴"><button class="${a=='home'?'on':''}" data-go="home"${a=='home'?' aria-current="page"':''}>${IC.home}<span>홈</span></button><button class="${a=='reg'?'on':''}" data-go="${go}"${a=='reg'?' aria-current="page"':''}>${IC.route}<span>코스</span></button><button class="${a=='my'?'on':''}" data-go="my"${a=='my'?' aria-current="page"':''}>${IC.user}<span>마이페이지</span></button></nav>`};
const LOGO=(()=>{const R=10.5,C=2*Math.PI*R,L=C*.70;   // 숫자 0 = 타이머 링: 12시 방향에서 시계 방향으로 70%만 채운 로열블루 호 + 시작점의 주황 점(흰 구멍)
 return `<svg class="lg0" viewBox="-4.5 -4.5 41 41" aria-hidden="true"><rect class="bg" x="-4.5" y="-4.5" width="41" height="41" rx="9.5"/><circle class="tk" cx="16" cy="16" r="${R}"/><circle class="ar" cx="16" cy="16" r="${R}" stroke-dasharray="${L.toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 16 16)"/><circle class="dt" cx="16" cy="${16-R}" r="2.8"/><circle class="dh" cx="16" cy="${16-R}" r="1.05"/></svg>`})();
// 안내·참고·주의 문구: 모든 화면에서 ? 아이콘 툴팁(누르면 열림 · 우측 정렬). 뒤로가기는 < 아이콘 하나로 통일
const BKI=svg('<path d="m15 18-6-6 6-6"/>');
const backBtn=(go,label)=>`<button class="back" data-go="${go}" aria-label="뒤로 가기${label?' · '+label:''}">${BKI}</button>`;
const tip=(k,t)=>`<span class="tipw"><button class="tipq ${k=='주의'?'warn':''}" data-tip="1" aria-expanded="false" aria-label="${k} 보기"><span aria-hidden="true">?</span></button><span class="tipb" role="tooltip"><b>${k}</b>${t}</span></span>`;   // v2.0 문장마다 줄바꿈하지 않고 이어서
const note=(k,t)=>`<div class="tb">${tip(k,t)}</div>`;                       // ? 만 우측 정렬
const tbar=(back,k,t)=>`<div class="tb">${back}${tip(k,t)}</div>`;
// 페이지 제목 행: [뒤로 <] 제목 ........ [추가 버튼] [?] — 모든 화면에서 제목과 ? 툴팁이 같은 행
const ttl=(title,k,t,o)=>{o=o||{};return `<div class="tb th">${o.back||''}<h2>${title}</h2>${o.x||''}${k?tip(k,t):''}</div>`};   // v18.9: k 없으면 ? 툴팁 없음            // 왼쪽 < · 오른쪽 ?
// 헤더 우측: 알림
const BELLI='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7.5 2 7.5H4S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
const bellBtn=()=>`<button class="bellb${S.nopen?' on':''}" data-bell="1" aria-expanded="${S.nopen}" aria-label="알림${S.unread?' · 새 알림 '+S.unread+'개':''}">${BELLI}${S.unread?`<i class="bdg">${S.unread>9?'9+':S.unread}</i>`:''}</button>`;
const hd=()=>`<header class="hd"><button class="logo" data-go="home" aria-label="0차 홈으로 이동">${LOGO}<span>0차</span></button><div class="hr">${bellBtn()}</div></header>`;
const toastH=()=>S.toast?`<div class="toast" role="status">${esc(S.toast)}</div>`:'';

/* ---------- 미니 플레이어: 진행 중인 코스를 홈·마이페이지 하단에 띄움(배달 진행 배너처럼) ---------- */
const mpOn=()=>S.active&&S.sel.length&&['home','my','mc'].includes(S.i)&&!(S.i==='my'&&S.msel);   // 마이페이지 선택 모드에서는 아래 삭제 바를 대신 띄움
const mpDest=()=>{const j=curStage();if(j>=S.sel.length*3)return '식당으로 복귀';const k=S.sel[Math.floor(j/3)],p=j%3;return p==0?`이동 · ${P[k].n}`:p==1?`체류 · ${P[k].n}`:'복귀 · 식당'};   // 미니 플레이어: 지금 가야 할 곳
const mpLeft=()=>remSec()<=0?'0분':fm(Math.ceil(remSec()/60));
const MPWALK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="4.2" r="2.1" fill="currentColor" stroke="none"/><path d="M9.5 21l2.2-6.2 3 2.7V22M7.5 12.2l3-3.8 3.6.9 1.9 3.4 3 .9M11.7 14.8l1-6"/></svg>';
const mpProg=()=>{const sh=legShare(legs(S.sel,S.stay,S.loc)),e=elapsed()/60,r=Math.max(0,bud()-sh.reduce((a,x)=>a+x,0));let c=0;   // v1.9 장소별 몫(이동 포함) + 여유 · 지난 만큼 진하게
 const seg=(m,col,tint)=>{const f=Math.min(100,Math.max(0,(e-c)/m*100));c+=m;return `<i style="flex:${m} 1 0;background:linear-gradient(90deg,${col} ${f.toFixed(1)}%,${tint} ${f.toFixed(1)}%)"></i>`};
 return sh.map((m,j)=>m>0?seg(m,colr(j),`color-mix(in srgb,${colr(j)} 22%,#fff)`):'').join('')+(r>0?seg(r,'#C9D1E6','#EEF1F8'):'')};
const miniPlayer=()=>{if(!mpOn())return '';const s=stNow(),stay=s.p==1;   // v1.9 U1: 지금 할 일(어디로 · 몇 분) 크게 + 오른쪽 복귀까지 남은 시간 + 아래 코스 진행 막대
 const top=s.p==3?'코스를 모두 마쳤어요':`${stay?'머무는 중':s.p==2?'복귀 이동 중':'걸어서 이동 중'} · ${fm(s.left)} 남음`,nm=s.p==0||stay?P[s.k].n:(S.wr?S.wr.n:'웨이팅 장소'),c=stay?P[s.k].c:'';
 return `<button class="mp mp2 ${banner().c}" data-cd="mp2" data-go="prog" aria-label="진행 중인 코스 보기 · ${esc(top)} · ${esc(nm)} · 복귀까지 ${mpLeft()}"><span class="mp2-r"><span class="mp2-ic"${c?` style="--c:${CC[c]||'#4169E1'}"`:''} aria-hidden="true">${c?ico(c):MPWALK}</span><span class="mp2-tx"><span class="mp2-k">${esc(top)}</span><b class="mp2-t">${esc(nm)}</b></span><span class="mp2-l"><span>복귀까지</span><b>${mpLeft()}</b></span><span class="mp2-go" aria-hidden="true">${UI.chev}</span></span><span class="mp2-p" aria-hidden="true">${mpProg()}</span></button>`};
const frame=(b,f)=>`${hd()}<main class="body${mpOn()?' hasmp':''}">${b}</main>${f?`<div class="ft">${f}</div>`:''}${miniPlayer()}${nav()}${toastH()}${routeSheet()}${notifSheet()}${askSheet()}${shareSheet()}${locSheet()}${regSheet()}${rfSheet()}${addAskSheet()}`;
// v18.1 지도 화면: 지도는 남는 높이를 모두 쓰고, 장소 목록은 아래에서 올라오는 시트(손잡이를 끌어 올리면 커지고 내리면 작아짐 · 네이버지도 장소검색처럼)
const frameM=(top,sheet,f)=>`${hd()}<main class="mapbody"><div class="mtop">${top}</div><section class="bsheet${S.sheetX==='e'?' ex':''}" id="bsheet" aria-label="장소 목록"><button class="sh-h" data-shh="1" aria-label="장소 목록 ${S.sheetX==='e'?'줄이기':'크게 보기'} (위아래로 끌어서 조절)" aria-expanded="${S.sheetX==='e'}"><i></i></button><div class="sheet" id="sheet">${sheet}</div></section></main>${f?`<div class="ft">${f}</div>`:''}${nav()}${toastH()}${notifSheet()}`;
const bar=()=>{let h='';S.sel.forEach((k,j)=>h+=`<i style="width:${cost(k)/(bud()||1)*100}%;background:${colr(j)};color:#fff">${j+1} ${P[k].e} ${cost(k)}′</i>`);const r=rem();
 return `<div class="bar" role="img" aria-label="${r<0?'대기시간 '+fm(-r)+' 초과':'복귀 여유 '+fm(r)}">${h}<i class="${r<0?'x':'m'}" style="flex:1">${r<0?'⚠ '+fm(-r)+' 초과':'여유 '+fm(r)}</i></div>`};
// STEP 3 여유 시간: 원형 타이머 모양 (선택 순서별 색 호 + 가운데 복귀 여유)
const ringSvg=()=>{const R=48,C=2*Math.PI*R,r=rem(),over=r<0;let acc=0;
 const segs=over?`<circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--err)" stroke-width="12"/>`:legShare(legs(S.sel,S.stay,S.loc)).map((m,j)=>{const len=Math.min(m/(bud()||1)*C,C-acc),g=len>4?1.5:0,o=-acc;acc+=len;return `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${colr(j)}" stroke-width="12" stroke-dasharray="${Math.max(len-g,0)} ${C}" stroke-dashoffset="${o}"/>`}).join('');
 return `<div class="rbc" role="img" aria-label="${over?'대기시간 '+fm(-r)+' 초과':'남은 시간 '+fm(bud())+' 중 복귀 여유 '+fm(r)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--fill)" stroke-width="12"/><g transform="rotate(-90 60 60)">${segs}</g></svg><div class="rbt"><span class="sub">${over?'초과':'복귀 여유'}</span><b class="${over?'ov':''}">${fm(Math.abs(r))}</b></div></div>`};
// STEP 3 여유 시간: 원형 타이머 모양 (선택 순서별 색 호 + 가운데 복귀 여유)
const ringBar=x=>`<div class="rb${x?' hasx':''}">${ringSvg()}<div class="rbs"><div><span class="sub">${S.wr||S.active?'남은 시간':'대기시간'}</span><b>${fm(bud())}</b></div><div><span class="sub">코스 사용</span><b>${fm(total())}</b></div></div>${x||''}</div>`;   // v18.1: 번호 점 삭제 · 우측 상단에 + (장소 더 담기)
const cats=()=>CAT_ORDER.filter(c=>c=='카페'||P.some(p=>p.c==c));   // 카페는 API 연결 전이라도 항상 표시
const CATS4=['서점','도서관','공원','카페','쇼핑','체험관광','미술관','박물관'];   // 지도 안 칩 · 관심 공간 필터 (지도 칩은 가로 스크롤)
// 장소 종류 필터: 지도 안(위쪽 칩). 누르면 그 종류만 표시, 같은 칩을 다시 누르거나 '전체'를 누르면 전체
// v18: 지도 위 한 줄 칩 (전체 = 네이비 채움 · 나머지는 흰 알약 + 카테고리 색 아이콘)
const mapCats=()=>`<div class="mcats" role="group" aria-label="장소 종류 (누르면 해당 장소만 지도에 표시)"><button class="mchip ${S.cats.length?'':'on'}" aria-pressed="${!S.cats.length}" data-cat="">전체</button>${CATS4.map(c=>`<button class="mchip ${S.cats.includes(c)?'on':''}" aria-pressed="${S.cats.includes(c)}" data-cat="${c}" style="--c:${CC[c]}">${ico(c)}${c}</button>`).join('')}</div>`;
// 목록 위: 장소 이름 검색 | 영업중 ▾ · 거리 가까운 순 ▾ (드롭다운)
const dd=(id,label,opts,val)=>`<label class="dd"><select id="${id}" aria-label="${label}">${opts.map(([v,t])=>`<option value="${v}" ${val==v?'selected':''}>${t}</option>`).join('')}</select>${UI.down}</label>`;
const mapFlt=()=>`<div class="flt3" role="group" aria-label="필터"><label class="fsr">${UI.searchS}<input id="q" type="search" placeholder="장소 이름 검색" value="${esc(S.q)}" autocomplete="off" aria-label="장소 이름 검색"></label><i class="fbar" aria-hidden="true"></i><button class="onb${S.onow?' on':''}" data-onow="1" aria-pressed="${S.onow}">${S.onow?sv2('<path d="m5 12.5 4.5 4.5L19 7.5"/>',16,2.6):''}영업중</button>${msDd()}</div>`;
// 장소 담기 정렬: 추천 코스 '기본순' 드롭다운과 같은 디자인 (직접 그린 목록)
const MSO=[['near','거리 가까운 순'],['def','기본순']];
const msDd=()=>{const cur=MSO.find(o=>o[0]==S.sort)||MSO[0];
 return `<div class="rsd msd${S.msOpen?' open':''}">${S.msOpen?'<button class="rsd-bg" data-msdx="1" aria-label="정렬 목록 닫기" tabindex="-1"></button>':''}<button class="rsd-b" data-msdb="1" aria-haspopup="listbox" aria-expanded="${!!S.msOpen}" aria-label="정렬 · ${cur[1]}"><span>${cur[1]}</span>${UI.down}</button>${S.msOpen?`<div class="rsd-m" role="listbox" aria-label="정렬">${MSO.map(([v,t])=>`<button role="option" aria-selected="${v==cur[0]}" class="${v==cur[0]?'on':''}" data-msdo="${v}">${t}</button>`).join('')}</div>`:''}</div>`};

/* ---------- 지도/목록 계산 ---------- */
// 반경(km)은 웨이팅 시간에 비례 (30분 0.6km · 60분 1.2km · 120분 2.4km · 240분 4.8km). 지도에 원은 그리지 않고, 반경 안 핀을 더 크고 진하게 강조
const RAD=()=>Math.max(.5,bud()*.02);
const radTxt=()=>(+RAD().toFixed(1))+'km';
const inRad=k=>dkm(S.loc,P[k])<=RAD();
// 지금 지도에 보이는 범위(KM.vb) 안에 있는지. 지도가 아직 없으면 반경 안으로 대신 판단
const inView=k=>{const b=KM.vb,p=P[k];if(!b)return inRad(k);return p.lat>=b.s&&p.lat<=b.n&&p.lng>=b.w&&p.lng<=b.e};
const matchQ=k=>{const q=S.q.trim().toLowerCase();if(!q)return true;const p=P[k];return p.n.toLowerCase().includes(q)};   // 장소 이름만 검색
const byDist=(a,b)=>tt(a)-tt(b);
// 목록 = 지도에 보이는 핀과 같은 장소 (검색어가 있으면 범위와 상관없이 이름이 맞는 장소 전체)
const list=()=>{if(isTheme())return thShown();const q=S.q.trim(),b=P.map((p,k)=>k).filter(k=>(!S.cats.length||S.cats.includes(P[k].c))&&matchQ(k)&&(q||inView(k))&&(!S.onow||isOpen(k)===true));
 b.sort(byDist);
 if(S.sort=='def')b.sort((x,y)=>CAT_ORDER.indexOf(P[x].c)-CAT_ORDER.indexOf(P[y].c)||byDist(x,y));      // 기본순: 카테고리 순 → 가까운 순
 return [...b,...S.sel.filter(k=>!b.includes(k))]};
// 등록 화면 "갈 수 있는 곳": 반경 안에서 시간이 되는 장소 수
const avail=fresh=>P.map((p,k)=>k).filter(inRad).filter(k=>fresh?cost(k)<=(S.hedit?bud():S.wait)-BUF:(!S.sel.includes(k)&&fit(k))).length;
const CARTI=on=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>${on?'<path d="m10 10.8 2 2 4-4"/>':''}</svg>`;   // 카트 아이콘 (담으면 체크 표시)
// v18: 알약 버튼 (시안의 '길찾기' 자리) — 코스에 담기 / 담음 / 시간 부족
// 알약 버튼 — 코스에 담기 / 담음 / 시간 부족 (v18.8: 장바구니 아이콘 → 원래 '담기' 버튼으로 되돌림)
const addBtn=k=>{const on=S.sel.includes(k),ok=fit(k);return `<button class="addp ${on?'on':''}" data-tog="${k}" ${!on&&!ok?'disabled':''} aria-pressed="${on}" aria-label="${esc(P[k].n)} ${on?'담음, 누르면 빼기':ok?'코스에 담기':'시간 부족'}">${on?sv2('<path d="m5 12.5 4.5 4.5L19 7.5"/>',18,2.6):ok?UI.plane:''}<span>${on?'담음':ok?'담기':'시간 부족'}</span></button>`};
const chain=c=>c.sel.map(k=>P[k].e).join(' → ');
const title=c=>c.sel.map(k=>esc(P[k].n)).join(' → ');
// 코스는 항상 1개 항목으로 저장. 같은 코스를 다시 시작/저장하면 새로 쌓지 않고 덮어씀
const saveCourse=()=>{const old=S.courses.find(x=>x.id==S.editId),c={id:S.editId||Date.now(),sel:[...S.sel],stay:{...S.stay},wait:S.wait,rest:S.rest,area:S.area,loc:{...S.loc},date:'오늘',review:old&&old.review||''},i=S.courses.findIndex(x=>x.id==c.id);if(i>=0)S.courses[i]=c;else S.courses.push(c);S.editId=c.id;return c.id};
const resetBuild=()=>{S.sel=[];S.stay={};S.editId=null;S.focus=null};

/* ---------- 홈 ---------- */
// ===== v17 홈: 히어로(스톱워치 일러스트 · 안내 문구 3장) + 인기 있는 공간 + 추천 코스 =====
// 컬러: 로얄 블루 #4169E1 · 라이트 블루 #E8EDFF · 네이비 #1F2D5B · 그레이 블루 #6B7A99 · 화이트 #F8FAFF (style.css v17 홈)
const HS=[   // v18.2: 히어로 문구 1개 고정 (넘김·자동 전환 없음)
 {t:'줄 서는 시간도 내 시간으로',s:'대기시간만 입력하면<br>다녀올 수 있는 곳을 알려드려요.'}];
const SWATCH=(()=>{   // 스톱워치 일러스트 (SVG 직접 그림 · 외부 이미지 없음)
 const ticks=Array.from({length:12},(_,i)=>{const a=i*30*Math.PI/180,r1=i%3?47:44,r2=53,x=v=>(140+Math.sin(a)*v).toFixed(1),y=v=>(138-Math.cos(a)*v).toFixed(1);return `<line x1="${x(r1)}" y1="${y(r1)}" x2="${x(r2)}" y2="${y(r2)}"/>`}).join('');
 const orbit='<ellipse cx="135" cy="150" rx="124" ry="34" transform="rotate(-14 135 150)" fill="none" stroke="url(#swRing)" stroke-width="2.6"/>';
 return `<svg class="sw" viewBox="0 0 260 240" aria-hidden="true"><defs>
<radialGradient id="swBody" cx="36%" cy="28%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eef2fc"/><stop offset="1" stop-color="#bccbef"/></radialGradient>
<radialGradient id="swFace" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eaf0fc"/></radialGradient>
<linearGradient id="swBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7698ff"/><stop offset="1" stop-color="#2f56d6"/></linearGradient>
<linearGradient id="swRing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4169E1" stop-opacity="0"/><stop offset=".45" stop-color="#8aa6ff" stop-opacity=".95"/><stop offset="1" stop-color="#4169E1" stop-opacity=".05"/></linearGradient>
<clipPath id="swFront"><rect x="-20" y="150" width="300" height="120" transform="rotate(-14 135 150)"/></clipPath>
<filter id="swSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#4169E1" flood-opacity=".28"/></filter><filter id="swBlur" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>
<ellipse cx="140" cy="226" rx="70" ry="8" fill="#4169E1" opacity=".22" filter="url(#swBlur)"/>
${orbit}
<g filter="url(#swSh)"><circle cx="140" cy="30" r="15" fill="none" stroke="#e2e8f7" stroke-width="8"/><path d="M127 24a15 15 0 0 1 27-3" fill="none" stroke="#4169E1" stroke-width="4.5" stroke-linecap="round"/>
<rect x="128" y="42" width="24" height="22" rx="5" fill="url(#swBody)" stroke="#dbe2f4"/>
<rect x="196" y="62" width="20" height="16" rx="4" transform="rotate(42 206 70)" fill="url(#swBody)" stroke="#dbe2f4"/>
<circle cx="140" cy="138" r="78" fill="url(#swBody)" stroke="#d2dcf5" stroke-width="2"/></g><path d="M86 104a62 62 0 0 1 58-44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
<circle cx="140" cy="138" r="66" fill="none" stroke="#dfe6f8" stroke-width="5"/><circle cx="140" cy="138" r="63" fill="url(#swFace)" stroke="#d6dff5" stroke-width="1.5"/>
<g stroke="#4169E1" stroke-width="3" stroke-linecap="round">${ticks}</g>
<g class="sw-hand"><path d="M140 86 147 136a7 7 0 0 1-14 0z" fill="url(#swBlue)"/></g>
<circle cx="140" cy="138" r="11" fill="url(#swBlue)"/><circle cx="137" cy="135" r="3" fill="#fff" opacity=".55"/>
<g clip-path="url(#swFront)">${orbit}</g>
<g stroke="#4169E1" stroke-width="6" stroke-linecap="round"><path d="M26 50l15 17"/><path d="M47 37l9 22"/><path d="M70 31l3 22"/></g>
<g class="sw-pin"><path d="M224 146c-13 0-23 10-23 23 0 17 23 40 23 40s23-23 23-40c0-13-10-23-23-23z" fill="url(#swBlue)"/><circle cx="224" cy="169" r="8.5" fill="#fff"/></g></svg>`})();
const HI={   // 홈 아이콘
 clock:'<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.2l3.4 2"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h15M13.5 6l6 6-6 6"/></svg>',
 more:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
 heart:on=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/></svg>`,
 pin:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 walk:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6.5L14 17v4M7.5 12l2.5-4.5h4l2.5 4M11.5 14.5 12 7.5"/></svg>'};
const THEMES=[   // v19 홈 주제 추천 (소개글·태그·알아두세요 키워드로 고른 장소 · [카테고리, 장소명])
 {id:"heal",t:"도심속 힐링카페",s:"초록과 햇살 속에서 쉬어 가는 카페",p:[["카페","VIEW376"],["카페","카페 포레스트"],["카페","옥류헌릴렉스"],["카페","목로정원"],["카페","여기인가 (서촌카페)"],["카페","로우루프"],["카페","티비에이비"],["카페","어나더사이드"],["카페","OMOT 오므오트"],["카페","콜린"],["카페","북앤레스트"],["카페","지대방"],["카페","경인미술관 전통다원"],["카페","거울한옥 미러룸"],["카페","신이도가"],["카페","카페 트마리"],["카페","카페 뷰"],["카페","서촌다과방"],["카페","푸드떼"],["카페","스태픽스"],["카페","언뎁트 (Undebt)"],["카페","피크니크 선유도한옥점"],["카페","강변서재"],["카페","카페 폭포"],["카페","Ongoing"],["카페","카페 키이로"],["카페","무심"],["카페","환대커피워크"],["카페","수록곡 기록실"],["카페","신옛찻집"],["카페","갤러리소연카페"],["카페","마우스래빗"],["카페","라플루마앤보헤미안"],["카페","우드코티지"],["카페","빌라커피바 (Villa Coffee Bar)"],["카페","카페 거실"],["카페","하츠하우스"],["카페","계단집"],["카페","필담"],["카페","카페씨떼"],["카페","미나앤폴 (MINA & PAUL)"],["카페","아쿠아가든카페"],["체험관광","다락방"]]},
 {id:"date",t:"가성비 데이트 장소",s:"무료·저렴하게 즐기는 서울 데이트",p:[["박물관","서울도시건축전시관"],["박물관","서울공예박물관"],["박물관","대한민국역사박물관"],["박물관","국립중앙박물관"],["박물관","국립고궁박물관"],["박물관","국립민속박물관"],["박물관","국립국악박물관"],["박물관","서울역사박물관"],["박물관","서울생활사박물관"],["박물관","한양도성박물관"],["박물관","청계천박물관"],["박물관","아름다운 차박물관"],["박물관","한국은행화폐박물관"],["박물관","청와대 사랑채"],["박물관","돈의문역사관"],["박물관","동대문역사관"],["박물관","동대문운동장기념관"],["박물관","배재학당역사박물관"],["박물관","서소문성지역사박물관"],["박물관","서울우리소리박물관"],["박물관","의학박물관 (구 대한의원)"],["박물관","호림박물관 (신사분관)"],["박물관","경희대학교 중앙박물관"],["박물관","경희대학교 자연사박물관"],["박물관","국립항공박물관"],["박물관","G밸리산업박물관"],["미술관","공근혜갤러리"],["미술관","서울시립미술관 (서소문본관)"],["미술관","서울시립 서서울미술관"],["미술관","서울시립 미술아카이브"],["미술관","아르코미술관"],["미술관","송은(SONGEUN)"],["미술관","갤러리 학고재"],["미술관","페이스갤러리 서울"],["미술관","경인미술관"],["미술관","김종영 미술관"],["미술관","겸재정선미술관"],["미술관","김달진미술자료박물관"],["미술관","서울대학교 미술관 MoA"],["미술관","삼세영"],["미술관","GALLERY J. ONE"],["미술관","THEO 띠오"],["체험관광","청계천 판잣집 체험관"],["체험관광","전통주갤러리"],["체험관광","전통공예체험관"],["체험관광","한식문화공간이음"],["체험관광","국궁전시관"],["체험관광","북촌문화센터"],["카페","제비다방"],["쇼핑","광장시장"],["쇼핑","서울풍물시장"],["쇼핑","독립문 영천시장"],["쇼핑","대림중앙시장"],["공원","북악산도시자연공원"]]},
 {id:"pet",t:"애견 동반 플레이스 모음",s:"반려견과 함께 들를 수 있는 곳",p:[["카페","미나앤폴 (MINA & PAUL)"],["카페","듀이커피"],["카페","코타티 해방촌"],["카페","카페 상국"],["카페","히포 브런치하우스"],["카페","카페 포레스트"],["카페","빌라커피바 (Villa Coffee Bar)"],["카페","VIEW376"],["카페","포틀러"],["카페","도토리 용산점"],["카페","쎈느 Scene"],["카페","목로정원"],["카페","서촌다과방"],["카페","코페드팔레츠 cofe de palezze"],["카페","카페개뿔"],["카페","헤리티지 클럽 (Heritage Club)"],["카페","시노라 연희점"],["카페","앤트러사이트 연희점"],["카페","데케드"],["카페","트래버틴"],["카페","카페씨떼"],["카페","노치 성수 (Cafe noci)"],["쇼핑","유어마인드"],["쇼핑","포셋 연희"],["쇼핑","논픽션 한남"],["쇼핑","김해김 청담 플래그십"],["쇼핑","진저하우스"],["공원","보라매공원"],["공원","올림픽공원"],["공원","서울식물원"],["공원","훈련원근린공원"],["공원","손기정체육공원"],["공원","초안산생태공원"],["공원","독립근린공원"]]},
 {id:"diy",t:"서울 DIY 공방 데이트",s:"둘이 함께 만드는 원데이 클래스",p:[["체험관광","세라듀 도자기공방"],["체험관광","포터림"],["체험관광","ONDO STUDIO"],["체험관광","설렘캔들"],["체험관광","레터링주얼리랩"],["체험관광","쌈지길 체험공방"],["체험관광","동림매듭공방"],["체험관광","전통공예체험관"],["체험관광","심화숙 한지공방"],["체험관광","전통혼례보공방"],["체험관광","북촌목공예공방"],["체험관광","북촌단청공방"],["체험관광","금박연"],["체험관광","리기태전통연공방"],["체험관광","이종남 자연염색연구소"],["체험관광","SEOUL CULTURE LOUNGE 서울컬쳐라운지"],["체험관광","서울김치문화체험관"],["체험관광","한식문화공간이음"],["체험관광","삼해소주가"],["체험관광","국궁전시관"],["체험관광","북촌문화센터"],["체험관광","사단법인 전통문화원"],["박물관","떡박물관"],["박물관","한상수자수박물관"],["박물관","북촌동양문화박물관"],["박물관","짚풀생활사박물관"],["박물관","아름다운 차박물관"],["카페","이색 카페 '티키룸'"],["쇼핑","새김소리"]]},
 {id:"kid",t:"아이와 함께 여유로운 하루",s:"아이와 함께 놀고 배우는 곳",p:[["공원","어린이대공원"],["공원","서울대공원"],["공원","서울숲"],["공원","보라매공원"],["공원","월드컵공원"],["공원","중랑캠핑숲"],["공원","방화근린공원"],["공원","일자산근린공원"],["공원","샘말공원(관악산근린공원 샘말지구)"],["공원","서오능도시자연공원"],["공원","독립근린공원"],["공원","손기정체육공원"],["공원","사직근린공원"],["공원","갈산근린공원"],["공원","매헌시민의숲"],["공원","와우근린공원"],["공원","솔밭근린공원"],["공원","개운산근린공원"],["공원","고척근린공원"],["공원","허준공원"],["공원","효창근린공원"],["공원","명일근린공원"],["공원","배봉산근린공원"],["공원","오금근린공원"],["공원","용왕산근린공원"],["공원","삼청근린공원"],["공원","용마도시자연공원(사가정공원)"],["공원","율현공원"],["공원","달맞이근린공원"],["박물관","국립중앙박물관 어린이박물관"],["박물관","국립어린이민속박물관"],["박물관","서울백제어린이박물관"],["박물관","서대문자연사박물관"],["박물관","경찰박물관"],["박물관","한국은행화폐박물관"],["박물관","G밸리산업박물관"],["박물관","서울생활사박물관"],["박물관","국립고궁박물관"],["박물관","청계천박물관"],["박물관","롯데월드 민속박물관"],["박물관","서울공예박물관"],["미술관","마이아트뮤지엄 원그로브점"],["미술관","서울대학교 미술관 MoA"],["카페","이색 카페 '티키룸'"],["카페","도토리 용산점"],["카페","히포 브런치하우스"],["카페","아쿠아가든카페"],["카페","포틀러"],["카페","플레이독스"],["체험관광","다락방"],["쇼핑","동대문역 창신동 완구 도매 시장"],["쇼핑","제2롯데월드몰"],["쇼핑","코엑스몰"]]}];
const thKeys=th=>{const o=[];th.p.forEach(([c,n])=>{const k=P.findIndex(p=>p.c===c&&p.n===n);if(k>=0&&!o.includes(k))o.push(k)});return o};   // 장소명 → 현재 장소 ID (데이터가 올라온 것만)
const curTheme=()=>THEMES.find(t=>t.id===S.theme)||THEMES[0];
// v2.0 주제 지도 종류 칩: 이 주제에 있는 종류만 · 누르면 그 종류만 지도와 목록에 (같은 칩 다시 누르면 전체)
const thAll=()=>thKeys(curTheme()),thShown=()=>{const l=thAll();return S.thcat&&l.some(k=>P[k].c===S.thcat)?l.filter(k=>P[k].c===S.thcat):l};
const thCats=()=>{const l=thAll(),cs=CATS4.filter(c=>l.some(k=>P[k].c===c));if(cs.length<2)return '';const cur=cs.includes(S.thcat)?S.thcat:'';
 return `<div class="mcats" role="group" aria-label="장소 종류 (누르면 해당 장소만 지도에 표시)"><button class="mchip ${cur?'':'on'}" aria-pressed="${!cur}" data-thcat="">전체</button>${cs.map(c=>`<button class="mchip ${cur===c?'on':''}" aria-pressed="${cur===c}" data-thcat="${c}" style="--c:${CC[c]}">${ico(c)}${c}</button>`).join('')}</div>`};
const gu=a=>{const m=/([가-힣]+구)(?=\s|,|\(|$)/.exec(String(a||''));return m?m[1]:''};   // 한글 뒤에는 \b 가 안 먹어서 공백·괄호로 판단   // 주소에서 '○○구'
// 홈 주제 카드: 사진 자리(카테고리 색) + 장소명 + 분류·구 + 하트. 누르면 주제 지도에서 그 장소를 펼쳐 보여줌
const thCard=(th,k)=>{const p=P[k],fv=S.favs.includes(k);
 return `<div class="pp"><button class="pp-b" data-thp="${th.id}:${k}" aria-label="${esc(p.n)} · ${esc(th.t)} 지도에서 보기"><span class="pp-ph" style="--c:${CC[p.c]||'#4169E1'}">${ico(p.c)}</span><span class="pp-tx"><b>${esc(p.n)}</b><span>${esc(p.c)}${gu(p.addr)?' · '+esc(gu(p.addr)):''}</span></span></button><button class="pp-hb${fv?' on':''}" data-fav="${k}" aria-pressed="${fv}" aria-label="${esc(p.n)} 관심 공간 ${fv?'해제':'저장'}">${HI.heart(fv)}</button></div>`};
// 홈 주제 카드 3장 고정: [분류, 장소명(THEMES와 같은 이름), images 폴더의 사진 이름(확장자 제외)]
const FIX={
 heal:[['카페','VIEW376','coffee_1'],['카페','카페 포레스트','coffee_2'],['카페','옥류헌릴렉스','coffee_3']],
 diy:[['체험관광','세라듀 도자기공방','diy_1'],['체험관광','포터림','diy_2'],['체험관광','설렘캔들','diy_3']],
 pet:[['카페','미나앤폴 (MINA & PAUL)','dog_1'],['카페','듀이커피','dog_2'],['카페','코타티 해방촌','dog_3']],
 date:[['미술관','서울시립 미술아카이브','free_1'],['미술관','THEO 띠오','free_2'],['체험관광','전통주갤러리','free_3']],
 kid:[['카페','아쿠아가든카페','children_1'],['박물관','경찰박물관','children_2'],['공원','서울숲','children_3']]};
// 사진은 images/이름.jpg (없으면 기존 색 카드가 그대로 보임)
const fixCard=(th,[c,n,im])=>{const k=P.findIndex(p=>p.c===c&&p.n===n),p=P[k],fv=k>=0&&S.favs.includes(k),nm=p?p.n:n,sub=p?c+(gu(p.addr)?' · '+gu(p.addr):''):c;
 const img=`<img class="pp-img" src="images/${im}.jpg" alt="" loading="lazy" onerror="this.remove()">`;
 const body=`<span class="pp-ph" style="--c:${CC[c]||'#4169E1'}">${ico(c)}</span>${img}<span class="pp-tx"><b>${esc(nm)}</b><span>${esc(sub)}</span></span>`;
 return k>=0?`<div class="pp"><button class="pp-b" data-thp="${th.id}:${k}" aria-label="${esc(nm)} · ${esc(th.t)} 지도에서 보기">${body}</button><button class="pp-hb${fv?' on':''}" data-fav="${k}" aria-pressed="${fv}" aria-label="${esc(nm)} 관심 공간 ${fv?'해제':'저장'}">${HI.heart(fv)}</button></div>`
  :`<div class="pp"><div class="pp-b" aria-label="${esc(nm)} · 장소 정보를 불러오는 중">${body}</div></div>`};   // 장소 데이터가 아직 안 올라왔으면 사진·이름만 먼저 보여주고 누르기는 막음
const thSec=th=>{const ks=thKeys(th);
 return `<section class="ths" aria-label="${esc(th.t)}"><div class="sec2"><h3>${esc(th.t)}</h3><button class="more" data-theme="${th.id}" aria-label="${esc(th.t)} ${ks.length}곳 지도에서 모두 보기">더보기 ${HI.more}</button></div><p class="ths-s">${esc(th.s)}${ks.length?` · ${ks.length}곳`:''}</p>
<div class="pps">${FIX[th.id]?FIX[th.id].map(f=>fixCard(th,f)).join(''):(ks.length?ks.slice(0,3).map(k=>thCard(th,k)).join(''):'<div class="pp sk"></div><div class="pp sk"></div><div class="pp sk"></div>')}</div></section>`};
const home=()=>{const hs=HS[0],on=wrOn()&&!S.hedit;   // v1.5 웨이팅 전(또는 수정 중)에는 히어로에서 바로 입력 (M1~M3)
 if(!on)return frame(`<section class="hero2 hx-wrap" aria-label="웨이팅 입력">${heroIn()}</section>
${wrOn()?'':prevSec()+thPick()}`);
 const copy=on   // v1.0 2안: 크게 보이는 주인공 = 남은 시간 · 등록 시각 → 입장 예정 시각 진행 막대
  ?wrHero()
  :`<div class="h2-copy"><p class="h2-tag" data-hs="t">${hs.t}</p><h2 class="h2-h">웨이팅,<br>이제 <em>0차</em>로.</h2><p class="h2-s" data-hs="s">${hs.s}</p></div>`;
 const cta=on
  ?(crsOn()?'':`<button class="cta3" data-go="${S.active?(S.sel.length?'prog':'map'):'map'}"><span>나만의 코스 만들러 가기</span>${HI.arrow}</button>`)   // v1.9 코스 진행 중이면 버튼 대신 히어로에 코스
  :`<button class="cta2" data-go="reg"><span class="cta2-ic">${HI.clock}</span><span class="cta2-bar" aria-hidden="true"></span><span class="cta2-t">웨이팅 정보 등록하기</span><span class="cta2-go" aria-hidden="true">${HI.arrow}</span></button>`;
 return frame(`<section class="hero2${on?' wh-on':''}" aria-label="${on?'나의 웨이팅':'0차 소개'}">
${on?'':`<div class="h2-art">${SWATCH}</div>`}
${copy}
${cta}
</section>
${on?rcHome()+nearSec():prevSec()+thPick()}`)};
/* ---------- v1.5 홈 히어로 = 웨이팅 입력 (M1 기본 · M2 입력 중 · M3 장소 고른 뒤) ---------- */
const RECK='0cha:recent';
const recents=()=>{try{const v=JSON.parse(localStorage.getItem(RECK));return Array.isArray(v)?v.filter(r=>r&&typeof r.n=='string'&&Number.isFinite(r.lat)&&Number.isFinite(r.lng)).slice(0,3):[]}catch(e){return []}};
const delRecent=i=>{try{const l=recents();l.splice(i,1);localStorage.setItem(RECK,JSON.stringify(l))}catch(e){}};
const addRecent=r=>{try{const l=[{n:r.n,lat:r.lat,lng:r.lng},...recents().filter(x=>x.n!==r.n)].slice(0,3);localStorage.setItem(RECK,JSON.stringify(l))}catch(e){}};
const HWAIT=[30,60,90,120];
const hxStep=a=>`<ol class="hx-st" aria-label="진행 단계">${['장소','대기시간','다녀올 곳'].map((t,i)=>`<li class="${i<a?'dn':i==a?'on':''}"${i==a?' aria-current="step"':''}><i>${i<a?'✓':i+1}</i>${t}</li>`).join('<li class="ln" aria-hidden="true"></li>')}</ol>`;
const LOCI2='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>';
const heroIn=()=>`<div class="hx"><p class="hx-tag">줄 서는 시간도 내 시간으로</p><h2 class="hx-h">웨이팅, <br>이제 <em>0차</em>로.</h2>
<button class="hx-open" data-rsh="1">${HI.clock}<span>웨이팅 등록하기</span><i aria-hidden="true">${HI.arrow}</i></button><p class="hx-hint">장소와 대기시간만 입력하면 끝나요</p></div>`;
// v1.6 웨이팅 등록 시트: 장소 검색(현재 위치 · 최근) → 대기시간 −/+ 또는 직접 입력 → 다녀올 곳 찾기
const RSH_ON=['home','rc','rd','confirm'];   // 웨이팅 등록 시트를 띄우는 화면 (코스 화면에서 편집·따라가기를 누르면 그 화면 위로 올라옴)
const CPSI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6z" fill="currentColor"/></svg>';   // 나침반 (현재 위치)
const rgsHr=()=>S.wait>=60?fm(S.wait):'';   // 대기시간 입력 밑줄 아래 작은 글씨 (120분 → 2시간)
const regHere=()=>{S.rpendFrom=S.i;if(S.user&&['rc','rd'].includes(S.i)){S.rsh=true;S.rshNew=true;S.hfocus=!S.hpick}else S.i='reg'};
const regSheet=()=>{if(!S.rsh||!RSH_ON.includes(S.i))return '';const ed=S.hedit&&wrOn(),rc=recents(),av=S.hpick?avail(true):0;
 const place=S.hpick
  ?`<div class="hx-pk">${UI.pin}<b>${esc(S.rest)}</b><button class="hx-x" data-hpx="1" aria-label="웨이팅 장소 다시 고르기">${UI.x}</button></div>`
  :`<form class="hx-f" role="search" onsubmit="return false"><label class="hx-in">${UI.search}<span class="vh">웨이팅 장소 검색</span><input id="wq" type="search" enterkeyhint="search" placeholder="식당 이름을 검색하세요" value="${esc(S.wq)}" autocomplete="off"></label><button type="button" class="hx-sb hx-cps" data-hgeo="1" aria-label="현재 위치로 설정">${UI.me}</button></form>
<div class="sgbox hx-sg" id="sgbox" aria-live="polite">${sgHtml()}</div>
${rc.length?`<div class="hx-rh"><p class="hx-rt">최근 본 공간</p><button class="hx-ra" data-hrecall="1">전체 삭제</button></div>`:''}<div class="hx-qk">${rc.map((r,i)=>`<span class="hx-rc"><button class="hx-c" data-hrec="${i}">${esc(r.n)}</button><button class="hx-rx" data-hrecx="${i}" aria-label="최근 검색 ${esc(r.n)} 삭제">${UI.x}</button></span>`).join('')}</div>`;   // v2.0 최근 장소 옆 x로 삭제
 const an=S.rshNew;S.rshNew=false;
 return `<div class="rs rgs${an?'':' still'}" role="dialog" aria-modal="true" aria-labelledby="rgsh"><button class="rs-bg" data-rshx="1" aria-label="닫기"></button><div class="rs-p rgs-p"><span class="rgs-hd" aria-hidden="true"></span>
<h3 id="rgsh">${ed?'웨이팅 정보 수정':'웨이팅 등록'}</h3>
<p class="rgs-l">어디서 기다려요?</p>${place}
${S.hpick?`<div class="rgs-tw${S.rgsT?'':' grow'}">${(S.rgsT=1,'')}<p class="rgs-l">얼마나 기다려요?</p>
<div class="rgs-w"><button data-adj="-5" ${S.wait<=10?'disabled':''} aria-label="5분 줄이기">${UI.minus}</button><label class="rgs-v"><span class="vh">대기시간(분)</span><span class="rgs-in"><input id="wmin" type="number" inputmode="numeric" min="10" max="300" step="1" value="${S.wait}"><small class="rgs-hr" id="rgshr" aria-live="polite">${rgsHr()}</small></span><span class="rgs-u">분</span></label><button data-adj="5" ${S.wait>=300?'disabled':''} aria-label="5분 늘리기">${UI.plus}</button></div>
<p class="rgs-eta" id="rgseta">${rgsEta(av)}</p></div>`:(S.rgsT=0,'')}
<button class="btn rgs-go" data-hreg="1" ${S.hpick?'':'disabled'}>${S.hpick?(ed?'수정 완료':S.rpendAct==='start'?'코스 시작하기':'다녀올 곳 찾기'):'웨이팅 장소를 먼저 골라주세요'}</button>${ed?'<button class="hx-cx" data-hcancel="1">수정 취소</button>':''}</div></div>`};
const rgsEta=av=>`<b>${ampm(base()+S.wait)}</b> 대기 완료 예정${S.hpick?(av?` · 다녀올 수 있는 곳 <b>${av}곳</b>`:' · 시간을 조금 늘려보세요'):''}`;
// A 홈: 웨이팅 장소 주변에서 대기시간 안에 다녀올 수 있는 곳 (가까운 순 · 주제 구분 없음)
const nearKeys=()=>{const w=S.wr.w;return P.map((p,k)=>k).filter(k=>dkm(S.loc,P[k])<=3).map(k=>[k,ttx(k)]).filter(([k,t])=>t*2+dstay(w)<=w-BUF).sort((a,b)=>a[1]-b[1]).slice(0,12)};
const nearCard=([k,t])=>{const p=P[k],fv=S.favs.includes(k),im=pimg(k);
 return `<div class="pp"><button class="pp-b" data-hpl="${k}" aria-label="${esc(p.n)} · 도보 ${t}분 · 지도에서 보기"><span class="pp-ph" style="--c:${CC[p.c]||'#4169E1'}">${ico(p.c)}</span>${im?`<img class="pp-img" src="images/${im}.jpg" alt="" loading="lazy" onerror="this.remove()">`:''}<span class="pp-tx"><b>${esc(p.n)}</b><span>${esc(p.c)} · 도보 ${t}분</span></span></button><button class="pp-hb${fv?' on':''}" data-fav="${k}" aria-pressed="${fv}" aria-label="${esc(p.n)} 관심 공간 ${fv?'해제':'저장'}">${HI.heart(fv)}</button></div>`};
/* ---------- v1.0 홈 개선 ---------- */
// 주변 장소 전체: 대기 w분 안에 왕복 + 머물 수 있는 곳 (가까운 순). 최대 머무는 시간 = 대기 − 복귀 여유 − 왕복
const nearAll=w=>P.length?P.map((p,k)=>k).filter(k=>dkm(S.loc,P[k])<=3).map(k=>[k,ttx(k)]).filter(([k,t])=>t*2+dstay(w)<=w-BUF).sort((a,b)=>a[1]-b[1]):[];
const stayMax=(t,w)=>w-BUF-t*2;
const opTag=k=>{const o=isOpen(k);return o===true?' <span class="nr-op">· 영업중</span>':o===false?' <span class="nr-cl">· 영업 전·후</span>':''};
const nrRow=([k,t],w,act)=>{const p=P[k];
 const op=act&&S.hfoc===k;return `<div class="lrw${op?' f':''}"><div class="lr2"><button class="lrn" ${act?`data-hfoc="${k}" aria-expanded="${op}"`:'data-go="reg"'} aria-label="${esc(p.n)} · ${act?(op?'설명 접기':'설명 보기'):'웨이팅 등록하고 다녀오기'}">${cic(p.c)}<span class="tx"><b>${esc(p.n)}</b><span class="sub nr-m">${esc(p.c)} · 왕복 ${t*2}분${act?'':` · 최대 ${stayMax(t,w)}분 머물러요`}${opTag(k)}</span></span></button>${act?`<button class="nr-fav${S.favs.includes(k)?' on':''}" data-fav="${k}" aria-pressed="${S.favs.includes(k)}" aria-label="${esc(p.n)} 관심 공간 ${S.favs.includes(k)?'해제':'저장'}">${HI.heart(S.favs.includes(k))}</button><button class="addp${S.sel.includes(k)?' on':''}" data-hadd="${k}" aria-label="${esc(p.n)} 담고 지도에서 보기">${S.sel.includes(k)?'담음':'담기'}</button>`:''}</div>${op?dtl(k,{noRoute:true}):''}</div>`};
// 종류별로 섞어서 고르기: 종류마다 가까운 곳부터 per곳씩, 영업중인 곳 먼저
const mixCats=(l,per,max)=>{const by={};l.slice().sort((a,b)=>(isOpen(b[0])===true)-(isOpen(a[0])===true)||a[1]-b[1]).forEach(x=>{const c=P[x[0]].c;(by[c]=by[c]||[]).push(x)});
 const out=[];for(let i=0;i<per;i++)Object.values(by).sort((a,b)=>a[0][1]-b[0][1]).forEach(g=>{if(g[i]&&out.length<max)out.push(g[i])});return out};
const areaNm=()=>S.locMode==='geo'&&!S.hpick?'지금 위치':(S.area&&S.area!=='선택한 위치'?S.area:'지금 위치');
// A 웨이팅 전: '○○동에서 1시간 기다린다면?' 미리보기 3곳 (종류가 겹치지 않게)
const prevSec=()=>{const w=60,l=nearAll(w),pick=mixCats(l,1,3);
 return `<section class="nr" aria-label="1시간 기다린다면 다녀올 수 있는 곳"><h3 class="nr-h">${esc(areaNm())}에서 1시간 기다린다면?</h3>
<div class="lcard nr-card">${!P.length?'<div class="nr-sk"></div>':pick.length?pick.map(x=>nrRow(x,w,false)).join(''):'<p class="sub c nr-emp">주변에 다녀올 수 있는 곳을 찾지 못했어요.</p>'}</div></section>`};
// A 웨이팅 전: 주제 5개를 칩으로 바꾸는 한 블록
const thPick=()=>{const th=THEMES.find(t=>t.id===S.hth)||THEMES[0],ks=thKeys(th);
 return `<section class="ths nr" aria-label="취향대로 골라보기"><h3 class="nr-h">취향대로 골라보기</h3>
<div class="nr-chips" role="tablist" aria-label="주제">${THEMES.map(t=>`<button role="tab" class="mchip${t.id===th.id?' on':''}" aria-selected="${t.id===th.id}" data-hth="${t.id}">${esc(t.t)}</button>`).join('')}</div>
<p class="nr-s">${esc(th.s)}${ks.length?` · ${ks.length}곳`:''}</p>
<div class="pps">${FIX[th.id]?FIX[th.id].map(f=>fixCard(th,f)).join(''):(ks.length?ks.slice(0,3).map(k=>thCard(th,k)).join(''):'<div class="pp sk"></div><div class="pp sk"></div><div class="pp sk"></div>')}</div>
<button class="nr-all" data-theme="${th.id}">지도에서 ${ks.length?ks.length+'곳 ':''}모두 보기</button></section>`};
// B 웨이팅 후: '○○ 주변에서 이런 곳이 인기예요!' · 종류 칩 · 리스트 행(왕복 · 최대 머무는 시간 · 영업중 · 담기)
// v1.0 웨이팅 중 히어로: '1시간 45분 남았어요' + 진행 막대 (1분마다 갱신)
const ampm2=ms=>{const d=new Date(ms),h=d.getHours(),m=d.getMinutes();return `${h<12?'오전':'오후'} ${h%12||12}:${String(m).padStart(2,'0')}`};
const wrLeftTxt=()=>{const l=Math.max(0,wrLeft()),h=Math.floor(l/60),m=l%60;return h?`<span>${h}시간 ${m}분</span>`:`<span>${m}분</span>`};
const hm12=ms=>{const d=new Date(ms);return `${d.getHours()%12||12}:${String(d.getMinutes()).padStart(2,'0')}`};
const wrPct=()=>Math.min(100,Math.max(0,(Date.now()-S.wr.at)/(S.wr.w*60000)*100));
const PENI='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
/* ---------- v1.9 코스 진행 중 홈 히어로 (T2): 대기 막대 = 코스 막대 · 막대 위 사람이 지금 위치 · 아래 장소명 · 머무는 시간 ---------- */
const crsOn=()=>S.active&&S.sel.length>0&&S.start;
const WHMAN='<svg viewBox="-14 -120 28 124" width="28" height="42" aria-hidden="true"><rect x="-3" y="-52" width="10" height="48" rx="5" fill="#16234A"/><rect x="-8" y="-52" width="10" height="48" rx="5" fill="#1F2D5B"/><path d="M-14 0v-2q0-4 4-4h12v6z" fill="#141B33"/><rect x="-13" y="-91" width="26" height="45" rx="11" fill="#4169E1"/><g transform="rotate(14 0 -84)"><rect x="-4.5" y="-86" width="9" height="36" rx="4.5" fill="#3556BA"/><circle cx="0" cy="-50" r="4.6" fill="#F4C7A1"/></g><rect x="-3.5" y="-98" width="7" height="9" rx="2" fill="#E2A982"/><circle cx="0" cy="-106" r="13" fill="#F4C7A1"/><circle cx="-13" cy="-104" r="2.6" fill="#F4C7A1"/><path d="M12 -103C15 -117 2 -124 -8 -119C-13 -116 -14 -111 -12 -109C-6 -112 1 -112 4 -106C5 -101 8 -98 12 -103z" fill="#2A1E1A"/><circle cx="-6" cy="-106" r="1.5" fill="#141B33"/></svg>';
const whSegs=()=>{const st=stages(),s0=Math.max(0,(S.start-S.wr.at)/60000),sum=st.reduce((a,x)=>a+x.m,0),T=Math.max(S.wr.w,s0+sum),out=[];
 if(s0>=1)out.push({m:s0,t:'pre'});
 st.forEach((x,j)=>{if(!x.m)return;const i=Math.floor(j/3);out.push(j%3==1?{m:x.m,t:'stay',c:colr(i),n:P[S.sel[i]].n}:{m:x.m,t:'walk'})});
 const r=T-s0-sum;if(r>=1)out.push({m:r,t:'rest'});return{out,T}};
// 장소명 · 머무는 시간: 각 구간 가운데 아래에 (이웃 글씨와 안 겹치게 폭 제한)
const whLabels=(out,T)=>{let acc=0;const L=[];out.forEach(s=>{const c=(acc+s.m/2)/T*100;acc+=s.m;if(s.t=='stay'||s.t=='rest')L.push({c,s})});
 L.forEach((x,i)=>{const pv=i?x.c-L[i-1].c:x.c*2,nx=i<L.length-1?L[i+1].c-x.c:(100-x.c)*2;x.w=Math.max(8,Math.min(pv,nx,60))});
 const row=(cls,f)=>`<div class="whc-row ${cls}" aria-hidden="true">${L.map(x=>`<span style="left:${x.c.toFixed(1)}%;width:${x.w.toFixed(1)}%${f(x.s)[1]?';color:'+f(x.s)[1]:''}">${f(x.s)[0]}</span>`).join('')}</div>`;
 return row('whc-nm',s=>[s.t=='stay'?esc(s.n):'여유',''])+row('whc-du',s=>[s.t=='stay'?s.m+'분':fm(Math.round(s.m)),s.c||''])};
const whBar=()=>{const{out,T}=whSegs(),pct=Math.min(100,Math.max(0,(Date.now()-S.wr.at)/60000/T*100)),fx=s=>`flex:${s.m.toFixed(2)} 1 0`;
 return `<div class="whc" data-cd="whc"><div class="whc-bar" role="img" aria-label="코스 진행 · ${esc(out.filter(s=>s.t=='stay').map(s=>s.n+' '+s.m+'분').join(', '))}${out.some(s=>s.t=='rest')?' · 여유 '+fm(Math.round(out.find(s=>s.t=='rest').m)):''}">${out.map(s=>`<i class="whc-s ${s.t}" style="${fx(s)}${s.c?';background:'+s.c:''}"></i>`).join('')}<span class="whc-man" style="left:${pct.toFixed(1)}%" aria-hidden="true">${WHMAN}</span></div>
${whLabels(out,T)}</div></div>`};
const whCard=()=>{const s=stNow(),stay=s.p==1;   // v2.0 V2: 왼쪽 상태 아이콘 · 가운데 장소 · 오른쪽 남은 분 크게
 const[t,k,big,unit]=s.p==1?[P[s.k].n,`머무는 중 · ${s.endAt} 출발`,s.left,'더 머물기']:s.p==0?[P[s.k].n,`이동 중 · ${s.endAt} 도착`,s.left,'뒤 도착']:s.p==2?[S.wr.n,`복귀 이동 중 · ${s.endAt} 도착`,s.left,'뒤 도착']:['코스를 모두 마쳤어요','웨이팅 장소로 돌아가세요',0,''];
 const n=big>=60?[Math.floor(big/60)+'<small>시간</small>'+(big%60?' '+big%60+'<small>분</small>':'')]:[big+'<small>분</small>'];
 return `<div class="whc-card whc2" data-cd="whcard" role="status"><span class="whc2-ic"${stay?` style="--c:${CC[P[s.k].c]||'#4169E1'}"`:''} aria-hidden="true">${stay?ico(P[s.k].c):MPWALK}</span><span class="whc2-tx"><span>${esc(k)}</span><b>${esc(t)}</b></span>${s.p<3?`<span class="whc2-n"><b>${n[0]}</b><span>${unit}</span></span>`:''}</div>`};
const wrHero=()=>`<div class="h2-copy wh"><div class="wh-r"><p class="wh-k">${UI.pin}<span>${esc(S.wr.n)}</span>에서 웨이팅 중</p>${crsOn()?`<button class="wh-ed2" data-hedc="1" aria-label="진행 중인 코스 수정">${PENI}수정</button>`:`<button class="wh-ed2" data-go="reg" aria-label="웨이팅 정보 수정">${PENI}수정</button>`}</div><h2 class="wh-h" data-wh="t">${wrLeftTxt()} <small class="wh-u">남았어요</small></h2>
${crsOn()?whBar():`<div class="wh-bar" role="progressbar" aria-label="대기 진행" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(wrPct())}"><i data-wh="b" style="width:${wrPct().toFixed(1)}%"></i><b data-wh="d" style="left:${wrPct().toFixed(1)}%"></b></div>`}
<div class="wh-tm"><span>${hm12(S.wr.at)} 등록</span><span><b>${hm12(S.wr.at+S.wr.w*60000)}</b> 입장 예정</span></div>${crsOn()?whCard():''}</div>`;
setInterval(()=>{if(S.i!=='home'||!S.wr||!wrOn())return;const t=document.querySelector('[data-wh="t"]');if(!t)return;t.innerHTML=wrLeftTxt()+' <small class="wh-u">남았어요</small>';const p=wrPct().toFixed(1)+'%',b=document.querySelector('[data-wh="b"]'),d=document.querySelector('[data-wh="d"]');if(b)b.style.width=p;if(d)d.style.left=p;const n=document.querySelector('[data-wh="n"]');if(n){n.style.left=p;n.style.transform='translateX(-'+p+')';n.textContent='지금 '+hm12(Date.now())}},20000);
// v1.6 홈 추천 코스 캐러셀: 5초마다 다음 코스로 (손으로 넘기면 잠시 멈춤 · 끝에서 처음으로)
const RHC={t:0};
function rhcIdx(el){const w=el.firstElementChild?el.firstElementChild.offsetWidth+12:1;return Math.round(el.scrollLeft/w)}
function rhcDots(el){const i=rhcIdx(el),d=el.parentNode.querySelectorAll('.rhc-dots button');d.forEach((x,j)=>{x.classList.toggle('on',j===i);x.setAttribute('aria-current',j===i?'true':'false')})}
document.addEventListener('scroll',e=>{const el=e.target;if(el&&el.id==='rhc')rhcDots(el)},true);
['pointerdown','touchstart','wheel'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('#rhc'))RHC.t=Date.now()},{passive:true}));
const rhcGo=(el,i)=>{const c=el.children[i];if(c)el.scrollTo({left:c.offsetLeft-el.offsetLeft-(el.clientWidth-c.offsetWidth)/2,behavior:'smooth'})};
setInterval(()=>{const el=document.getElementById('rhc');if(!el||el.children.length<2||Date.now()-RHC.t<4500||document.hidden)return;
 rhcGo(el,(rhcIdx(el)+1)%el.children.length)},5000);
// v1.8 홈 '취향대로 골라보기' 주제 칩: 마우스로 끌어도 옆으로 밀림 (터치는 원래대로 손가락으로 밀기)
{let g=null,eat=false;
 document.addEventListener('pointerdown',e=>{const r=e.pointerType==='mouse'&&e.button===0&&e.target.closest&&e.target.closest('.nr-chips');if(!r)return;g={r,x:e.clientX,sl:r.scrollLeft,mv:false}});
 document.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x;if(!g.mv&&Math.abs(dx)>5){g.mv=true;g.r.classList.add('drag')}if(g.mv){g.r.scrollLeft=g.sl-dx;e.preventDefault()}});
 const up=()=>{if(!g)return;if(g.mv){eat=true;setTimeout(()=>eat=false,0)}g.r.classList.remove('drag');g=null};
 document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
 document.addEventListener('click',e=>{if(eat&&e.target.closest&&e.target.closest('.nr-chips')){e.stopPropagation();e.preventDefault();eat=false}},true)}   // 끌고 놓았을 때는 칩이 눌리지 않게
// B 웨이팅 후: 코스 탭 추천 코스 중 웨이팅 장소 주변 + 남은 시간 안에 다녀올 수 있는 것만 (최대 2개)
const wrLeft=()=>Math.floor((S.wr.at+S.wr.w*60000-Date.now())/60000);   // 대기 완료까지 남은 분
const rcHome=()=>{if(!P.length)return '';const left=wrLeft(),l=rcSorted().filter(c=>c.sel.every(k=>P[k])&&rtot(c)<=left-BUF),vis=l.slice(0,8);
 const card=c=>{const tot=rtot(c),spare=left-tot,n=c.sel.length;   // 홈2 노선도형: 장소 색 점(번호)과 선으로 1→2→3 연결, 마지막은 점선으로 '복귀'
  const st=k=>{const v=c.stay[k]??dstay();return v?v+'분':'잠깐 들르기'};
  return `<div class="rh rh2"><button class="rh-h" data-rcid="${c.id}" aria-label="${esc(c.t)} 자세히 보기"><b>${c.shared?`<span class="rcf-shd">${c.by?esc(c.by)+' 님 공유':'공유'}</span>`:''}${esc(c.t)}</b><span class="rh-tt">${fm(tot)}</span></button>
${rtBar(c,tot)}
<div class="rh-b rh2-b"><button class="btn g" data-rpre="${c.id}" data-redit="1">편집</button><button class="btn" data-rpre="${c.id}" data-rgo="1">코스 따라가기 · 여유 ${fm(spare)}</button></div></div>`};
 return `<section class="nr" aria-label="바로 따라갈 수 있는 코스"><h3 class="nr-h">바로 따라갈 수 있는 코스</h3><p class="nr-s">코스 탭 추천 중 남은 시간 안에 다녀올 수 있는 코스예요</p>
${vis.length?`<div class="rhc" id="rhc" aria-roledescription="캐러셀">${vis.map(c=>rcCard(c)).join('')}</div>${vis.length>1?`<div class="rhc-dots" role="group" aria-label="코스 넘기기">${vis.map((_,i)=>`<button class="${i?'':'on'}" data-rhcd="${i}" aria-label="${i+1}번째 코스 보기" aria-current="${i?'false':'true'}"></button>`).join('')}</div>`:''}`+(l.length>8?`<button class="nr-link" data-go="rc">다른 추천 코스 ${l.length-8}개 더 보기 ${UI.chev}</button>`:''):`<div class="box sub c rh-emp">${esc(S.wr.n)} 주변에 남은 시간 안에 다녀올 수 있는<br>만들어진 코스가 없어요.<br>아래에서 직접 골라 담아보세요.</div>`}</section>`};
const nearSec=()=>{const w=Math.max(0,wrLeft()),l=nearAll(w).filter(([k])=>isOpen(k)===true),cats=[...new Set(l.map(x=>P[x[0]].c))],cat=cats.includes(S.ncat)?S.ncat:'all';
 const pick=cat==='all'?mixCats(l,2,8):l.filter(x=>P[x[0]].c===cat).slice(0,6);
 return `<section class="nr" aria-label="주변 인기 장소"><h3 class="nr-h">지금 내 주변의 인기 장소를 모아봤어요!</h3><p class="nr-s"><b>${esc(S.wr.n)}</b> 근처에서 영업 중인 장소예요.</p>
${l.length?`<div class="nr-chips" role="tablist" aria-label="종류"><button role="tab" class="mchip${cat==='all'?' on':''}" aria-selected="${cat==='all'}" data-ncat="all">전체 ${l.length}</button>${cats.map(c=>`<button role="tab" class="mchip${cat===c?' on':''}" aria-selected="${cat===c}" data-ncat="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
<div class="lcard nr-card">${!P.length?'<div class="nr-sk"></div>':pick.length?pick.map(x=>nrRow(x,w,true)).join('')+`<button class="nr-more" data-go="map">지도에서 ${l.length}곳 모두 보기 ${UI.chev}</button>`:'<p class="sub c nr-emp">지금 영업중이면서 대기시간 안에 다녀올 수 있는 곳이 없어요.</p>'}</div></section>`};

/* ---------- 등록 ---------- */
/* ---------- 카카오지도 공통 ---------- */
const kOK=()=>!!(window.kakao&&kakao.maps);
let kLoaded=false;
function kLoad(cb){if(!kOK())return false;if(kLoaded){cb();return true}kakao.maps.load(()=>{kLoaded=true;cb()});return true}   // autoload=false 라서 load() 안에서 지도를 만든다
const kLL=(lat,lng)=>new kakao.maps.LatLng(lat,lng);
const kFail=ph=>{ph.innerHTML='<div class="hint">지도를 불러오지 못했어요.<br>인터넷 연결과 카카오 앱키·도메인 등록을 확인해주세요.</div>'};

const nearSeoul=()=>dkm(S.loc,{lat:37.5665,lng:126.978})<35;

/* ---------- 웨이팅 장소 검색 (카카오 장소 검색) ---------- */
// 입력하는 동안 관련 장소 목록이 뜨고, 엔터(검색)를 누르면 검색 결과 목록이 떠요. 목록에서 장소를 눌러 바로 선택
const PL={svc:null,t:null,seq:0};
function kSearch(q,size,cb){
 const sv=kakao.maps.services;if(!sv){cb(null);return}
 PL.svc=PL.svc||new sv.Places();
 PL.svc.keywordSearch(q,(d,st)=>{
  if(st===sv.Status.OK)cb(d.filter(x=>/^서울/.test(String(x.address_name||x.road_address_name||'').trim())).slice(0,size).map(x=>({n:x.place_name,addr:x.road_address_name||x.address_name||'',cat:String(x.category_name||'').split(' > ').slice(-1)[0],lat:+x.y,lng:+x.x})));   // 서울시 안의 장소만
  else if(st===sv.Status.ZERO_RESULT)cb([]);else cb(null)},{size:15,location:kLL(S.loc.lat,S.loc.lng)})}
const SG_ERR='<p class="sub err">장소 검색을 불러오지 못했어요.<br>카카오 앱키·도메인 등록과 장소 검색(services) 사용 설정을 확인해주세요.</p>';
// v18: 흰 카드 목록 — 이름(굵게) / 분류 | 주소 / 오른쪽 >
const sgList=(h,l,w)=>`<div class="sg" role="group" aria-label="${esc(h)}"><ul>${l.map((r,i)=>`<li><button class="sgb" data-pick="${w}:${i}" aria-label="${esc(r.n)} 웨이팅 장소로 선택"><span class="sgt"><b>${esc(r.n)}</b><span class="sub">${r.cat?`${esc(r.cat)}<i aria-hidden="true">|</i>`:''}${esc(r.addr)}</span></span>${UI.chev}</button></li>`).join('')}</ul><button class="sg-loc" data-hgeo="1">${LOCI2}현재 위치를 웨이팅 장소로</button></div>`;
const sgHtml=()=>{
 if(S.rstat=='ok')return sgList(`검색 결과 ${S.res.length}곳`,S.res,'r');
 if(S.rstat=='none')return '<p class="sub sgi">검색 결과가 없어요. 다른 이름으로 검색해보세요</p>';
 if(S.rstat=='err')return SG_ERR;
 if(!S.wq.trim())return '';
 if(S.sgst=='err')return SG_ERR;
 if(S.sgst=='none')return '<p class="sub sgi">관련 장소가 없어요</p>';
 if(!S.sugg.length)return '';
 return sgList('관련 장소',S.sugg,'s')};
const paintSg=()=>{const el=document.getElementById('sgbox');if(el)el.innerHTML=sgHtml()};
function clearRes(){S.res=[];S.rstat=''}
function suggest(){   // 입력 중: 관련 장소 목록 (0.25초 쉬었다가 검색)
 clearTimeout(PL.t);const q=S.wq.trim();
 if(!q){PL.seq++;S.sugg=[];S.sgst='';paintSg();return}
 PL.t=setTimeout(()=>{const my=++PL.seq;
  const fail=()=>{S.sugg=[];S.sgst='err';paintSg()};
  if(!kLoad(()=>kSearch(q,6,r=>{if(my!==PL.seq)return;if(r==null){fail();return}S.sugg=r;S.sgst=r.length?'ok':'none';paintSg()})))fail()},250)}
function runSearch(){   // 엔터: 검색 결과 목록
 const q=S.wq.trim();if(!q||S.active)return;
 clearTimeout(PL.t);const my=++PL.seq;S.sugg=[];S.sgst='';
 const fail=()=>{S.res=[];S.rstat='err';paintSg()};
 if(!kLoad(()=>kSearch(q,15,r=>{if(my!==PL.seq)return;if(r==null){fail();return}S.res=r;S.rstat=r.length?'ok':'none';paintSg()})))fail();
 const i=document.getElementById('wq');if(i)i.blur()}   // 키패드를 내려 목록이 보이게

/* ---------- 웨이팅 장소 + 대기시간 (한 페이지) ---------- */
// 대기시간 입력 카드: 시계 아이콘 · −/+ 원형 버튼 · 빠른 선택(10분~3시간)
const WCHIPS=[10,30,60,120,180];
const regWait=()=>`<div class="wcard" role="group" aria-label="예상 대기 시간 입력"><span class="wc-ic" aria-hidden="true">${UI.clock.replace(/width="18" height="18"/,'width="46" height="46"')}<i>${UI.sparkle}</i></span><p class="wc-q">예상 대기 시간을 입력해주세요</p>
<div class="wc-stp"><button class="wc-b" data-adj="-5" ${S.wait<=10?'disabled':''} aria-label="5분 줄이기">${UI.minus}</button><div class="wc-v" aria-live="polite">${fm(S.wait)}</div><button class="wc-b" data-adj="5" ${S.wait>=300?'disabled':''} aria-label="5분 늘리기">${UI.plus}</button></div>
<div class="wc-chips">${WCHIPS.map(m=>`<button class="${S.wait==m?'on':''}" data-wait="${m}" aria-pressed="${S.wait==m}">${fm(m)}</button>`).join('')}</div></div>`;
const reg=()=>{const pk=S.picked||S.active,av=avail(true),q=!S.active&&(!S.picked||S.wsrch);   // q: 선택한 장소 카드가 검색창
 const place=q
  ?`<div class="selp selp-q" id="waitsec"><span class="selp-k">선택한 장소</span>${S.picked?'<button class="selp-cx" data-repickx="1">취소</button>':''}<label class="selp-in">${UI.search}<input id="wq" type="search" enterkeyhint="search" placeholder="웨이팅 중인 장소를 검색해주세요" value="${esc(S.wq)}" autocomplete="off" aria-label="웨이팅 장소 검색"><button class="clr" data-wqclr="1" aria-label="검색어 지우기">${UI.x}</button></label></div>
<div class="sgbox" id="sgbox" aria-live="polite">${sgHtml()}</div>`
  :`<button class="selp" id="waitsec" data-repick="1" ${S.active?'disabled':''} aria-label="선택한 장소 ${esc(S.rest)}${S.active?'':' · 눌러서 다른 장소 검색하기'}"><span class="selp-k">선택한 장소</span><b class="selp-n">${esc(S.rest)}</b>${S.active?'':UI.chev}</button>`;
 const body=`${S.active?ttl('웨이팅 정보','주의','진행 중인 웨이팅이라 장소는 바꿀 수 없어요. 대기시간만 조정할 수 있고, 남은 시간이 새로 계산돼요.'):ttl('웨이팅 정보','안내','선택한 장소를 누르면 바로 다른 장소를 검색할 수 있어요. 식당에서 안내받은 예상 대기 시간을 입력해주세요.')}
${place}
<h3 class="sec3">대기시간 입력</h3>
${regWait()}
<h3 class="sec3 lt">예상 대기 시간 안내</h3>
<div class="eta" aria-live="polite"><span class="eta-ic">${UI.cal}</span><span class="eta-bar" aria-hidden="true"></span><span class="eta-tx"><b>${ampm(base()+S.wait)}</b><span>대기 완료 예정이에요 !</span></span></div>
${pk?`<p class="rg-av${av?'':' err'}">${av?`${esc(S.area)} 기준 반경 약 ${radTxt()} 안에서 다녀올 수 있는 곳 <b>${av}곳</b>`:'대기시간이 짧아 다녀올 수 있는 곳이 없어요. 시간을 늘려보세요.'}</p>`:''}
${!nearSeoul()?'<p class="sub err c mt">서울 밖이에요. 지금은 서울 지역 장소만 있어요.</p>':''}`;
 const foot=pk?`<button class="btn" data-wreg="1">${S.active?'적용하고 돌아가기':'등록하기'}</button>`:'<button class="btn" disabled>웨이팅 장소를 먼저 선택해주세요</button>';
 return frame(body,foot)};

/* ---------- 지도 ---------- */
// 카카오 지도 화면: 지도에 보이는 범위의 장소를 모두 핀으로 그린다 (원 없음). 핀 모양은 웨이팅 장소 선택 핀과 같은 물방울
const KM={el:null,map:null,ov:[],line:null,key:'',vb:null,t:null};
let panNext=false;
const mkey=()=>S.loc.lat+','+S.loc.lng+'|'+bud();
const PIN='<svg viewBox="0 0 30 42" aria-hidden="true"><path class="bd" d="M15 1.2C7.4 1.2 1.2 7.3 1.2 14.9c0 10.2 13.8 25.9 13.8 25.9s13.8-15.7 13.8-25.9C28.8 7.3 22.6 1.2 15 1.2z"/><path class="hl" d="M6.2 11.5C7.4 6.9 11 4.4 15 4.4"/><circle class="in" cx="15" cy="15" r="9.6"/></svg>';
function kpin(k){
 const p=P[k],th=isTheme(),i=th?-1:S.sel.indexOf(k),on=i>=0,ok=th||on||fit(k),b=document.createElement('button');   // 주제 지도: 모든 핀 카테고리 색
 // v18.3: 다녀올 수 있는 곳(왕복 도보 4.5km/h + 체류 + 복귀 여유 ≤ 남은 대기시간) = 카테고리 색 / 못 다녀오는 곳 = 작고 흐린 회색 핀
 b.className='kp '+(on?'on':ok?'in':'out')+(S.focus===k?' f':'')+(S.favs.includes(k)?' kfv':'');   // v21: 관심 공간 = 연핑크 핀
 if(on)b.style.setProperty('--pc',colr(i));else if(ok)b.style.setProperty('--pc',CC[p.c]||'#6B7A99');
 b.dataset.n=p.n;b.dataset.focus=k;
 b.setAttribute('aria-label',p.c+' '+p.n+' 도보 '+tt(k)+'분'+(on?' 담음':ok?'':' 시간 안에 다녀올 수 없음')+(S.favs.includes(k)?' 관심 공간':''));
 b.innerHTML=PIN+`<span class="pe">${ico(p.c)}</span>`+(on?`<i class="nb">${i+1}</i>`:'');
 b.addEventListener('click',e=>{e.stopPropagation();S.focus=S.focus===k?null:k;S.top=1;if(S.focus!=null&&S.sheetX!=='e')S.sheetX='e';draw()});   // 같은 핀을 다시 누르면 설명 닫기
 return b}
function kLayers(){
 if(!KM.map)return;
 KM.ov.forEach(o=>o.setMap(null));KM.ov=[];
 if(KM.line){KM.line.setMap(null);KM.line=null}
 const c=kLL(S.loc.lat,S.loc.lng);
 if(S.sel.length&&!isTheme()){
  KM.line=new kakao.maps.Polyline({path:[c,...S.sel.map(k=>kLL(P[k].lat,P[k].lng)),c],strokeWeight:3,strokeColor:'#222',strokeOpacity:.8,strokeStyle:'shortdash'});
  KM.line.setMap(KM.map)}
 const add=(el,pos,z,ya)=>{const o=new kakao.maps.CustomOverlay({position:pos,content:el,xAnchor:.5,yAnchor:ya??1,zIndex:z,clickable:true});o.setMap(KM.map);KM.ov.push(o)};   // 핀 끝(아래 가운데)이 좌표
 list().forEach(k=>add(kpin(k),kLL(P[k].lat,P[k].lng),S.focus===k?9:isTheme()?5:S.sel.includes(k)?7:fit(k)?5:3));
 const me=document.createElement('div');me.className='kme';me.innerHTML='<i></i>';me.setAttribute('role','img');me.setAttribute('aria-label','웨이팅 장소');   // v18: 웨이팅 장소 = 파란 점 + 퍼지는 원
 if(!isTheme())add(me,c,20,.5);   // 주제 지도에는 웨이팅 장소 점 없음
}
function readView(){if(!KM.map)return;const b=KM.map.getBounds(),a=b.getSouthWest(),z=b.getNorthEast();KM.vb={s:a.getLat(),w:a.getLng(),n:z.getLat(),e:z.getLng()}}
// 위치·대기시간이 바뀐 때: 반경(km)이 한눈에 들어오도록 확대/축소 (이후엔 사용자가 자유롭게 조절)
const WALK0=4.5*(30/60)/1.3;   // v1.0 처음 보이는 범위: 도보 편도 30분(왕복 1시간) 거리 ≈ 1.7km
function fitRadius(){const r=Math.min(RAD(),WALK0),dLat=r/111.32,dLng=r/(111.32*Math.cos(S.loc.lat*Math.PI/180));
 KM.map.setBounds(new kakao.maps.LatLngBounds(kLL(S.loc.lat-dLat,S.loc.lng-dLng),kLL(S.loc.lat+dLat,S.loc.lng+dLng)))}
// 지도 범위가 바뀌면(확대/축소/이동) 핀과 목록을 다시 계산. 입력창은 다시 그리지 않음
function refreshMap(){
 if(!document.getElementById('kmap'))return;
 kLayers();const sl=document.getElementById('sheetlist'),ct=document.getElementById('cnt');
 if(sl)sl.innerHTML=isTheme()?thSheet():sheetList();if(ct)ct.textContent=cntTxt();
}
function mountKakaoMap(){
 const ph0=document.getElementById('kmap');if(!ph0)return;
 if(!kLoad(()=>{
  const ph=document.getElementById('kmap');if(!ph)return;
  if(!KM.el){KM.el=document.createElement('div');KM.el.className='lmap'}
  ph.appendChild(KM.el);
  if(!KM.map){
   KM.map=new kakao.maps.Map(KM.el,{center:kLL(S.loc.lat,S.loc.lng),level:5});
   kakao.maps.event.addListener(KM.map,'idle',()=>{clearTimeout(KM.t);KM.t=setTimeout(()=>{if(!document.getElementById('kmap'))return;readView();refreshMap()},80)});
  }
  const keep=KM.map.getCenter();KM.map.relayout();KM.map.setCenter(keep);
  const mk=isTheme()?'theme:'+curTheme().id:mkey();
  if(KM.key!==mk){KM.key=mk;if(isTheme())fitTheme();else fitRadius()}
  readView();
  if(panNext&&S.focus!=null&&P[S.focus]){panNext=false;if(!inView(S.focus))KM.map.panTo(kLL(P[S.focus].lat,P[S.focus].lng))}   // 검색 결과가 화면 밖이면 그 장소로 이동
  refreshMap();
 }))kFail(ph0);
}
// 장소 상세 (행을 누르면 아래로 펼침): 주소 · 전화 · 운영/휴무(공휴일 포함) · 도보 시간(참고)
const vrow=(t,v)=>v?`<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`:'';
const dtl=(k,o)=>{o=o||{};const p=P[k],tel=safeTel(p.tel),fv=S.favs.includes(k),h=todayHrs(p),cl=p.c=='도서관'?p.closed:(p.closedTxt||''),ht=hoursText(p,h),sm=descLine(p);   // v18.2: 홈페이지 링크 삭제
 return `<div class="dti" role="region" aria-label="${esc(p.n)} 상세 정보">${sm?`<p class="dti-sum">${esc(sm)}</p>`:''}<dl class="inf"><div><dt>운영시간 안내</dt><dd>${ht?`<b>${esc(ht).split(' / ').join('<br>')}</b>`:''}${h.st&&!(ht&&h.st=='정보 없음')?`<span class="st ${h.c}">${esc(h.st)}</span>`:''}</dd></div>${vrow('기간',p.period)}${vrow('휴무',cl)}${vrow('이용요금',p.fee)}<div><dt>주소</dt><dd>${p.addr?esc(p.addr):'정보 없음'}</dd></div>${isTheme()?'':`<div><dt>도보</dt><dd>약 ${tt(k)}분</dd></div>`}<div><dt>전화</dt><dd>${tel?`<a href="tel:${tel}">${esc(p.tel)}</a>`:'정보 없음'}</dd></div>${vrow('교통',p.subway)}${vrow('알아두세요',p.important)}${vrow('편의시설',p.access)}</dl>${isTheme()||o.noRoute?'':`<div class="acts"><a class="lk" href="${esc(kakaoLink(k))}" target="_blank" rel="noopener noreferrer">길찾기</a></div>`}</div>`};
// v18.10 영업일 줄: 운영시간과 같은 내용(시간)이면 빼고 휴무만. 운영시간 정보가 없을 때 영업일에 시간이 있으면 운영시간 자리에 이미 표시됨
const hasTime=v=>/\d{1,2}\s*:\s*\d{2}/.test(String(v||''));
const nrm=v=>String(v||'').replace(/[\s~\-–·,/]/g,'');
const bizDup=(p,h)=>!!p.bizDays&&(hasTime(p.bizDays)||(h.t&&nrm(h.t).includes(nrm(p.bizDays))));
// v20 운영시간+영업일 한 줄로: 운영시간에 요일이 있으면 영업일은 빼고, 없으면 '영업일 · 시간'으로 합침
const hasDay=v=>/[월화수목금토일](요일|\s*[~\-–,·/])|매일|평일|주말|연중/.test(String(v||''));
const hoursText=(p,h)=>{const t=String(h.t||'').trim(),bd=String(p.bizDays||'').trim();if(!t)return bd;if(!bd||hasDay(t)||nrm(t).includes(nrm(bd))||nrm(bd).includes(nrm(t)))return t;return bd+' · '+t};
const bizRow=(p,h,cl)=>{const bd=bizDup(p,h)?'':p.bizDays;return bd?vrow('영업일',[bd,cl?'휴무 '+cl:''].filter(Boolean).join(' · ')):vrow('휴무',cl)};
// v18.1 소개 한 줄: 비짓서울 본문에 섞인 CSS 코드(.se-contents{…})를 지우고 첫 문장만. 한국어 소개가 없으면 분류 + 태그 단어로 한 줄 만듦
const SUMS={"카페|미나앤폴 (MINA & PAUL)": "한남동 FEZH 광장 앞, 반려견과 산책하다 들르기 좋은 야외석 카페예요.", "카페|우드코티지": "연희동 2층, 큰 창 너머 나무로 사계절을 감상하는 디저트 카페예요.", "카페|카페 뷰": "종묘 숲이 보이는 루프탑 카페 겸 바, 조용한 라운지형 공간이에요.", "카페|빌라커피바 (Villa Coffee Bar)": "해방촌 주택가의 루프탑 카페로, 서울 시내와 N서울타워가 한눈에 보여요.", "카페|카페 거실": "거실처럼 아늑하고 편안한 카페예요. 이용 시간은 최대 2시간이에요.", "카페|카페 포레스트": "불암산 나비정원 옆, 큰 창으로 숲과 화원을 바라보는 힐링 카페예요.", "카페|제비다방": "상수동의 공연·전시 문화공간 카페로, 공연은 무료입장·자율 기부예요.", "카페|카페개뿔": "낙산성곽길 근처, 서울의 일몰과 야경이 내려다보이는 전망 카페예요.", "카페|노치 성수 (Cafe noci)": "매일 아침 직접 굽는 에그타르트·디저트 타르트 전문점이에요.", "카페|무심": "후암동 골목의 작은 디저트 바로, 제철 과일 빙수와 차를 천천히 즐겨요.", "카페|이색 카페 '티키룸'": "붕어빵을 직접 만들어 먹는 신사동의 체험형 이색 카페예요.", "카페|여기인가 (서촌카페)": "서촌 한옥을 살린 아늑한 카페로, 좌식·야외석에서 쉬어 가기 좋아요.", "카페|플레이독스": "강아지·고양이와 교감하는 반려동물 체험 카페로, 보드게임도 즐길 수 있어요.", "카페|티비에이비": "부암동·세검정 한적한 골목의 차분한 감성 카페예요.", "카페|헤리티지 클럽 (Heritage Club)": "낮엔 카페, 저녁 7시부터는 바로 운영돼요. 중정 너머 종묘 실루엣이 보여요.", "카페|언뎁트 (Undebt)": "한옥과 동굴 콘셉트로 도심 속 자연을 담은 분위기 좋은 카페예요.", "카페|수록곡 기록실": "LP·CD로 한국 노래를 들으며 책을 읽는 조용한 책방 겸 책바예요.", "카페|환대커피워크": "대흥역 근처 주택가의 작은 카페로, 대화를 나누는 살롱 같은 분위기예요.", "카페|서촌다과방": "경복궁역 근처 한옥 카페로, 정원 같은 마당에서 전통차와 한식 디저트를 즐겨요.", "카페|코페드팔레츠 cofe de palezze": "광희문 한양도성 길 초입, 탁 트인 창으로 성곽뷰를 보는 카페예요.", "카페|목로정원": "꽃과 식물이 가득한 서울숲 원예 카페로, 비건·글루텐프리 디저트를 내요.", "카페|어나더사이드": "계절마다 실내가 숲·휴양지로 바뀌는 그린 콘셉트의 대형 카페예요.", "카페|하츠하우스": "주택을 고친 편안한 카페로, 커피와 함께 편지를 써 볼 수 있어요.", "카페|카페씨떼": "온실 같은 통창 건물의 성수 디저트 카페로, 시그니처는 '성수 브릭 라떼'예요.", "카페|로우루프": "북촌한옥마을의 대형 카페로, 큰 창과 야외 테라스에서 한옥뷰를 즐겨요.", "카페|카페 키이로": "다락방 같은 조용한 공간에서 계절 케이크를 맛보는 디저트 카페예요.", "카페|시노라 연희점": "스리랑카 호텔에서 영감받은 차분한 우드톤 브런치 카페예요.", "카페|카페 상국": "창덕궁 옆 옛 주택을 고친 로스터리 카페로, 루프탑에서 창덕궁이 보여요.", "카페|강변서재": "여의도 국회의사당에 있는 카페로, 한강을 바라보며 책을 읽을 수 있어요.", "카페|카페 폭포": "홍제천 인공폭포 앞 수변 노천카페로, 폭포를 보며 쉬어 가요.", "카페|북앤레스트": "스테이·레스트존과 1인 프라이빗 룸에서 조용히 쉬는 휴식형 카페예요.", "카페|도토리 용산점": "용리단길의 동화 속 오두막 같은 베이커리 카페로, 키즈존이에요.", "카페|피크니크 선유도한옥점": "100년 가까이 된 한옥을 새단장한 고즈넉한 카페예요.", "카페|쎈느 Scene": "성수동 카페거리의 카페 겸 편집샵으로, 야외 테이블과 반려동물 동반이 가능해요.", "카페|히포 브런치하우스": "셰프진이 만드는 푸짐한 연남동 브런치 카페로, 반려견·아이와 가기 좋아요.", "카페|OMOT 오므오트": "서울숲의 한국차 전문 티하우스로, 예약제 티코스로 힐링할 수 있어요.", "카페|VIEW376": "압구정 한강 선상카페로, 루프탑에서 한강뷰와 야경을 즐겨요.", "카페|신이도가": "합정·홍대 사이 한옥 카페로, 통창 마당의 모닥불이 아늑해요.", "카페|계단집": "남대문시장 근처 1935년 근대가옥의 스페셜티 커피 카페예요.", "카페|옥류헌릴렉스": "북한산 계곡 옆 단독주택 카페로, 자연 속 조용한 휴식을 즐겨요.", "카페|포틀러": "수제 스모어 디저트 카페로, 아이도 안심하고 먹을 수 있고 반려동물 동반이 가능해요.", "카페|푸드떼": "송현열린공원 옆 한옥 티 아뜰리에로, 계절 파르페와 차를 내요.", "카페|앤트러사이트 연희점": "빛과 어둠이 대비되는 인테리어와 큰 통창이 있는 연희동 카페예요.", "카페|카페 트마리": "서순라길 한옥 카페 겸 와인바로, 루프탑에서 종묘 돌담길이 보여요.", "카페|데케드": "서촌의 유럽식 브런치·디너 공간으로, 야외 테이블이 있어요.", "카페|Ongoing": "서촌 거리를 바라보며 쉬어 가는 카페로, 시그니처는 '온고잉라떼'예요.", "카페|트래버틴": "용산 은행나무길 옛 주택을 고친 카페로, 테라스·마당 좌석을 골라 앉아요.", "카페|필담": "CD와 앤틱 가구가 가득한 망원동의 아늑한 카페예요.", "카페|스태픽스": "서촌 높은 지대의 정원 카페로, 은행나무 테라스에서 종로가 내려다보여요.", "카페|거울한옥 미러룸": "삼청동 장승업 생가터의 한옥 카페로, 거울 벽과 통창이 특징이에요.", "카페|아쿠아가든카페": "대형 수조에 둘러싸여 물속 풍경을 보며 쉬는 아쿠아리움 카페예요.", "카페|코타티 해방촌": "자연 재료로 만든 젤라또 가게로, 반려견용 아이스크림도 있어요.", "카페|라플루마앤보헤미안": "1990년부터 이어 온 커피명가의 드립 커피 전문점이에요.", "카페|콜린": "꽃집을 함께 운영하는 플라워 카페로, 꽃향기 속에서 힐링해요.", "카페|갤러리소연카페": "서순라길 돌담길의 정원 카페로, 작은 공예 전시장도 있어요.", "카페|듀이커피": "상암동의 디저트 카페로, 강아지와 함께 갈 수 있어요.", "카페|마우스래빗": "흰 테라스가 인상적인 유럽풍 카페로, 층마다 분위기가 달라요.", "카페|신옛찻집": "새소리가 들리는 명상적인 분위기의 전통 찻집이에요.", "카페|지대방": "60가지가 넘는 전통차를 즐기는 인사동 전통찻집이에요.", "카페|경인미술관 전통다원": "인사동 고택의 정원을 보며 전통차와 다과를 즐기는 찻집이에요.", "체험관광|포터림": "용산의 도자기 공방으로, 흙을 만지는 원데이클래스와 물레체험을 해요.", "체험관광|설렘캔들": "향초·조향·드라이플라워 원데이클래스를 하는 수공예 공방이에요.", "체험관광|레터링주얼리랩": "은으로 된 한글 자모로 나만의 장신구를 만드는 을지로 공방이에요.", "체험관광|ONDO STUDIO": "삼청동 한옥에서 원데이·정규 도예 수업을 하는 세라믹 스튜디오예요.", "체험관광|세라듀 도자기공방": "강남의 도자기 원데이 클래스 공방으로, 물레·그림 컵 체험이 인기예요.", "체험관광|청계천 판잣집 체험관": "1960~70년대 판잣집을 재현한 무료 체험관으로, 옛 교복도 입어 봐요.", "체험관광|북촌목공예공방": "북촌의 목공예 공방으로, 탈 채색·나무트레이·젓가락 만들기를 해요.", "체험관광|전통혼례보공방": "전통 비단으로 조각보 등 공예품을 직접 만드는 규방공예 공방이에요.", "체험관광|전통공예체험관": "북촌에서 예약 없이 5천~1만5천 원에 한지·닥종이 공예를 체험해요.", "체험관광|동림매듭공방": "4대째 이어 온 북촌 매듭공방으로, 팔찌·키링 만들기 일일 체험을 해요.", "체험관광|금박연": "5대째 왕실 금박 기술을 잇는 북촌 공방으로, 금박 공예를 체험할 수 있어요.", "체험관광|북촌단청공방": "단청을 쉽게 배우는 원데이클래스를 여는 북촌의 열린 공방이에요.", "체험관광|심화숙 한지공방": "한지 공예품을 보고 손거울·보석함 등을 직접 만들어 보는 공방이에요.", "체험관광|쌈지길 체험공방": "인사동 쌈지길에서 향초·비누·도자기·유리병 공예를 체험해요.", "체험관광|이종남 자연염색연구소": "북촌에서 전통 천연염색을 색깔별로 배우는 강좌를 열어요.", "체험관광|전통주갤러리": "북촌의 전통주 전시·판매 공간으로, 매일 무료 시음회가 열려요.", "체험관광|다락방": "은평한옥마을의 한옥에서 다도와 한문화를 체험하며 쉬어 가는 공간이에요.", "체험관광|한식문화공간이음": "한식을 배우고 만들고 맛보는 무료 한식 문화공간이에요.", "체험관광|SEOUL CULTURE LOUNGE 서울컬쳐라운지": "한글·민화 체험과 비즈팔찌·꽃차 만들기를 하는 한국문화 체험공간이에요.", "체험관광|서울김치문화체험관": "한옥에서 배추김치를 담그고 김치전을 맛보는 김치 체험 교실이에요.", "체험관광|국궁전시관": "국궁 역사를 보는 무료 전시관으로, 활 만들기·활쏘기 체험도 있어요.", "체험관광|삼해소주가": "무형문화재 삼해주 공방으로, 시음과 소주 담그기 체험을 해요.", "체험관광|북촌문화센터": "서예·다도 강좌와 염색·매듭 등 공예 강좌를 여는 무료 문화센터예요.", "체험관광|리기태전통연공방": "3대째 방패연을 만드는 장인의 공방으로, 전통 연 만들기를 해요.", "체험관광|사단법인 전통문화원": "다도·의상·전통공예 등 하루짜리 전통문화 체험을 할 수 있어요.", "박물관|경찰박물관": "경찰 활동을 직접 체험해 보는 무료 박물관으로, 어린이에게 인기예요.", "박물관|경희대학교 자연사박물관": "9만여 점의 표본을 소장한 도심 속 작은 자연사박물관이에요.", "박물관|경희대학교 중앙박물관": "주먹도끼·빗살무늬토기 등 고고 유물을 무료로 볼 수 있어요.", "박물관|국립고궁박물관": "조선 왕실 유물 4만5천여 점을 전시하는 무료 박물관이에요.", "박물관|국립국악박물관": "국악 유물 6천여 점을 보며 우리 음악을 배우는 국내 최초 국악박물관이에요.", "박물관|국립민속박물관": "한민족 생활사와 한국인의 일생을 보여 주는 무료 민속박물관이에요.", "박물관|국립어린이민속박물관": "어린이가 전통문화를 직접 체험하며 배우는 무료 박물관이에요.", "박물관|국립중앙박물관": "한국 역사와 문화를 대표하는 국립박물관으로, 무료로 관람해요.", "박물관|국립중앙박물관 어린이박물관": "옛사람들의 집·옷·생활을 보고 만지며 배우는 어린이박물관이에요. 예약이 필요해요.", "박물관|국립항공박물관": "김포공항에 있는 최초의 국립 항공박물관으로, 한국 항공 역사를 보여 줘요.", "박물관|대한민국역사박물관": "개항기부터 오늘날까지 근현대사를 보여 주는 무료 박물관으로, 옥상정원이 있어요.", "박물관|돈의문역사관": "새문안 동네의 옛 건물을 살린 무료 역사 문화공간이에요.", "박물관|떡박물관": "떡과 일생의례 전시를 보고, 떡 만들기 체험도 할 수 있는 박물관이에요.", "박물관|롯데월드 민속박물관": "롯데월드 안, 모형 마을과 전통공예 거리로 역사를 재미있게 보는 곳이에요.", "박물관|배재학당역사박물관": "한국 최초 서양식 학교 건물에서 1930년대 교실을 재현한 무료 박물관이에요.", "박물관|북촌동양문화박물관": "북촌 한옥에서 아시아 예술품을 보고 민화·서당 체험을 할 수 있어요.", "박물관|서대문자연사박물관": "지구와 생명 진화를 보여 주는 자연사박물관으로, 아이와 가기 좋아요.", "박물관|서소문성지역사박물관": "조선 후기 한국 교회사를 한눈에 보는 무료 역사박물관이에요.", "박물관|서울공예박물관": "전통·현대 공예를 아우르는 무료 박물관으로, 어린이박물관도 있어요.", "박물관|서울도시건축전시관": "서울 도시·건축 전문 무료 전시관으로, 옥상 '서울마루'에서 시청 일대가 보여요.", "박물관|서울생활사박물관": "서울 근현대 생활 모습을 보는 무료 박물관으로, 어린이 체험실이 있어요.", "박물관|서울역사박물관": "경희궁터에서 선사 시대부터 현대까지 서울의 역사를 보여 주는 무료 박물관이에요.", "박물관|아름다운 차박물관": "인사동의 무료 차 박물관으로, 차를 섞어 나만의 차를 만드는 체험도 있어요.", "박물관|의학박물관 (구 대한의원)": "시계탑이 있는 조선 말기 서양식 건물의 무료 의학박물관이에요.", "박물관|짚풀생활사박물관": "짚풀 민속자료를 보고 공예 체험·워크숍에 참여하는 박물관이에요.", "박물관|청계천박물관": "청계천의 역사를 보는 무료 박물관으로, 어린이 생태 교육도 열려요.", "박물관|청와대 사랑채": "한국과 서울의 과거와 현재를 소개하는 무료 역사 기념관이에요.", "박물관|한국은행화폐박물관": "국내외 화폐 2만여 점과 화폐 제조 과정을 보는 무료 박물관이에요.", "박물관|한상수자수박물관": "한국 전통 자수를 보존하는 박물관으로, 손수건 수놓기 일일 체험이 있어요.", "박물관|호림박물관 (신사분관)": "고미술품과 현대 작가 기획전을 무료로 볼 수 있는 박물관이에요.", "미술관|갤러리 학고재": "한옥 본관과 현대식 신관으로 이루어진 무료 갤러리예요.", "미술관|겸재정선미술관": "강서구 양천로의 미술관으로, 기획전시실에서 여러 작가의 전시가 열려요.", "미술관|경인미술관": "인사동 고택에 자리한 무료 미술관으로, 전통다원도 함께 있어요.", "미술관|공근혜갤러리": "삼청동의 사진·현대미술 갤러리로, 무료로 관람해요.", "미술관|김달진미술자료박물관": "포스터 등 미술 자료를 모아 전시하는 무료 박물관이에요.", "미술관|김종영 미술관": "조각가 김종영을 기리고 젊은 작가를 후원하는 무료 미술관이에요.", "미술관|서울대학교 미술관 MoA": "렘 쿨하스가 설계한 대학 미술관으로, 전시와 어린이 교육이 열려요.", "미술관|서울시립미술관 (서소문본관)": "덕수궁 돌담길 옆, 현대미술 중심의 대표 공공미술관이에요.", "미술관|송은(SONGEUN)": "젊은 작가를 지원하는 비영리 재단의 무료 전시공간이에요.", "미술관|아르코미술관": "실험적인 기획전과 교육 프로그램을 여는 무료 미술관이에요.", "쇼핑|광장시장": "20세기 초부터 이어진 도심 전통시장으로, 먹거리 골목 데이트로 유명해요.", "쇼핑|대림중앙시장": "서울 속 차이나타운 분위기의 시장으로, 이색 먹거리가 많아요.", "쇼핑|독립문 영천시장": "떡 골목에서 시작한 시장으로, 꽈배기·떡볶이 등 먹거리가 풍성해요.", "쇼핑|동대문역 창신동 완구 도매 시장": "100여 개 완구 가게가 모인 국내 최대 완구 도매시장이에요.", "쇼핑|새김소리": "세상에 하나뿐인 커플·아기 도장을 만드는 인사동 수제도장 전문점이에요.", "쇼핑|서울풍물시장": "신설동의 생활용품·토속상품·민속 먹거리를 파는 풍물시장이에요.", "쇼핑|제2롯데월드몰": "잠실의 대형 쇼핑몰로, 유모차 대여소와 유아휴게실이 있어요.", "쇼핑|코엑스몰": "아시아 최대 지하 쇼핑몰로, 아이와 함께 즐길 거리가 많아요.","박물관|한국가구박물관":"전통 목가구 2,500여 점을 옛 한옥 10여 채에서 보여 주는 가구 전문 박물관이에요.","미술관|갤러리 팩토리":"2002년 팔판동에서 시작한 전시공간 겸 아트숍으로, 다양한 예술 실험을 선보여요.","체험관광|서울스튜디오":"1969년부터 이어 온 사진관으로, 좋은 장비와 재료로 정성껏 사진을 찍어 줘요."};
// v20 소개: 직접 요약한 한두 줄(SUMS) 우선, 없으면 본문 첫 문장을 자르지 않고 그대로
const descLine=p=>{if(SUMS[p.c+'|'+p.n])return SUMS[p.c+'|'+p.n];let d=String(p.desc||'').replace(/<style[\s\S]*?<\/style>/gi,' ');
 if(d.includes('{')||d.includes('}'))d=d.replace(/^[\s\S]*\}/,'').replace(/^[^가-힣]*$/,'');   // 마지막 } 까지는 CSS
 d=d.replace(/\s+/g,' ').trim();
 if(/[가-힣]/.test(d)){const m=/^.+?(?:[.!?。]|다\.|요\.)(?=\s|$)/.exec(d);d=(m?m[0]:d);if(d.length>110){const c=d.slice(0,110).search(/[,，](?=[^,，]*$)/);d=c>40?d.slice(0,c)+'.':d}return d}
 const w=String(p.tags||'').split('#').map(x=>x.trim()).filter(x=>x&&/[가-힣]/.test(x)&&!/서울|쇼핑|관광|여행|명소|가볼만한/.test(x)&&x!==p.n).slice(0,3);
 return w.length?`${p.sub||p.c} · ${w.join(', ')}`:''};
// 관심 공간 하트 버튼 (마이페이지 '관심 공간'에 저장/해제)
const heart=k=>{const fv=S.favs.includes(k);return `<button class="hb ${fv?'on':''}" data-fav="${k}" aria-pressed="${fv}" aria-label="${esc(P[k].n)} 관심 공간 ${fv?'해제':'저장'}">${HI.heart(fv).replace(/width="20" height="20"/,'width="26" height="26"').replace('stroke-width="2"','stroke-width="1.8"')}</button>`};
// v18 장소 행: [카테고리 색 원 아이콘] 이름 / 📍 도보 N분 • 거리 ........ ♡ [담기]
const cic=c=>`<span class="cic" style="--c:${CC[c]||'#6B7A99'}">${ico(c)}</span>`;
const row=k=>`<div data-row="${k}" class="lrw${S.focus===k?' f':''}"><div class="lr2"><button class="lrn" data-focus="${k}" aria-expanded="${S.focus===k}">${cic(P[k].c)}<span class="tx"><b>${esc(P[k].n)}</b><span class="sub">${UI.pin}도보 ${tt(k)}분<i aria-hidden="true">•</i>${distTxt(k)}</span></span></button>${heart(k)}${addBtn(k)}</div>${S.focus===k?dtl(k,{noRoute:true}):''}</div>`;
const sheetList=()=>{
 if(!P.length)return `<div class="hint">${loadError?'데이터를 불러오지 못했어요.<br>로컬 서버(또는 GitHub Pages)에서 열어주세요.':'장소를 불러오는 중이에요…'}</div>`;
 const l=list();return l.length?`<div class="lcard">${l.map(row).join('')}</div>`:`<div class="hint">${S.cats.length==1&&S.cats[0]=='카페'&&!P.some(p=>p.c=='카페')?'카페 정보를 준비 중이에요.':'지도에 보이는 범위에 맞는 장소가 없어요.<br>지도를 축소하거나 필터를 바꿔보세요.'+(S.onow?'<br>영업 정보가 있는 장소만 표시돼요.':'')}</div>`};
const cntTxt=()=>{const l=list();return `${l.length}곳 · 반경 ${radTxt()} 안 ${l.filter(inRad).length}곳`};
// v18 지도 위 버튼: 확대/축소 · 웨이팅 장소로 · 코스 길찾기
const mapCtl=()=>`<div class="mzoom" role="group" aria-label="지도 확대·축소"><button data-mzoom="-1" aria-label="지도 확대">${UI.plus}</button><button data-mzoom="1" aria-label="지도 축소">${UI.minus}</button></div><button class="mfab l" data-mme="1" aria-label="웨이팅 장소로 지도 이동">${UI.me}</button>`;   // v2.0 구글지도 길찾기 버튼 없앰
const refreshSearch=refreshMap;
const cfm=()=>!S.sel.length?{t:'장소를 1곳 이상 담아주세요',d:true}:rem()<0?{t:`체류 시간을 줄여주세요 (${fm(-rem())} 초과)`,d:true}:{t:`코스 확인 (${S.sel.length}곳 · ${fm(total())}) →`,d:false};
// 코스 수정 중인지 (저장된 코스를 불러와 고치는 중)
const editing=()=>S.editId!=null&&S.courses.some(c=>c.id==S.editId);
// v1.0 홈에서 지도(장소 담기)로 들어올 때: 범위를 다시 맞추고, 영업중 켜고, 시트는 기본 높이·맨 위(필터가 보이게)
function mapEnter(){KM.key=null;KM.vb=null;S.onow=true;S.focus=null;S.sheetX='c';S.q=''}
const mapBack=()=>{   // 장소 담는 화면의 '뒤로': 온 곳으로 돌아감
 const t=S.mback=='confirm'?'confirm':S.mback=='home'?'home':S.active?(S.sel.length?'prog':'home'):editing()?'mc':'reg';
 const L={confirm:'코스 확인',prog:'진행 화면',home:'홈',mc:'코스 상세',reg:'웨이팅 장소'}[t];
 return backBtn(t,L)};
const map=()=>{const c=cfm(),ed=editing();
 if(KM.key!==mkey())KM.vb=null;   // 위치·대기시간이 바뀐 직후엔 예전 지도 범위를 쓰지 않음
 const sec=S.active?(S.sel.length?'<button class="btn g" data-go="prog">진행 화면으로</button>':'<button class="btn g" data-go="home">홈으로</button>'):ed?`<button class="btn g" data-cid="${S.editId}">코스 상세로</button>`:'';
 const main=`<button class="btn" id="cfm" data-go="confirm" ${c.d?'disabled':''}>${esc(sec&&!c.d?`코스 확인 (${S.sel.length}곳) →`:c.t)}</button>`;
 return frameM(`${tbar(S.mback==='confirm'&&S.from==='map'&&!S.active?'':mapBack(),'안내','표시되지 않은 곳은 다녀올 수 없는 곳이에요. 하단 장소를 눌러 상세 정보를 확인하세요.')}${mapCats()}<div class="mapw"><div class="mapx" id="kmap"></div>${mapCtl()}</div>`,
`${mapFlt()}
<div id="sheetlist">${sheetList()}</div>`,
 S.sel.length?(sec?`<div class="duo">${main}${sec}</div>`:main):'')};   // 장소를 담기 전엔 하단 버튼 없음 → 카트로 담으면 '코스 확인'이 나타남

/* ---------- v19 주제 지도: 장소 담기 화면과 같은 지도 + 목록. 담기 버튼 없이 하트(관심 공간)만 ---------- */
const isTheme=()=>S.i==='theme';
const thRow=k=>`<div data-row="${k}" class="lrw${S.focus===k?' f':''}"><div class="lr2"><button class="lrn" data-focus="${k}" aria-expanded="${S.focus===k}">${cic(P[k].c)}<span class="tx"><b>${esc(P[k].n)}</b><span class="sub">${UI.pin}${esc(P[k].c)}${gu(P[k].addr)?'<i aria-hidden="true">•</i>'+esc(gu(P[k].addr)):''}</span></span></button><a class="hb mapb" href="${esc(kakaoLink(k))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(P[k].n)} 카카오맵 길찾기">${MAPI}</a>${heart(k)}</div>${S.focus===k?dtl(k):''}</div>`;
// v21 주제 지도 행의 길찾기 = 하트 옆 지도 아이콘
const MAPI='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 4.5 3.5 6.6v13l5.5-2.1 6 2.1 5.5-2.1v-13L15 6.6z"/><path d="M9 4.5v13M15 6.6v13"/></svg>';
const thSheet=()=>{if(!P.length)return `<div class="hint">장소를 불러오는 중이에요…</div>`;const l=thShown();return l.length?`<div class="lcard">${l.map(thRow).join('')}</div>`:'<div class="hint">이 주제의 장소를 아직 불러오지 못했어요.</div>'};
function fitTheme(){if(!KM.map)return;const l=thShown();if(!l.length)return;const b=new kakao.maps.LatLngBounds();l.forEach(k=>b.extend(kLL(P[k].lat,P[k].lng)));KM.map.setBounds(b)}
const themeScr=()=>{const th=curTheme(),n=thKeys(th).length;
 return frameM(`${ttl(esc(th.t),'','',{back:backBtn('home','홈')})}<p class="th-sub">${esc(th.s)} · ${n}곳</p>${thCats()}<div class="mapw"><div class="mapx" id="kmap"></div><div class="mzoom" role="group" aria-label="지도 확대·축소"><button data-mzoom="-1" aria-label="지도 확대">${UI.plus}</button><button data-mzoom="1" aria-label="지도 축소">${UI.minus}</button></div><button class="mfab l" data-mme="1" aria-label="이 주제의 장소 모두 보기">${UI.me}</button></div>`,
 `<div id="sheetlist">${thSheet()}</div>`,'')};

/* ---------- 코스 확인 ---------- */
// 코스 전체 길찾기 (웨이팅 장소 출발 → 담은 장소 경유 → 웨이팅 장소 복귀, 도보). 경로는 자동 입력됨
// 1) 구글지도: 웹 주소라 PC·휴대폰 어디서나 바로 경로가 보임 (경유지 최대 9곳)
// 2) 네이버지도: 휴대폰 앱 전용 (경유지 최대 5곳)
const gUrl=()=>{const l=S.loc,o=l.lat+','+l.lng,w=S.sel.slice(0,9).map(k=>P[k].lat+','+P[k].lng).join('|');
 return `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${o}${w?'&waypoints='+encodeURIComponent(w):''}&travelmode=walking`};
function openNaver(){
 const l=S.loc,v=S.sel.slice(0,5),q=encodeURIComponent,nm_=q(S.rest||'웨이팅 장소'),app=q(location.origin&&location.origin!='null'?location.origin:'zerocha');
 let u=`route/walk?slat=${l.lat}&slng=${l.lng}&sname=${nm_}&dlat=${l.lat}&dlng=${l.lng}&dname=${nm_}`;
 v.forEach((k,i)=>{u+=`&v${i+1}lat=${P[k].lat}&v${i+1}lng=${P[k].lng}&v${i+1}name=${q(P[k].n)}`});
 u+=`&appname=${app}`;
 const ua=navigator.userAgent||'';
 if(S.sel.length>5)toast('네이버지도는 경유지가 5곳까지라 앞의 5곳만 열려요');
 if(/Android/i.test(ua))location.href=`intent://${u}#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;S.browser_fallback_url=${q(gUrl())};end`;   // 앱이 없으면 구글지도로
 else if(/iPhone|iPad|iPod/i.test(ua)){const t=Date.now();location.href='nmap://'+u;setTimeout(()=>{if(Date.now()-t<2000)location.href=gUrl()},1500)}
 else{toast('네이버지도는 휴대폰 앱에서 열려요. PC에서는 구글지도를 이용해주세요');draw()}
}
/* ---------- 알림 ---------- */
// 진행 중인 코스: 장소에서 출발하기 DEP_PRE분 전 · 웨이팅 차례 WAIT_PRE분 전에 알림 (앱이 열려 있는 동안)
const DEP_PRE=5,WAIT_PRE=10;
const fms=ms=>{const d=new Date(ms);return f2(d.getHours()*60+d.getMinutes())};
function alerts(){
 if(!S.active||!S.start||!S.sel.length)return [];
 const out=[],st=stages();let c=0;
 st.forEach((x,j)=>{c+=x.m;if(j%3==1){const k=S.sel[Math.floor(j/3)];
  out.push({id:'d'+k,at:S.start+Math.max(0,c-DEP_PRE)*60000,t:`${P[k].n} 출발 준비`,s:`${DEP_PRE}분 뒤 ${fms(S.start+c*60000)}에 출발해요`})}});
 {const E=wEnd();out.push({id:'w',at:Math.max(S.start,E-WAIT_PRE*60000),t:'웨이팅 차례가 가까워졌어요',s:`${WAIT_PRE}분 뒤 ${fms(E)} · 식당으로 돌아갈 준비를 해주세요`})}
 return out.sort((a,b)=>a.at-b.at)}
const akey=a=>a.id+'@'+Math.round(a.at/60000);
const permRow=()=>{if(!('Notification' in window))return '';const p=Notification.permission;
 return p=='granted'?'<p class="sub c mt">기기 알림이 켜져 있어요 · 앱을 열어둔 동안 알려드려요</p>':p=='denied'?'<p class="sub c mt">기기 알림이 차단돼 있어요. 브라우저 설정에서 허용해주세요</p>':'<button class="btn g mt" data-nperm="1">기기 알림 켜기</button>'};
// 알림 시트: 진행 중인 코스의 알림이 시간에 맞춰 하나씩 도착 (최신 알림이 위)
const notifSheet=()=>{if(!S.nopen)return '';
 const l=[...S.nlog].reverse();
 return `<div class="rs ns" role="dialog" aria-modal="true" aria-label="알림"><button class="rs-bg" data-nclose="1" aria-label="닫기"></button><div class="rs-p"><div class="ns-h"><h3>알림</h3><button class="ib sm" data-nclose="1" aria-label="알림 닫기">✕</button></div>
<div class="ns-b">${l.length?`<ul class="nl">${l.map(a=>`<li><b class="tm">${fms(a.at)}</b><span class="tx2"><b>${esc(a.t)}</b><span class="sub">${esc(a.s)}</span></span></li>`).join('')}</ul>`:'<div class="hint">아직 알림이 없어요.<br>코스를 시작하면 출발·웨이팅 시간에 맞춰 알림이 차례로 도착해요.</div>'}</div>
<p class="sub c mt">장소 출발 ${DEP_PRE}분 전 · 웨이팅 차례 ${WAIT_PRE}분 전에 알려드려요</p>${permRow()}</div></div>`};
function liveToast(m){toast(m);const r=document.getElementById('phone');if(!r)return;const o=r.querySelector('.toast');if(o)o.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;r.appendChild(d)}
function fireAlert(a){const m=a.t+' · '+a.s;liveToast(m);
 try{if('Notification' in window&&Notification.permission=='granted')new Notification('0차',{body:m})}catch(e){}
 try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
function checkAlerts(){
 const now=Date.now();let n=0,add=0;
 alerts().forEach(a=>{const k=akey(a);if(now<a.at||S.nfired[k])return;
  S.nfired[k]=1;S.nlog.push({at:a.at,t:a.t,s:a.s});add++;
  if(a.at<=S.start+1000)return;          // 시작 직후 이미 지난 알림은 조용히 목록에만 추가
  n++;fireAlert(a)});
 if(!add)return;
 S.unread+=n;
 if(S.nopen){draw();return}
 const b=document.querySelector('[data-bell]');if(b)b.outerHTML=bellBtn()}

// 길찾기 앱 선택 시트 (진행 화면)
// v1.5 현재 위치 사용 동의 팝업 (로그인 후 처음 한 번)
const locSheet=()=>{if(!S.locAsk||S.i!=='home')return '';const an=S.locNew;S.locNew=false;return `<div class="rs lcw${an?'':' still'}" role="dialog" aria-modal="true" aria-labelledby="loch"><div class="rs-bg" aria-hidden="true"></div><div class="rs-p lcs"><span class="lcs-ic" aria-hidden="true">${LOCI2.replace(/width="16" height="16"/,'width="30" height="30"')}</span><h3 id="loch">현재 위치를 사용할까요?</h3><p class="sub">내 주변에서 대기시간 안에 다녀올 수 있는 곳을 찾기 위해 위치를 사용해요. 허용하지 않으면 성수동 기준으로 보여드려요.</p><div class="rh-b"><button class="btn g" data-locno="1">허용 안 함</button><button class="btn" data-locok="1">허용</button></div></div></div>`};   // 처음 뜰 때만 올라오는 효과 (다시 그릴 때 깜빡이지 않게)
// v1.0 코스 따라가기 확인 시트
// 코스 진행 중 홈 '담기': 진행 중인 코스를 수정할지 먼저 묻는 팝업
const addAskSheet=()=>{if(S.addAsk==null||S.i!=='home')return '';const an=S.addAskNew;S.addAskNew=false;return `<div class="rs lcw${an?'':' still'}" role="alertdialog" aria-modal="true" aria-labelledby="aaskh" aria-describedby="aasks"><button class="rs-bg" data-aaskx="1" aria-label="닫기"></button><div class="rs-p lcs"><span class="lcs-ic" aria-hidden="true">${PENI.replace(/width="14" height="14"/,'width="28" height="28"')}</span><h3 id="aaskh">진행 중인 코스가 있습니다</h3><p class="sub" id="aasks">수정하시겠어요?</p><div class="rh-b"><button class="btn" data-aasko="1">수정하기</button><button class="btn g" data-aaskx="1">취소</button></div></div></div>`};
const askSheet=()=>{if(!S.rask||!S.rcur)return '';const c=S.rcur,tot=rtot(c),left=wrOn()?wrLeft():S.wait,sp=left-tot;
 return `<div class="rs ask" role="dialog" aria-modal="true" aria-label="코스 시작 확인"><button class="rs-bg" data-raskx="1" aria-label="닫기"></button><div class="rs-p"><span class="ask-hd" aria-hidden="true"></span><h3>이 코스로 시작할까요?</h3>
<div class="rh rh2 rcf2 ask-c2"><div class="ask-h"><p class="rh-h"><b>${esc(c.t)}</b><span class="rh-tt">${fm(tot)}</span></p><span class="ask-sp${sp>=BUF?'':' ng'}">${sp>=BUF?`여유 ${fm(sp)}`:'시간이 빠듯해요'}</span></div>
${rtBar(c,tot)}</div>
<div class="ask-b"><button class="btn" data-rstart="1">시작하기</button><button class="btn g" data-raskx="1">취소</button></div></div></div>`};
const routeSheet=()=>!S.rsheet||S.i!='prog'||!S.sel.length?'':`<div class="rs" role="dialog" aria-modal="true" aria-label="길찾기 앱 선택"><button class="rs-bg" data-rclose="1" aria-label="닫기"></button><div class="rs-p"><h3>길찾기 열기</h3><p class="sub">${esc(S.rest)} → ${S.sel.map(k=>esc(P[k].n)).join(' → ')} → 복귀<br>경로가 자동으로 입력돼요 (도보)</p>
<a class="rs-o" href="${esc(gUrl())}" target="_blank" rel="noopener noreferrer"><b>구글지도</b><span class="sub">PC·휴대폰 모두 가능 · 경유지 ${Math.min(S.sel.length,9)}곳 전체 입력</span></a>
<button class="rs-o" data-nav="1"><b>네이버지도 앱</b><span class="sub">휴대폰에서 열려요 · 경유지 최대 5곳</span></button>
<button class="btn g mt" data-rclose="1">닫기</button></div></div>`;
// v18 타임라인: [시각] ● [내용]. o.card='all' → 모든 장소를 연한 파란 카드로(코스 확인) / 숫자 → 그 순서 장소만 카드로 강조(진행 중) / o.hollow → 출발 점도 속 빈 원
const tline=(sel,stm,ar,w,o)=>{o=o||{};let t=base();
 const r=(tm,name,sub,cls,sty,ic)=>`<div class="t-r ${cls||''}"${sty?` style="${sty}"`:''}><b class="tm">${f2(tm)}</b><i class="t-d" aria-hidden="true"></i><div class="t-c">${ic||''}<span class="tx2"><b>${name}</b>${sub?`<span class="sub">${sub}</span>`:''}</span></div></div>`;
 let h=`<div class="tl2">`+r(t,'식당에서 출발','','s'+(o.hollow?' ho':''));
 const L=legs(sel,stm,ar,w);
 L.seg.forEach(({k,w:a,s:st},i)=>{const cd=o.card==='all'||o.card===i;t+=a;
  h+=r(t,esc(P[k].n),`도보 ${a}분 이동 · 체류 ${st}분`,'pl'+(cd?' cd':'')+(o.card===i?' cur':''),'--pc:'+colr(i),o.card==='all'?cic(P[k].c):'');t+=st});   // 도보(앞 장소에서)·체류는 한 줄
 const last=L.back;t+=last;
 return [h+r(t,'식당 복귀',sel.length?`도보 ${last}분 이동`:'','m ho')+'</div>',t]};
// 코스 확인(수정): 어디서 왔는지(S.from)에 따라 '돌아가기'가 지도 / 진행 화면 / 코스 상세로 이어진다
const BK={my:'마이페이지',home:'홈',prog:'진행 화면',mc:'코스 상세',map:'지도',rd:'코스 상세',rc:'추천 코스'};
// 코스 편집 화면 아래 코스 상세: 추천 코스 상세(gt)와 같은 디자인 · 왼쪽 시각 = 지금(진행 중이면 시작 시각)부터 걷는 순서대로 더한 도착 시각
const h12=m=>{m=((m%1440)+1440)%1440;return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')};
// v2.2 모든 코스 확인 화면 공통 타임라인 (진행 화면 디자인): 출발 → 장소 카드(아이콘 · 이름 · 종류 · 머무는 시간 · 지도) → 도보 → 복귀
const gtTl=(L,o={})=>{const n=L.seg.length;if(!n)return '';const cur=o.cur??-1,row=(cls,body)=>`<li class="gt-r ${cls}"><div class="gt-c"><i class="gt-d"></i>${body}</div></li>`;
 let h=row('st',`<p class="gt-l"><b>${o.start||'웨이팅 장소에서 출발'}</b><span> · 첫 장소까지 도보 ${L.seg[0].w}분</span></p>`);
 L.seg.forEach((x,j)=>{const p=P[x.k],nx=L.seg[j+1],f=S.rdf===x.k,now=j===cur;
  h+=row(`pl" style="--pc:${colr(j)}`,`<div class="gt-card${f?' gt-f':''}${now?' gt-now':''}" style="--pc:${colr(j)}"><div class="gt-cr"><button class="gt-b" data-rdf="${x.k}" aria-expanded="${f}" aria-label="${esc(p.n)} 장소 설명 ${f?'접기':'보기'}${now?' · 지금 장소':''}">${cic(p.c)}<span class="gt-tx"><b>${esc(p.n)}</b><span>${esc(p.c)} · ${x.s?'머무는 '+x.s+'분':'잠깐 들르기'}</span></span></button><a class="gt-go" href="${esc(kakaoLink(x.k))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.n)} 카카오맵 길찾기">${MAPI}</a></div>${f?dtl(x.k,{noRoute:!!o.noRoute}):''}</div><p class="gt-w">↓ ${nx?'다음 장소까지':'웨이팅 장소까지'} 도보 ${nx?nx.w:L.back}분</p>`)});
 return `<ol class="gt nt pg-gt"${o.label?` aria-label="${o.label}"`:''}>${h+row('bk',`<p class="gt-l"><b>웨이팅 장소 복귀</b>${o.bk||''}</p>`)}</ol>`};
const cfTl=()=>{const L=legs(S.sel,S.stay,S.loc);if(!L.seg.length)return '';const sp=bud()-L.seg.reduce((a,x)=>a+x.w+x.s,0)-L.back;   // v2.2 공통 타임라인
 return gtTl(L,{start:S.active?'식당에서 출발':'지금 출발',bk:`<span class="${sp>=BUF?'ok':'warn'}"> · ${sp>=0?'여유 '+fm(sp):fm(-sp)+' 늦어요'}</span>`,label:'코스 상세'})};
const confirmScr=()=>{const h=cfTl(),r=rem(),ed=editing(),dis=r<0||!S.sel.length?'disabled':'',
 bf=(S.from=='prog'&&S.active)||(S.from=='mc'&&ed&&!S.active)||(S.from=='rd'&&!S.active&&S.rcur)||(S.from=='rc'&&!S.active)||(S.from=='home'&&!S.active)||(S.from=='my')?S.from:'map';
 return frame(`${ttl('오늘의 0차 코스','참고','⋮⋮로 순서를 바꾸고 체류 시간을 조절할 수 있어요. 이동시간은 도보 기준 참고값이에요.',{back:S.active?(['home','my'].includes(S.from)?backBtn(S.from,BK[S.from]):''):backBtn(bf,BK[bf]),})}${ringBar()}

<div id="order">${S.sel.map((k,j)=>`<div class="pc2"><button class="dh" data-drag="${j}" aria-label="${esc(P[k].n)} 순서 변경 (끌어서 이동, 위·아래 방향키도 가능)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></svg></button><span class="dot" style="background:${colr(j)}">${j+1}</span>${cic(P[k].c)}<h3 class="nm">${esc(P[k].n)}</h3><div class="st"><button class="sb m" data-st="${k}:-10" ${stay(k)<=dstay()?'disabled':''} aria-label="체류 10분 줄이기">${UI.minus}</button><b>${stay(k)}분</b><button class="sb p" data-st="${k}:10" ${stay(k)>=240?'disabled':''} aria-label="체류 10분 늘리기">${UI.plus}</button></div>${S.sel.length>1?`<button class="rmx" data-rm="${k}" aria-label="${esc(P[k].n)} 빼기">${UI.x.replace(/width="22" height="22"/,'width="18" height="18"')}</button>`:''}</div>`).join('')||'<div class="box sub">담은 장소가 없어요</div>'}</div>
<button class="addmore" data-go="map" aria-label="장소 더 담기 (지도)">${UI.plus}</button>
${h}<div class="rmb${r<0?' err':''}"><span class="rmb-ic">${UI.flag}</span><span>${r<0?`코스가 <b>${fm(-r)}</b> 초과됐어요 · 체류를 줄이거나 장소를 빼주세요`:`복귀 여유 <b>${fm(r)}</b>`}</span></div>`,
 S.active?`<button class="btn" data-apply="1" ${dis}>수정 완료 · 진행 화면으로</button>`
 :`<div class="ftr"><button class="btn" data-start="1" ${dis}>코스 시작하기</button><button class="btn g sv" data-later="1" ${S.sel.length?'':'disabled'} aria-label="코스 저장 (마이페이지 내 코스)" title="저장">${sv2('<path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4.6-7 4.6V5a1.5 1.5 0 0 1 1.5-1.5z"/>',24,2)}</button></div>`)};   // v18.1: 저장 = 북마크 아이콘

/* ---------- 진행 / 완료 ---------- */
// v18 진행 화면: '지금' 카드의 사진 자리 (사진 데이터가 없어 단계에 맞는 카테고리 색 + 아이콘으로 표시)
const curIdx=()=>{const j=curStage();return j<S.sel.length*3&&j%3!=2?Math.floor(j/3):-1};   // 지금 이동·체류 중인 장소 순서 (복귀 중이면 -1)
const nowPh=()=>{const i=curIdx(),c=i>=0?P[S.sel[i]].c:null;return `<span class="nw-ph" style="--c:${c?CC[c]:'#4169E1'}">${c?ico(c):UI.fork}<span class="nw-pin">${UI.pin}</span></span>`};
// v18.6 진행 화면 위쪽: 흰색 진행 카드 하나로 (식당 · 대기시간 조정 / 남은 대기 원형 타이머 · 복귀 시각 · 복귀 여유 / 지금 할 일 + 길찾기)
const RC2=2*Math.PI*50;
const ringDash=()=>`${(Math.max(0,Math.min(1,remSec()/(bud()*60||1)))*RC2).toFixed(1)} ${RC2.toFixed(1)}`;   // 남은 대기 비율만큼 파란 호
// v2.2 진행 화면 '오늘의 코스': 공통 타임라인 (지금 장소 강조)
const pgTl=cur=>{const st=stages(),n=S.sel.length;return gtTl({seg:S.sel.map((k,j)=>({k,w:st[3*j]?st[3*j].m:0,s:st[3*j+1]?st[3*j+1].m:0})),back:st[3*n-1]?st[3*n-1].m:0},{cur,noRoute:true})};
const prog=()=>{
 if(!S.sel.length)return frame(`<h2>진행 중인 코스가 없어요</h2><div class="box sub c">지도에서 갈 곳을 담아 코스를 만들어보세요.</div>`,`<button class="btn" data-go="map">지도에서 코스 만들기</button>`);
 const [h]=tline(S.sel,S.stay,S.loc,null,{card:curIdx(),hollow:true}),b=banner(),si=stageInfo(),r=rem(),cur=curIdx(),ci=cur>=0?P[S.sel[cur]].c:null;
 return frame(`<div class="gt-top pg-top">${backBtn('home','홈')}</div><section class="live2 ${b.c}" data-cd="hero" aria-label="진행 중인 웨이팅">
<div class="lv-top"><span class="lv-rest">${esc(S.rest)} 웨이팅 중</span><button class="lv-adj" data-wadj="1" aria-expanded="${S.wadj}">대기시간 조정</button></div>
${S.wadj?`<div class="adj" role="group" aria-label="대기시간 조절"><button data-live="-10" aria-label="대기시간 10분 줄이기">−10분</button><span>대기시간</span><button data-live="10" aria-label="대기시간 10분 늘리기">+10분</button></div>`:''}
<div class="lv-mid"><div class="lv-ring" role="timer" aria-label="남은 대기 시간"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="tr"/><circle cx="60" cy="60" r="50" class="ar" data-cd="ring" stroke-dasharray="${ringDash()}" transform="rotate(-90 60 60)"/></svg><div><small>남은 대기</small><b data-cd="cdn">${hms(remSec())}</b></div></div>
<div class="lv-rt"><b>${backAt()}까지 복귀</b><span>코스 ${fm(total())} · ${S.sel.length}곳</span><span class="lv-ok${r<0?' err':''}">${r<0?`${fm(-r)} 초과`:`복귀 여유 ${fm(r)}`}</span></div></div>
<div class="lv-now"><span class="lv-ci" data-cd="ph" data-cur="${cur}" style="--c:${ci?CC[ci]:'#4169E1'}">${ci?ico(ci):UI.fork}</span><div class="lv-tx"><small class="nk">지금</small><b data-cd="st1">${esc(si.t)}</b><span data-cd="st2">${esc(si.s)}</span></div><button class="lv-go" data-route="1">${UI.plane.replace(/width="18" height="18"/,'width="16" height="16"')}길찾기</button></div>
</section>
<div class="bn ${b.c}" data-cd="banner" role="status" ${b.c=='ok'?'hidden':''}>${esc(b.t)}</div>
<h3 class="sec3">오늘의 코스</h3>
<div data-cd="tl" data-cur="${cur}">${pgTl(cur)}</div>
<div class="pgact"><button class="obtn" data-go="confirm">${sv2('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',20,2.2)}수정하기</button><button class="endb" data-endc="1" aria-label="코스 종료하기">종료</button></div>`)};   // v18.7: 순서·체류 수정은 왼쪽 위 < 로
// v18.10 완료 화면: 제목 '0차 코스 완료' · 바로 아래 웨이팅 등록한 장소 · 오늘의 코스는 왼쪽 정렬 · 공유·하단 버튼 없음
const THU='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM7 10l4-7a2.5 2.5 0 0 1 2.6 2.9L13 10h5.6a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.1 21H7"/></svg>';
const done=()=>{const F=S.fin||{rest:'',n:0,use:0,rest2:0,names:[],cid:null,wait:0},use=F.use||0,r2=Math.max(0,F.rest2??0),pct=use+r2?Math.round(use/(use+r2)*100):100;   // v2.3 완료 화면 새 디자인
 const c=F.cid!=null&&S.courses.find(x=>x.id==F.cid),ks=c?c.sel.filter(k=>P[k]):[];
 const crs=ks.length?(()=>{const cs={...c,sel:ks},tot=ctot(cs);return `<section class="dn-card dn-crs rcf2" aria-label="오늘의 코스"><h3 class="dn-h">오늘의 코스 <span>${fm(use||tot)}</span></h3>${rtBar(cs,tot,k=>sx(k,c.stay,c.wait)?sx(k,c.stay,c.wait)+'분':'잠깐 들르기',k=>sx(k,c.stay,c.wait))}</section>`})()
  :F.names.length?`<section class="dn-card" aria-label="오늘의 코스"><h3 class="dn-h">오늘의 코스</h3><ol class="dcs dcs-l">${F.names.map((n,i)=>`<li><span class="dot" style="background:${colr(i)}">${i+1}</span><b>${esc(n)}</b></li>`).join('')}</ol></section>`:'';
 return frame(`<section class="dn-card dn-top" aria-labelledby="dnh"><div class="dn-tr"><span class="dn-ok">${sv2('<path d="m5 12.5 4.5 4.5L19 7.5"/>',16,2.6)}코스 완료</span>${tip('안내','코스가 마이페이지 \'내 코스\'에 보관됐어요. 언제든 다시 시작하거나 수정할 수 있어요.')}</div>
<h2 id="dnh">남은 대기 시간을<br>알차게 보냈어요</h2><p class="dn-s">이제 웨이팅 장소로 돌아갈 시간이에요.</p>
<div class="dn-st"><div><span>방문</span><b>${F.n}<small>곳</small></b></div><div><span>활용</span><b>${use}<small>분</small></b></div><div class="on"><span>복귀 여유</span><b>${r2}<small>분</small></b></div></div>
<div class="dn-bar" role="img" aria-label="코스 ${fm(use)} · 여유 ${fm(r2)}"><i style="width:${pct}%"></i></div><div class="dn-bl"><span>코스 ${fm(use)}</span><span>여유 ${fm(r2)}</span></div></section>
${F.rest?`<section class="dn-card dn-rest2"><span class="dn-ic2">${UI.pin}</span><span><small>웨이팅 장소</small><b>${esc(F.rest)}</b></span></section>`:''}
${crs}
<section class="dn-card dn-sat" role="group" aria-label="서비스 이용 만족도 조사"><div><b>오늘 코스 어떠셨나요?</b><span>${S.sat?'의견 주셔서 감사해요':'0차 서비스 만족도'}</span></div><button class="${S.sat=='good'?'on':''}" data-sat="good" aria-pressed="${S.sat=='good'}" aria-label="좋아요">${THU}</button><button class="dn-dn ${S.sat=='bad'?'on':''}" data-sat="bad" aria-pressed="${S.sat=='bad'}" aria-label="별로예요">${THU}</button></section>`)};

/* ---------- v0.8 추천 코스 (하단 메뉴 '코스') ----------
 * 웨이팅 장소(등록 전이면 지금 기준 위치) 주변 장소를 코스 틀마다 2~4곳씩 묶어 대기시간 안에 다녀올 수 있는 코스로 추천
 * 요즘 뜨는 · 인기 많은 · 재방문 높은 = 정렬 기준
 * ※ 세 지표는 아직 실제 데이터가 없어 코스 장소 이름으로 만든 고정 임시값이에요 (실제 지표가 생기면 rcMet 만 바꾸면 됨) */
const RTPL=[
 {id:'cafe',t:'감성 카페 투어',c:['카페','카페','카페']},
 {id:'art',t:'전시 산책',c:['미술관','박물관','카페']},
 {id:'book',t:'책방 산책',c:['서점','도서관','카페']},
 {id:'park',t:'나들이',c:['공원','카페','쇼핑']},
 {id:'shop',t:'쇼핑 & 카페',c:['쇼핑','쇼핑','카페']},
 {id:'diy',t:'공방 체험',c:['체험관광','카페']},
 {id:'mix',t:'골목 산책',c:['카페','서점','공원','쇼핑']}];
const RSTAY={카페:30,서점:20,도서관:30,공원:20,쇼핑:20,체험관광:40,미술관:30,박물관:30};   // 추천 코스의 기본 체류 시간(분)
const RTABS=[['hot','요즘 뜨는'],['pop','인기 많은'],['rev','재방문 높은']];
const hsh=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0};
const rcMet=sel=>{const h=hsh(sel.map(k=>P[k].n).join('|'));return{hot:55+h%45,pop:120+(h>>>7)%880,rev:72+(h>>>15)%26}};
const PIMG={};Object.values(FIX).forEach(a=>a.forEach(([c,n,im])=>{PIMG[c+'|'+n]=im}));   // 사진이 있는 장소 (images/이름.jpg)
const pimg=k=>PIMG[P[k].c+'|'+P[k].n]||'';
const rcImg=c=>{for(const k of c.sel){const im=pimg(k);if(im)return im}return ''};
// v1.4 추천 코스 시간 = 이어서 걷기: 웨이팅 장소 → 1 → 2 → … → 웨이팅 장소 (각 장소 체류 포함)
const rseg=c=>{let from=S.loc;const seg=c.sel.map(k=>{const w=ttx(k,from);from=P[k];return{k,w,s:c.stay[k]??dstay()}});return{seg,back:c.sel.length?ttx(c.sel[c.sel.length-1],S.loc):0}};
const rtot=c=>{const r=rseg(c);return r.seg.reduce((a,x)=>a+x.w+x.s,0)+r.back};
const RC={key:'',list:[]};
function recCourses(){
 const key=S.loc.lat+','+S.loc.lng+'|'+S.wait+'|'+P.length+'|'+rcArea();if(RC.key===key)return RC.list;
 const W=S.wait,ds=dstay(W),maxW=Math.min(20,Math.max(4,Math.floor((W-BUF)/4)));   // 편도 도보 한도(분)
 const near=P.map((p,k)=>k).filter(k=>dkm(S.loc,P[k])<=2.5).map(k=>[k,ttx(k)]).filter(([,w])=>w<=maxW).sort((a,b)=>a[1]-b[1]);
 const out=[],seen=new Set(),used=new Set();
 RTPL.forEach(tp=>{let left=W-BUF;const sel=[],stay={},bud=(W-BUF)/tp.c.length;
  tp.c.forEach(c=>{const ok=([k,w])=>P[k].c===c&&!sel.includes(k)&&w*2+ds<=left;
   const hit=near.find(x=>ok(x)&&!used.has(x[0]))||near.find(ok);if(!hit)return;
   const [k,w]=hit;let s=Math.max(ds,Math.min(RSTAY[c]||20,Math.floor((bud-w*2)/10)*10));
   if(w*2+s>left)s=Math.floor((left-w*2)/10)*10;if(s<ds)return;
   sel.push(k);stay[k]=s;left-=w*2+s});
  if(sel.length<2)return;const sig=[...sel].sort((a,b)=>a-b).join(',');if(seen.has(sig))return;seen.add(sig);sel.forEach(k=>used.add(k));
  out.push({id:tp.id,t:`${rcArea()?rcArea()+' ':'내 주변 '}${tp.t} 코스`,sel,stay,m:rcMet(sel)})});
 RC.key=key;RC.list=out;return out}
const rcSorted=()=>[...recCourses()].sort((a,b)=>S.rtab=='pop'?b.m.pop-a.m.pop:S.rtab=='rev'?b.m.rev-a.m.rev:b.m.hot-a.m.hot);
const rsig=c=>c.sel.map(k=>pkey(P[k])).join('>');
const rbmOn=c=>{const g=rsig(c);return S.courses.some(x=>x.rsig===g)};
const BMK=on=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5l-7-4.6-7 4.6V5a1.5 1.5 0 0 1 1.5-1.5z"/></svg>`;
const REVI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/></svg>';
const rcPh=(k,cls)=>{const c=P[k].c,im=pimg(k);return `<span class="${cls}" style="--c:${CC[c]||'#4169E1'}">${ico(c)}${im?`<img src="images/${im}.jpg" alt="" loading="lazy" onerror="this.remove()">`:''}</span>`};
// v1.3 추천 코스 (F1): 코스 이름이 중심 · 장소 경로 · 남은 시간 대비 막대 · 복귀 여유 · 저장
const rcArea=()=>S.rcPick&&!wrOn()?S.rcPick.n:(S.area&&S.area!=='선택한 위치'?S.area:wrOn()?String(S.wr.n).replace(/\s*\(.*?\)\s*/g,'').slice(0,12):'');   // 동네 이름이 없으면 웨이팅 장소 이름
// v2.4 노선도 막대: 각 장소 칸(막대) 길이를 머무는 시간에 비례 (오래 머물면 길게 · 짧으면 짧게) · 마지막 칸은 머무는 구간 + 복귀 점선
const rtBar=(c,tot,stf,snf)=>{const n=c.sel.length,st=stf||(k=>{const v=c.stay[k]??dstay();return v?v+'분':'잠깐 들르기'}),sn=snf||(k=>c.stay[k]??dstay());
 const v=c.sel.map(k=>Math.max(5,+sn(k)||0)),avg=v.reduce((a,b)=>a+b,0)/(n||1),R=Math.max(6,Math.round(avg*.5));   // 0분(잠깐 들르기)도 최소 길이 · R = 복귀 점선 몫
 return `<ol class="rt rtb rtp" aria-label="코스 순서 · 이동 포함 약 ${fm(tot)}">${c.sel.map((k,j)=>`<li class="rt-s" style="flex:${j<n-1?v[j]:v[j]+R} 1 0"><span class="rt-tr"><span class="dot" style="background:${colr(j)}">${j+1}</span>${j<n-1?`<i class="rt-ln" style="background:${colr(j)}"></i>`:`<i class="rt-ln rt-st" style="background:${colr(j)};flex:${v[j]} 1 0"></i><i class="rt-ln rt-bk" style="flex:${R} 1 0"></i><em class="rt-bkt">복귀</em>`}</span><b class="rt-n">${esc(P[k].n)}</b><span class="rt-m">${esc(P[k].c)} ${st(k)}</span></li>`).join('')}</ol>`};
const rcLeft=()=>wrOn()?Math.max(0,wrLeft()):S.wait;
const rcCard=(c,i)=>{const on=rbmOn(c),tot=rtot(c),left=rcLeft(),sp=left-BUF-tot,n=c.sel.length,w=wrOn();   // 홈 추천 코스와 같은 노선도형 카드
 const st=k=>{const v=c.stay[k]??dstay();return v?v+'분':'잠깐 들르기'};
 return `<div class="rh rh2 rcf2"><div class="rcf2-h"><button class="rh-h" data-rcid="${c.id}" aria-label="${esc(c.t)} 자세히 보기"><b>${c.shared?`<span class="rcf-shd">${c.by?esc(c.by)+' 님 공유':'공유'}</span>`:''}${esc(c.t)}</b><span class="rh-tt">${fm(tot)}</span></button><button class="rcc-bm rcf-bm rcf-go" data-rcid="${c.id}" aria-label="${esc(c.t)} 자세히 보기">${UI.chev}</button></div>
${rtBar(c,tot)}
<div class="rh-b rh2-b rcf2-b"><button class="btn" data-rpre="${c.id}" data-rgo="1">${w?(sp>=0?`코스 따라가기 · 여유 ${fm(left-tot)}`:'코스 따라가기 · 시간이 빠듯해요'):'코스 따라가기'}</button><button class="btn g rcf2-bm${on?' on':''}" data-rbm="${c.id}" aria-pressed="${on}" aria-label="${esc(c.t)} 내 코스에 ${on?'저장 해제':'저장'}">${BMK(on)}</button></div></div>`};   // v1.8 따라가기(왼쪽) · 저장(오른쪽) · 편집은 위 연필
// 웨이팅 전: 돋보기로 동네·장소를 검색해서 그 주변 추천 코스 보기
const SRCHI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const RCS={t:null,seq:0};
const LOCI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/></svg>';
function rcSuggest(){clearTimeout(RCS.t);const q=(S.rcq||'').trim();if(!q){S.rcsg=[];paintRcs();return}
 const loc=AREAS.filter(a=>a.n.includes(q)).slice(0,4).map(a=>({n:a.n,addr:'동네',lat:a.lat,lng:a.lng}));
 const pl=P.filter(p=>p.n.includes(q)).slice(0,4).map(p=>({n:p.n,addr:p.addr||p.c,lat:p.lat,lng:p.lng}));
 S.rcsg=[...loc,...pl];paintRcs();
 RCS.t=setTimeout(()=>{if(!kOK())return;const my=++RCS.seq;kLoad(()=>kSearch(q,6,r=>{if(my!==RCS.seq||!r||!r.length)return;const seen=new Set(S.rcsg.map(x=>x.n));S.rcsg=[...S.rcsg,...r.filter(x=>!seen.has(x.n)).map(x=>({n:x.n,addr:x.addr,lat:x.lat,lng:x.lng}))].slice(0,8);paintRcs()}))},250)}
const rcsHtml=()=>!(S.rcq||'').trim()?'':S.rcsg&&S.rcsg.length?`<ul class="rcs-l">${S.rcsg.map((r,i)=>`<li><button data-rcpick="${i}"><b>${esc(r.n)}</b><span>${esc(r.addr||'')}</span></button></li>`).join('')}</ul>`:'<p class="sub rcs-none">검색 결과가 없어요. 동네 이름(예: 성수동)이나 장소 이름으로 찾아보세요</p>';
const paintRcs=()=>{const el=document.getElementById('rcsbox');if(el)el.innerHTML=rcsHtml()};
// v1.8 추천 탭 필터: 전체 n개 · 정렬(기본순 · 인기순 · 최소 도보순) · 깔때기 → 아래에서 올라오는 필터 (장소 종류 · 장소 수)
const rwalk=c=>{const r=rseg(c);return r.seg.reduce((a,x)=>a+x.w,0)+r.back};   // 코스 전체 걷는 시간
const RFN=[[2,'2곳'],[3,'3곳'],[4,'4곳 이상']];
const rfPass=(c,fc,fn)=>(!fc.length||c.sel.some(k=>fc.includes(P[k].c)))&&(!fn.length||fn.some(n=>n>=4?c.sel.length>=4:c.sel.length===n));
const rcList=(fc=S.rfc,fn=S.rfn)=>{const l=[...sharedRec(),...rcSorted()].filter(c=>c.sel.every(k=>P[k])&&rfPass(c,fc,fn));   // 기본순 = 기존 순서
 return S.rsort=='pop'?l.sort((a,b)=>b.m.pop-a.m.pop):S.rsort=='walk'?l.sort((a,b)=>rwalk(a)-rwalk(b)):l};
const rfCats=()=>CATS4.filter(c=>recCourses().some(x=>x.sel.some(k=>P[k]&&P[k].c===c)));
const FUNI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 5h17l-6.5 7.8V19l-4 1.8v-8z"/></svg>';
// v1.9 정렬 드롭다운 (직접 그린 목록: 버튼·목록 같은 폭, 글자 가운데)
const RSO=[['def','기본순'],['pop','인기순'],['walk','최소 도보순']];
const rsDd=()=>{const cur=RSO.find(o=>o[0]==S.rsort)||RSO[0];
 return `<div class="rsd${S.rsOpen?' open':''}">${S.rsOpen?'<button class="rsd-bg" data-rsdx="1" aria-label="정렬 목록 닫기" tabindex="-1"></button>':''}<button class="rsd-b" data-rsdb="1" aria-haspopup="listbox" aria-expanded="${!!S.rsOpen}" aria-label="정렬 · ${cur[1]}"><span>${cur[1]}</span>${UI.down}</button>${S.rsOpen?`<div class="rsd-m" role="listbox" aria-label="정렬">${RSO.map(([v,t])=>`<button role="option" aria-selected="${v==cur[0]}" class="${v==cur[0]?'on':''}" data-rsdo="${v}">${t}</button>`).join('')}</div>`:''}</div>`};
const rfSheet=()=>{if(!S.rfOpen||S.i!=='rc')return '';const d=S.rfd,an=S.rfNew;S.rfNew=false;const n=rcList(d.c,d.n).length,tab=S.rfTab;
 const opts=tab=='c'?rfCats().map(c=>[c,c,d.c.includes(c)]):RFN.map(([v,t])=>[v,t,d.n.includes(v)]);
 return `<div class="rs rfs${an?'':' still'}" role="dialog" aria-modal="true" aria-labelledby="rfsh"><button class="rs-bg" data-rfx="1" aria-label="닫기"></button><div class="rs-p rfs-p"><span class="rgs-hd" aria-hidden="true"></span><h3 id="rfsh" class="vh">필터</h3>
<div class="rfs-tabs" role="tablist" aria-label="필터 종류"><button role="tab" class="${tab=='c'?'on':''}" aria-selected="${tab=='c'}" data-rft="c">장소 종류${d.c.length?` <b>${d.c.length}</b>`:''}</button><button role="tab" class="${tab=='n'?'on':''}" aria-selected="${tab=='n'}" data-rft="n">장소 수${d.n.length?` <b>${d.n.length}</b>`:''}</button></div>
<div class="rfs-o" role="group" aria-label="${tab=='c'?'장소 종류':'장소 수'} 고르기">${opts.map(([v,t,on])=>`<button class="mchip${on?' on':''}" aria-pressed="${on}" data-rfo="${v}">${tab=='c'?cic(v):''}${t}</button>`).join('')}</div>
<div class="rfs-b"><button class="btn g" data-rfr="1">초기화</button><button class="btn" data-rfa="1" ${n?'':'disabled'}>${n?`코스 ${n}개 보기`:'맞는 코스가 없어요'}</button></div></div></div>`};
const rcScr=()=>{const on=wrOn(),l=rcList();
 const head=`<div class="tb th"><h2>추천 코스</h2></div>`;
 const ctx=on?`<div class="rcx">${UI.pin}<span><b>${esc(S.wr.n)}</b> 주변 · 남은 <b class="b">${fm(rcLeft())}</b></span><small>대기 ${fm(S.wr.w)}</small></div>`
  :`<div class="rcx2"><label class="rcx2-f"><span class="vh">동네·장소 검색</span>${SRCHI}<input id="rcq" type="search" placeholder="${esc(rcArea()?rcArea()+' 주변 추천 코스':'내 주변 추천 코스')}" value="${esc(S.rcq||'')}" autocomplete="off" enterkeyhint="search"></label><button class="rcx2-loc" data-rcgeo="1" aria-label="현재 위치 주변 코스 보기">${LOCI}</button></div><div id="rcsbox">${rcsHtml()}</div>`;
 const srch='';
 return frame(`${head}${srch}${ctx}
<div class="rc-fb"><span class="rc-n">전체 <b>${P.length?l.length:0}</b>개</span>${rsDd()}<button class="rc-fl${S.rfc.length+S.rfn.length?' on':''}" data-rfo2="1" aria-label="필터${S.rfc.length+S.rfn.length?` · ${S.rfc.length+S.rfn.length}개 적용 중`:''}">${FUNI}${S.rfc.length+S.rfn.length?`<i>${S.rfc.length+S.rfn.length}</i>`:''}</button></div>
<div class="rcl">${!P.length?'<div class="rcc sk"></div><div class="rcc sk"></div>':l.length?l.map(rcCard).join(''):(S.rfc.length+S.rfn.length)?'<div class="box sub c">필터에 맞는 코스가 없어요.<br>필터를 바꿔보세요.</div>':'<div class="box sub c">주변에 추천할 코스가 아직 없어요.<br>'+(on?'대기시간을 늘리거나 지도에서 직접 담아보세요.':'다른 동네를 검색해보세요.')+'</div>'}</div>`)};
// 코스 상세: 큰 사진 · 제목 · 장소 수/소요 시간 · 재방문 · 코스 순서 · [코스 편집 | 코스 따라가기]
// v1.4 코스 상세 (G1): 제목 · 칩 · (웨이팅 중) 복귀 안내 · 시간표 타임라인 · 장소를 누르면 설명
const hm=ms=>{const d=new Date(ms);return `${d.getHours()%12||12}:${String(d.getMinutes()).padStart(2,'0')}`};
const rdScr=()=>{const c=S.rcur;if(!c||!c.sel.every(k=>P[k]))return rcScr();const r=rseg(c),tot=rtot(c),on=wrOn(),on2=on&&!S.active,on3=rbmOn(c);
 let t=Date.now()+tot*60000;const end=on?S.wr.at+S.wr.w*60000:0,spare=on?Math.round((end-t)/60000):0;   // v2.2 공통 타임라인
 const html=gtTl(r,{start:on2?'지금 출발':'웨이팅 장소에서 출발',noRoute:true,bk:on2?`<span class="${spare>=BUF?'ok':'warn'}"> · ${spare>=0?'여유 '+fm(spare):fm(-spare)+' 늦어요'}</span>`:''});
 return frame(`<div class="gt-top">${S.rdBack==='home'?backBtn('home','홈'):backBtn('rc','추천 코스')}</div>
<h2 class="gt-t">${esc(c.t)}</h2><div class="gt-chips"><span>${c.sel.length}곳</span><span>약 ${fm(tot)}</span><span class="b">재방문 ${c.m.rev}%</span></div>
${on2?`<p class="gt-ok${spare<BUF?' warn':''}">지금 출발하면 <b>${ampm2(t)}</b> 복귀 · 입장 ${ampm2(end)}까지 <b class="g">${spare>=0?fm(spare)+' 여유':fm(-spare)+' 부족'}</b></p>`:''}
${html}`,
 `<div class="duo"><button class="btn g" data-redit="1">코스 편집</button><button class="btn" data-rgo="1">코스 따라가기</button></div>`)};
const rcLoad=()=>{const c=S.rcur;resetBuild();S.sel=c.sel.filter(k=>P[k]);c.sel.forEach(k=>{if(c.stay[k]!=null)S.stay[k]=c.stay[k]})};   // 추천 코스 → 지금 만드는 코스

/* ---------- 마이페이지 ---------- */
// 마이페이지: 코스를 원형 타이머로 표시 (선택 순서별 색 호 + 가운데 코스 소요 시간, 남은 구간은 복귀 여유)
const cring=c=>{const R=48,C=2*Math.PI*R,w=c.wait,lc=locOf(c),cs=legShare(legs(c.sel,c.stay,lc,w)),tot=cs.reduce((a,b)=>a+b,0),over=tot>w;let acc=0;
 const segs=over?`<circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--err)" stroke-width="12"/>`:cs.map((m,j)=>{const len=Math.min(m/w*C,C-acc),g=len>4?1.5:0,o=-acc;acc+=len;return `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${colr(j)}" stroke-width="12" stroke-dasharray="${Math.max(len-g,0)} ${C}" stroke-dashoffset="${o}"/>`}).join('');
 return `<div class="rbc cr" role="img" aria-label="대기 ${fm(w)} 중 코스 ${fm(tot)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--fill)" stroke-width="12"/><g transform="rotate(-90 60 60)">${segs}</g></svg><div class="rbt"><span class="sub">총</span><b class="${over?'ov':''}">${tot}<small>분</small></b></div></div>`};
// 마이페이지 코스 카드: 한 행에 [원형 타이머 | 제목·날짜·대기 | 장소 목록] — 공백 없이 한눈에 보이게
const ctitle=c=>String(c.rest||'').trim()||'웨이팅 중인 식당';   // 코스 제목 = 사용자가 정한 웨이팅 음식점 이름
const cdate=c=>{const d=new Date(c.id),n=new Date();return d.toDateString()==n.toDateString()?'오늘':(d.getMonth()+1)+'/'+d.getDate()};   // 저장한 날(코스 id = 저장 시각)
const cfilter=()=>{const q=S.cq.trim().toLowerCase(),day=86400000,t0=new Date().setHours(0,0,0,0),from=S.cdate=='today'?t0:S.cdate=='7'?t0-6*day:S.cdate=='30'?t0-29*day:0;
 const l=S.courses.filter(c=>c.id>=from&&(!q||ctitle(c).toLowerCase().includes(q)||c.sel.some(k=>P[k]&&P[k].n.toLowerCase().includes(q))));
 return l.sort(S.csort=='old'?(a,b)=>a.id-b.id:S.csort=='wait'?(a,b)=>b.wait-a.wait||b.id-a.id:(a,b)=>b.id-a.id)};
const clistHtml=()=>{const l=cfilter();return l.length?l.map(mcCard).join(''):'<div class="box sub c">조건에 맞는 코스가 없어요.<br>검색어나 기간을 바꿔보세요.</div>'};
const cRow=()=>`<div class="flt"><input class="in" id="cq" type="search" placeholder="음식점·장소 이름 검색" value="${esc(S.cq)}" autocomplete="off" aria-label="코스 검색"></div>
<div class="flt" role="group" aria-label="코스 필터"><select class="srt l" id="cperiod" aria-label="기간">${[['all','전체 기간'],['today','오늘'],['7','최근 7일'],['30','최근 30일']].map(([v,t])=>`<option value="${v}" ${S.cdate==v?'selected':''}>${t}</option>`).join('')}</select><select class="srt" id="csort" aria-label="정렬">${[['new','최신순'],['old','오래된 순'],['wait','대기 긴 순']].map(([v,t])=>`<option value="${v}" ${S.csort==v?'selected':''}>${t}</option>`).join('')}</select></div>`;
// v18 코스 카드: [총 N분 링 | 제목 코스 · 🕘 날짜·동네 · 👣 대기·장소 수 | ① ② 장소 | >]
const ccardOld=c=>{const vis=c.sel.slice(0,3),more=c.sel.length-vis.length;
 return `<button class="cc3" data-cid="${c.id}" aria-label="${esc(ctitle(c))} 코스 상세 보기"><span class="cc3-ring">${cring(c)}</span><span class="cc3-info"><b class="cc3-t">${esc(ctitle(c))} 코스</b><span class="cc3-m">${UI.clock}${cdate(c)} · ${esc(c.area||'성수동')}</span><span class="cc3-m">${UI.feet}대기 ${fm(c.wait)} · ${c.sel.length}곳</span></span>`+
 `<span class="cc3-pl">${vis.map((k,j)=>`<span class="cc3-p"><i class="dot" style="background:${colr(j)}">${j+1}</i><span class="nm">${esc(P[k].n)}</span></span>`).join('')}${more>0?`<span class="cc3-more">외 ${more}곳</span>`:''}${missTxt(c)?`<span class="cc3-more">${missTxt(c)}</span>`:''}</span><span class="cc3-go">${UI.chev}</span></button>`};
const missTxt=c=>c._miss?(placesFinal?`장소 ${c._miss}곳을 찾지 못했어요`:`장소 ${c._miss}곳 불러오는 중`):'';
// 관심 공간: 간략 주소(구 + 도로명 + 번호) · 필터는 지도 아래 필터와 같은 형태 (상태는 지도와 별도)
const shortAddr=a=>String(a||'').replace(/\([^)]*\)/g,'').replace(/^서울(특별시|시)?\s*/,'').trim().split(/\s+/).slice(0,3).join(' ');
const favList=()=>{const b=S.favs.filter(k=>(!S.fcats.length||S.fcats.includes(P[k].c))&&(!S.fonow||isOpen(k)===true));
 b.sort(byDist);
 if(S.fsort=='def')b.sort((x,y)=>CAT_ORDER.indexOf(P[x].c)-CAT_ORDER.indexOf(P[y].c)||byDist(x,y));
 else if(S.fsort=='pop')b.sort((x,y)=>(P[y].pop||0)-(P[x].pop||0)||byDist(x,y));
 return b};
const fcatLbl=()=>!S.fcats.length?'장소':'장소 · '+S.fcats[0]+(S.fcats.length>1?' 외 '+(S.fcats.length-1):'');
const favRow=()=>`<div class="flt4" role="group" aria-label="관심 공간 필터"><button class="ddb${S.fcats.length?' on':''}" data-fcatmenu="1" aria-expanded="${S.fcatOpen}"><span>${esc(fcatLbl())}</span>${UI.down}</button><button class="onb${S.fonow?' on':''}" data-fonow="1" aria-pressed="${S.fonow}">${S.fonow?sv2('<path d="m5 12.5 4.5 4.5L19 7.5"/>',16,2.6):''}영업중</button><span class="sp"></span>${dd('fsort','정렬',[['def','기본순'],['near','거리 가까운 순'],['pop','인기순']],S.fsort)}</div>
${S.fcatOpen?`<div class="catp"><div class="row cats" role="group" aria-label="장소 카테고리 (여러 개 선택 가능)"><button class="chip ${S.fcats.length?'':'on'}" aria-pressed="${!S.fcats.length}" data-fcat="">전체</button>${CATS4.map(c=>`<button class="chip ${S.fcats.includes(c)?'on':''}" aria-pressed="${S.fcats.includes(c)}" data-fcat="${c}">${c}</button>`).join('')}</div></div>`:''}`;
// v18 관심 공간 카드: [카테고리 색 네모 아이콘] 이름 / 📍 분류 · 간략 주소 ........ [휴지통]
const favItem=k=>{const ad=shortAddr(P[k].addr),c=P[k].c;return `<div class="fv"><span class="fv-ic" style="--c:${CC[c]||'#E07B2E'}">${ico(c)}</span><div class="fv-tx"><h3>${esc(P[k].n)}</h3><p>${UI.pin}<span>${esc(c)}${ad?' · '+esc(ad):''}</span></p></div><button class="fv-del" data-fav="${k}" aria-label="${esc(P[k].n)} 관심 공간에서 삭제">${UI.trash}</button></div>`};
const newCourse=()=>`<button class="cc3 new" data-go="reg" aria-label="새 코스 만들기 · 웨이팅 등록하기"><span class="nw" aria-hidden="true">${UI.plus.replace(/width="22" height="22"/,'width="34" height="34"')}</span><span class="cc3-info"><b class="cc3-t">새 코스 만들기</b><span class="cc3-m">웨이팅 등록하기</span></span><span class="cc3-go">${UI.chev}</span></button>`;
const profile=()=>S.user?`<div class="prof"><span class="prof-av" aria-hidden="true">${IC.userF.replace(/width="22" height="22"/,'width="50" height="50"')}</span><div class="prof-tx"><b>${esc(S.user.id)}</b></div><button class="prof-lo" data-logout="1">로그아웃${UI.chev}</button></div>`:'';
// v2.4 마이페이지 (마이페이지 4~7 디자인): 흰 프로필 카드 · 밑줄 탭 · 내 코스(검색 + 필터 시트 · 선택 삭제) · 관심 공간(카테고리 · 영업중 · 정렬 · 선택 삭제 · 누르면 상세)
const CPER=[['all','전체 기간'],['today','오늘'],['7','최근 7일'],['30','최근 30일']],CSO=[['new','최신순'],['old','오래된순'],['wait','대기시간 긴 순']],FSO=[['def','기본순'],['near','거리 가까운 순'],['pop','인기순']];
const lblOf=(L,v)=>(L.find(x=>x[0]==v)||L[0])[1];
const MPSH='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/></svg>';
const MPFL='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
const MPCK='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const mpBox=(on,lbl,attr)=>`<button class="mpck${on?' on':''}" role="checkbox" aria-checked="${on}" aria-label="${lbl}" ${attr}>${on?MPCK:''}</button>`;
const mpProf=()=>{const u=S.user?S.user.id:'',m=usedMin();
 return `<section class="mpf" aria-label="내 정보"><span class="mpf-av" aria-hidden="true">${esc((u[0]||'?').toUpperCase())}</span><div class="mpf-tx"><div class="mpf-r"><h2>${esc(u)} 님</h2>${S.user?'<button class="mpf-lo" data-logout="1">로그아웃</button>':''}</div><p>${m?`대기시간 <b>${fm(m)}</b>을 알차게 썼어요`:'0차로 웨이팅 시간을 알차게 써보세요'}</p></div></section>`};
const mpTabs=()=>`<div class="mpt" role="tablist">${[['c','내 코스',S.courses.length],['f','관심 공간',S.favs.length]].map(([v,t,n])=>`<button role="tab" aria-selected="${S.seg==v}" class="${S.seg==v?'on':''}" data-seg="${v}">${t} <span>${n}</span></button>`).join('')}</div>`;
// 선택 모드에서 보이는 목록 (전체 선택 · 전체 삭제 기준)
const mpItems=()=>S.seg=='c'?cfilter().map(c=>c.id):favList();
// v2.4 체크박스는 항상 보임 · '전체 선택 n/N' 오른쪽 휴지통 = 고른 것 삭제 (고른 게 없으면 꺼짐)
const MPTR='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const mpSel=()=>{const ids=mpItems(),n=ids.filter(x=>S.mpick.includes(x)).length,all=ids.length>0&&n===ids.length,w=S.seg=='c'?'코스':'관심 공간';
 return ids.length?`<div class="mpl mpl-s"><span class="mpl-all">${mpBox(all,'전체 선택','data-mall="1"')}<span>전체 선택 <em>${n}/${ids.length}</em></span></span><button class="mpl-tr${n?' on':''}" data-mdel="1" ${n?'':'disabled'} aria-label="${n?`선택한 ${w} ${n}개 삭제`:`삭제할 ${w}를 선택하세요`}">${MPTR}${n?`<i>${n}</i>`:''}</button></div>`:''};
const mpLine=left=>`${left?`<div class="mpl">${left}</div>`:''}${mpSel()}`;
// 내 코스: 검색창 + 필터 버튼(코스 3개 이상일 때) · 아래 줄 '기간 · 정렬' + 선택
const cTools=()=>{const big=true;   // v2.5 코스 수와 상관없이 검색바·필터 항상 보임

 return (big?`<div class="mps"><label class="mps-in">${UI.searchS}<span class="vh">코스 검색</span><input id="cq" type="search" placeholder="음식점·장소 이름으로 검색" value="${esc(S.cq)}" autocomplete="off"></label><button class="mps-fl${S.cdate!='all'||S.csort!='new'?' on':''}" data-cfo="1" aria-label="기간·정렬 필터">${MPFL}</button></div>`:'')
 +mpLine(big?`<span class="mpl-t">${lblOf(CPER,S.cdate)} · ${lblOf(CSO,S.csort)}</span>`:'')};   // v2.4 코스가 적어 필터가 없을 땐 '전체 n개' 줄 대신 '전체 선택 0/n'
// 내 코스 카드: 진행 중 · 날짜 · 대기 / 제목 · 소요 시간 / 오른쪽 공유 / 노선도 막대
const mcCard=c=>{const live=S.active&&S.curId===c.id,ok=c.sel.every(k=>P[k]),tot=ok?ctot(c):0,cs={...c,sel:c.sel.filter(k=>P[k])},on=S.mpick.includes(c.id);
 const head=`<span class="mcc-m">${live?'<span class="mcc-live"><i></i>진행 중</span>':''}${cdate(c)} · 대기 ${fm(c.wait)}</span><span class="mcc-tt"><b>${esc(ctitle(c))} 코스</b>${ok?`<span>${fm(tot)}</span>`:''}</span>`;
 return `<article class="mcc${on?' on':''}"><div class="mcc-h">${mpBox(on,esc(ctitle(c))+' 코스 선택',`data-mck="${c.id}"`)}<button class="mcc-b" data-copen="${c.id}" aria-label="${esc(ctitle(c))} 코스 수정하기">${head}</button><button class="mcc-sh" data-share="${c.id}" aria-label="${esc(ctitle(c))} 코스 공유">${MPSH}</button></div>
${cs.sel.length?rtBar(cs,tot,k=>sx(k,c.stay,c.wait)?sx(k,c.stay,c.wait)+'분':'잠깐 들르기',k=>sx(k,c.stay,c.wait)):''}${missTxt(c)?`<span class="cc3-more">${missTxt(c)}</span>`:''}</article>`};
const mcList=()=>{const l=cfilter();return l.length?l.map(mcCard).join(''):'<div class="box sub c">조건에 맞는 코스가 없어요.<br>검색어나 기간을 바꿔보세요.</div>'};
// 관심 공간: [카테고리 ▾] [영업중] [정렬 ▾] ........ 선택
const mpDd=(key,open,cur,opts,blue,lbl)=>`<div class="rsd mpd${blue?' blue':''}${open?' open':''}">${open?`<button class="rsd-bg" data-mddx="1" aria-label="${lbl} 목록 닫기" tabindex="-1"></button>`:''}<button class="rsd-b" data-mddb="${key}" aria-haspopup="listbox" aria-expanded="${open}" aria-label="${lbl} · ${esc(lblOf(opts,cur))}"><span>${esc(lblOf(opts,cur))}</span>${UI.down}</button>${open?`<div class="rsd-m" role="listbox" aria-label="${lbl}">${opts.map(([v,t])=>`<button role="option" aria-selected="${v==cur}" class="${v==cur?'on':''}" data-mddo="${key}:${v}">${esc(t)}</button>`).join('')}</div>`:''}</div>`;
const fTools=()=>mpLine(`<span class="mpl-f">${mpDd('fcat',S.mdd=='fcat',S.fcats[0]||'',[['','전체'],...CATS4.map(c=>[c,c])],true,'장소 카테고리')}<button class="mpo${S.fonow?' on':''}" data-fonow="1" aria-pressed="${S.fonow}">영업중</button>${mpDd('fsort',S.mdd=='fsort',S.fsort,FSO,false,'정렬')}</span>`);
// 관심 공간 카드: 누르면 아래로 상세 설명 (선택 모드에서는 선택)
const mfItem=k=>{const ad=shortAddr(P[k].addr),c=P[k].c,on=S.mpick.includes(k),op=S.ffoc===k;
 const body=`<span class="mfv-ic" style="--c:${CC[c]||'#E07B2E'}">${ico(c)}</span><span class="mfv-tx"><b>${esc(P[k].n)}</b><span>${UI.pin}<span>${esc(c)}${ad?' · '+esc(ad):''}</span></span></span>`;
 return `<div class="mfv${on?' on':''}${op?' open':''}"><div class="mfv-r">${mpBox(on,esc(P[k].n)+' 선택',`data-mck="${k}"`)}<button class="mfv-b" data-ffoc="${k}" aria-expanded="${op}" aria-label="${esc(P[k].n)} 상세 설명 ${op?'접기':'보기'}">${body}</button><a class="mfv-go" href="${esc(kakaoLink(k))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(P[k].n)} 카카오맵 길찾기">${MAPI}</a></div>${op?dtl(k,{noRoute:true}):''}</div>`};
// 아래 고정 바 (선택 모드): 선택 삭제(왼쪽) · 취소(오른쪽)
const mpDelBar=()=>{const ids=mpItems(),n=ids.filter(x=>S.mpick.includes(x)).length,all=n>0&&n===ids.length,w=S.seg=='c'?'코스':'공간';   // 모두 고르면 '전체 삭제 N' · 일부면 '선택 삭제 N'
 return `<div class="mpdb"><button class="btn mpdb-d" ${all?'data-mdelall="1"':'data-mdel="1"'} ${n?'':'disabled'}>${n?`${all?'전체 삭제':'선택 삭제'} ${n}`:`${w}를 선택하세요`}</button></div>`};
// 내 코스 필터 시트: 기간 · 정렬 (적용하기 왼쪽 · 초기화 오른쪽)
const cfSheet=()=>{if(!S.cfOpen||S.i!=='my')return '';const d=S.cfd,an=S.cfNew;S.cfNew=false;
 const grp=(t,key,L)=>`<div class="cfs-g"><h4>${t}</h4><div class="cfs-o" role="group" aria-label="${t}">${L.map(([v,x])=>`<button class="cfs-c${d[key]==v?' on':''}" aria-pressed="${d[key]==v}" data-cfv="${key}:${v}">${x}</button>`).join('')}</div></div>`;
 return `<div class="rs cfs${an?'':' still'}" role="dialog" aria-modal="true" aria-labelledby="cfsh"><button class="rs-bg" data-cfx="1" aria-label="닫기"></button><div class="rs-p cfs-p"><span class="rgs-hd" aria-hidden="true"></span><div class="cfs-t"><h3 id="cfsh">필터</h3><button class="cfs-x" data-cfx="1" aria-label="닫기">${UI.x}</button></div>
${grp('기간','p',CPER)}${grp('정렬','s',CSO)}
<div class="cfs-b"><button class="btn" data-cfa="1">적용하기</button><button class="btn g" data-cfr="1">초기화</button></div></div></div>`};
const my=()=>{if(S.msel&&S.msel!==S.seg)S.msel=null;
 const body=`${mpProf()}${mpTabs()}`+(S.seg=='c'
  ?(S.courses.length?cTools()+`<div class="clist mpc"><div class="dc" id="cl">${mcList()}</div>${newCourse()}</div>`:`<div class="clist mpc">${newCourse()}</div>`)
  :(favMiss.length&&!placesFinal?`<p class="sub c mt">저장한 관심 공간 ${favMiss.length}곳을 불러오는 중이에요</p>`:'')+(S.favs.length?fTools()+`<div class="mfl">${favList().length?favList().map(mfItem).join(''):'<div class="box sub c">조건에 맞는 관심 공간이 없어요.<br>필터를 바꿔보세요.</div>'}</div>`:'<div class="box sub c">지도 장소 목록의 ♡를 눌러 저장해보세요.</div>'));
 return frame(body,'')+cfSheet()};   // v2.4 아래 빨간 삭제 바 없음 (휴지통 아이콘으로)
// v1.2 마이페이지 B안: 파란 프로필 배너 (로그아웃은 배너 오른쪽 위)
const usedMin=()=>S.courses.reduce((a,c)=>a+(c.sel.every(k=>P[k])?ctot(c):0),0);
const profile2=()=>{const u=S.user?S.user.id:'',m=usedMin();
 return `<section class="pfb" aria-label="내 정보"><div class="pfb-t"><h2>마이페이지</h2>${S.user?'<button class="pfb-lo" data-logout="1">로그아웃</button>':''}</div>
<div class="pfb-u"><span class="pfb-av" aria-hidden="true">${esc((u[0]||'?').toUpperCase())}</span><span class="pfb-tx"><b>${esc(u)} 님</b><span>${m?`지금까지 대기시간 ${fm(m)}을 알차게 썼어요`:'0차로 웨이팅 시간을 알차게 써보세요'}</span></span></div></section>`};
// v1.2 코스 카드 (타임라인): 카드를 누르면 코스 수정(오늘의 0차 코스) 화면 · 아래 '공유' 버튼
const ccard=c=>{const live=S.active&&S.curId===c.id,ok=c.sel.every(k=>P[k]),tot=ok?ctot(c):0;   // v1.9 코스 탭 추천 코스와 같은 노선도형 카드 (공유 · 삭제는 그대로)
 const cs={...c,sel:c.sel.filter(k=>P[k])};
 return `<div class="mcd mcd2"><div class="rh rh2 rcf2"><div class="rcf2-h"><button class="rh-h" data-copen="${c.id}" aria-label="${esc(ctitle(c))} 코스 수정하기"><b>${esc(ctitle(c))} 코스</b>${ok?`<span class="rh-tt">${fm(tot)}</span>`:''}</button>${live?'<span class="mcd-live">진행 중</span>':''}<button class="rcc-bm rcf-bm rcf-go" data-copen="${c.id}" aria-label="${esc(ctitle(c))} 코스 열기">${UI.chev}</button></div>
<p class="mcd2-m">${cdate(c)} · 대기 ${fm(c.wait)}</p>
${cs.sel.length?rtBar(cs,tot,k=>sx(k,c.stay,c.wait)?sx(k,c.stay,c.wait)+'분':'잠깐 들르기'):''}${missTxt(c)?`<span class="cc3-more">${missTxt(c)}</span>`:''}</div>
<div class="mcd-ft"><button class="mcd-sh" data-share="${c.id}">${SHI}공유</button><button class="mcd-del" data-del="${c.id}" aria-label="${esc(ctitle(c))} 코스 삭제">${UI.trash.replace(/width="\d+" height="\d+"/,'width="20" height="20"')}</button></div></div>`};
const SHI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12v7.5h14V12"/></svg>';
// v1.2 공유 시트 (C안): 미리보기 카드 + 카카오톡 · 링크 복사 · 이미지 저장 · 더보기
const shareCourse=()=>S.courses.find(x=>x.id===S.shareId);
// 0차에 공유하기: 공유한 코스를 '코스' 탭(추천 코스 목록)에 함께 보여줌 (이 기기 localStorage · 0cha:shared)
const SHRK='0cha:shared';
const sharedRaw=()=>{const v=readJSON(SHRK);return Array.isArray(v)?v.filter(r=>r&&Number.isFinite(r.id)&&Array.isArray(r.sel)&&r.sel.length):[]};
const sharedRec=()=>sharedRaw().map(r=>{const h=hydrate(r);return h._miss||h.sel.length<1?null:{id:'s'+r.id+'_'+encodeURIComponent(r.by||''),t:String(r.t||'0차 코스').slice(0,40),by:r.by||'',sel:h.sel,stay:h.stay,m:rcMet(h.sel),shared:true}}).filter(Boolean);
const recFind=id=>sharedRec().find(x=>x.id==id)||recCourses().find(x=>x.id==id);
function shareTo0(c){if(c._miss){liveToast('코스 장소를 아직 불러오는 중이에요');return false}
 const r=toRaw(c),by=S.user?S.user.id:'',l=sharedRaw().filter(x=>!(x.id===c.id&&(x.by||'')===by));
 l.unshift({id:c.id,by,t:`${ctitle(c)} 코스`,sel:r.sel,stay:r.stay,area:c.area||'',at:Date.now()});
 try{localStorage.setItem(SHRK,JSON.stringify(l.slice(0,100)))}catch(e){liveToast('공유하지 못했어요');return false}
 return true}
const shareUrl=()=>location.origin+location.pathname;
const shareTitle=c=>`웨이팅 ${fm(c.wait)}, ${c.area||'근처'}에서 ${fm(ctot(c))} 알차게`;
const shareText=c=>`${S.user?S.user.id+' 님의 ':''}0차 코스\n${shareTitle(c)}\n${c.sel.filter(k=>P[k]).map((k,j)=>(j+1)+'. '+P[k].n).join(' → ')}`;
const shareSheet=()=>{const c=shareCourse();if(!c)return '';
 return `<div class="rs" role="dialog" aria-modal="true" aria-label="코스 공유하기"><button class="rs-bg" data-shx="1" aria-label="닫기"></button><div class="rs-p shs"><h3>코스 공유하기</h3>
<div class="sh-card"><p class="sh-by">${LOGO}<span>${S.user?esc(S.user.id)+' 님의 ':''}0차 코스</span></p><b>${esc(shareTitle(c))}</b><p class="sh-rt">${c.sel.filter(k=>P[k]).map((k,j)=>`<span><i class="dot" style="background:${colr(j)}">${j+1}</i>${esc(P[k].n)}</span>`).join('<em aria-hidden="true">→</em>')}</p></div>
<div class="sh-ops"><button data-shk="1"><span class="k">${KAKI}</span>카카오톡</button><button data-shl="1"><span>${LNKI}</span>링크 복사</button><button data-shi="1"><span>${IMGI}</span>이미지 저장</button><button data-sh0="1"><span class="z">${LOGO}</span>0차에 공유하기</button></div>
<button class="btn g" data-shx="1">닫기</button></div></div>`};
const KAKI='<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 4c-4.7 0-8.5 2.9-8.5 6.6 0 2.4 1.6 4.5 4 5.6l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6h.9c4.7 0 8.5-2.9 8.5-6.7S16.7 4 12 4z"/></svg>';
const LNKI='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
const IMGI='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-5-5-8 8"/></svg>';
const MORI='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>';
async function copyTxt(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e2){return false}}}
async function shareMore(c){const t=shareText(c),u=shareUrl();if(navigator.share){try{await navigator.share({title:'0차 코스',text:t,url:u});return}catch(e){if(e&&e.name==='AbortError')return}}liveToast(await copyTxt(t+'\n'+u)?'공유 내용을 복사했어요':'이 기기에서는 공유할 수 없어요')}
// 카카오톡: 카카오 JS SDK(공유)를 그때 불러와 지도와 같은 앱 키로 초기화. 안 되면 기기 공유 → 복사 순으로 대체
function kakaoKey(){const s=document.querySelector('script[src*="dapi.kakao.com"]');const m=s&&/appkey=([^&]+)/.exec(s.src);return m?m[1]:''}
function loadKakaoSdk(){return new Promise((ok,no)=>{if(window.Kakao&&Kakao.Share)return ok();const sc=document.createElement('script');sc.src='https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js';sc.crossOrigin='anonymous';sc.onload=()=>ok();sc.onerror=no;document.head.appendChild(sc)})}
async function shareKakao(c){try{await loadKakaoSdk();if(!Kakao.isInitialized())Kakao.init(kakaoKey());const u=shareUrl();Kakao.Share.sendDefault({objectType:'text',text:shareText(c),link:{mobileWebUrl:u,webUrl:u},buttonTitle:'0차에서 보기'})}catch(e){liveToast('카카오톡 공유를 열 수 없어 다른 방법으로 공유할게요');shareMore(c)}}
// 이미지 저장: 미리보기 카드를 1080×1080 PNG로 그려서 내려받기
function shareImage(c){const W=1080,cv=document.createElement('canvas');cv.width=W;cv.height=W;const x=cv.getContext('2d'),F='"Pretendard","Noto Sans KR",-apple-system,sans-serif';
 x.fillStyle='#F3F6FE';x.fillRect(0,0,W,W);x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(70,70,W-140,W-140,56):x.rect(70,70,W-140,W-140);x.fill();
 x.lineWidth=16;x.strokeStyle='#E6EBF5';x.beginPath();x.arc(190,200,44,0,Math.PI*2);x.stroke();x.strokeStyle='#4169E1';x.lineCap='round';x.beginPath();x.arc(190,200,44,-Math.PI/2,-Math.PI/2+Math.PI*2*.7);x.stroke();x.fillStyle='#E07B2E';x.beginPath();x.arc(190,156,12,0,Math.PI*2);x.fill();
 x.fillStyle='#4A5878';x.font=`700 38px ${F}`;x.fillText((S.user?S.user.id+' 님의 ':'')+'0차 코스',264,214);
 const wrap=(t,y,size,col,max)=>{x.fillStyle=col;x.font=`900 ${size}px ${F}`;let line='',yy=y;for(const ch of t){if(x.measureText(line+ch).width>max){x.fillText(line,150,yy);line=ch.trim();yy+=size*1.3}else line+=ch}x.fillText(line,150,yy);return yy};
 let y=wrap(shareTitle(c),400,72,'#1F2D5B',W-300)+110;
 c.sel.filter(k=>P[k]).slice(0,5).forEach((k,j)=>{x.fillStyle=colr(j);x.beginPath();x.arc(178,y-18,28,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.font=`800 30px ${F}`;x.textAlign='center';x.fillText(j+1,178,y-7);x.textAlign='left';x.fillStyle='#1F2D5B';x.font=`700 44px ${F}`;x.fillText(P[k].n.length>16?P[k].n.slice(0,15)+'…':P[k].n,230,y);y+=92});
 x.fillStyle='#6B7A99';x.font=`600 32px ${F}`;x.fillText('웨이팅, 이제 0차로.',150,W-140);
 cv.toBlob(b=>{if(!b){liveToast('이미지를 만들지 못했어요');return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`0cha-${(c.area||'course').replace(/\s+/g,'')}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);liveToast('코스 이미지를 저장했어요')},'image/png')}
// 코스 상세: 하단은 '다시 시작(주) + 장소 바꾸기' 한 줄. 삭제는 자주 쓰지 않으므로 본문 맨 아래로
const mc=()=>{const c=S.courses.find(x=>x.id==S.cid);if(!c)return my();const h=gtTl(legs(c.sel.filter(k=>P[k]),c.stay,locOf(c),c.wait),{label:'코스 상세'});   // v2.2 공통 타임라인
 return frame(`${ttl(esc(ctitle(c)),'참고','저장 당시 대기시간 기준이에요. 장소·순서·체류 시간을 수정하거나 이 코스로 다시 시작할 수 있어요.',{back:backBtn('my','내 코스')})}<p class="cs-r">${title(c)}</p><p class="sub">${cdate(c)} · ${esc(c.area||'성수동')}</p>${missTxt(c)?`<p class="sub err mt">${missTxt(c)}${placesFinal?' (데이터에서 빠진 장소예요. 수정하면 그 장소는 코스에서 빠져요)':' · 잠시 후 다시 확인해주세요'}</p>`:''}
<div class="row nowrap"><div class="box mini"><span class="sub">대기</span><br><b>${fm(c.wait)}</b></div><div class="box mini"><span class="sub">코스</span><br><b>${fm(ctot(c))}</b></div><div class="box mini"><span class="sub">도보 왕복</span><br><b>${fm(cwalk(c))}</b></div></div>${h}<button class="dl" data-del="${c.id}">이 코스 삭제</button>`,
 `<div class="duo w32"><button class="btn" data-redo="${c.id}">이 코스로 다시 시작</button><button class="btn g" data-edit="${c.id}">장소 바꾸기</button></div>`)};

/* ---------- 로그인 ---------- */
// 마이페이지 · 웨이팅 시간 등록(홈 버튼 · 하단 등록 버튼) 등 로그인이 필요한 화면은 로그인 후 원래 가려던 곳으로 이동
const LOCK='0cha:locask';const locAsked=()=>{try{return !!localStorage.getItem(LOCK)}catch(e){return true}};
const NEED_LOGIN=['reg','map','confirm','prog','my','mc'];   // 코스(추천 코스·코스 상세)는 로그인 없이 둘러보기 가능
const lsv=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||22}" height="${w||22}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const LGI={
 user:lsv('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-3.6 3.4-5.5 7.5-5.5s7.5 1.9 7.5 5.5"/>'),
 lock:lsv('<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.6v2.4"/>'),
 eye:lsv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 eyeOff:lsv('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.6M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5.1-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
 check:lsv('<path d="m5.5 12.5 4 4 9-9"/>',14),
 arrow:lsv('<path d="M5 12h14M13 6l6 6-6 6"/>',22),
 apple:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#111" d="M16.37 12.62c-.03-2.7 2.2-4 2.3-4.06-1.26-1.83-3.2-2.08-3.89-2.11-1.65-.17-3.23.97-4.07.97-.85 0-2.14-.95-3.52-.92-1.8.03-3.47 1.05-4.4 2.67-1.88 3.26-.48 8.08 1.35 10.73.9 1.29 1.96 2.74 3.36 2.69 1.35-.05 1.86-.87 3.49-.87 1.63 0 2.09.87 3.51.84 1.45-.02 2.37-1.31 3.26-2.61 1.03-1.5 1.45-2.95 1.47-3.03-.03-.01-2.83-1.08-2.86-4.3zM13.7 4.71c.74-.9 1.24-2.15 1.1-3.4-1.07.04-2.36.71-3.13 1.61-.69.8-1.29 2.07-1.13 3.3 1.19.09 2.41-.61 3.16-1.51z"/></svg>',
 google:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>',
 naver:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#03C75A" d="M16.27 12.85 7.38 0H0v24h7.73V11.16L16.62 24H24V0h-7.73z"/></svg>'};
// v18: 상단 [로그인 | 회원가입] 탭 · 로그인 상태 유지 + 비밀번호 찾기 한 줄 · 아래 '아직 회원이 아니신가요? 회원가입'
const lgTabs=a=>`<div class="lg-tabs" role="tablist" aria-label="로그인 · 회원가입"><button role="tab" aria-selected="${a=='login'}" class="${a=='login'?'on':''}" data-lnk="login">로그인</button><button role="tab" aria-selected="${a=='join'}" class="${a=='join'?'on':''}" data-lnk="join">회원가입</button></div>`;
const login=()=>`<div class="lg">
<div class="lg-top"><button class="logo" data-go="home" aria-label="0차 홈으로 이동">${LOGO}<span>0차</span></button></div>
<div class="lg-main">
<h1 class="vh">0차 로그인</h1>
${lgTabs('login')}
<form id="lgf" class="lg-form" novalidate>
<div class="lg-f"><span class="lg-ic">${LGI.user}</span><input id="lid" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="아이디를 입력해주세요" value="${esc(S.lid)}" aria-label="아이디"></div>
<div class="lg-f"><span class="lg-ic">${LGI.lock}</span><input id="lpw" type="password" autocomplete="current-password" placeholder="비밀번호를 입력해주세요" value="${esc(S.lpw)}" aria-label="비밀번호"><button type="button" class="lg-eye" data-lgeye="lpw" aria-pressed="false" aria-label="비밀번호 보기">${LGI.eyeOff}</button></div>
${S.lerr?`<p class="lg-err" id="lgerr" role="alert">${esc(S.lerr)}</p>`:''}
<div class="lg-row"><label class="lg-keep"><input type="checkbox" id="lkeep" ${S.lkeep?'checked':''}><span class="lg-cb" aria-hidden="true">${LGI.check}</span>로그인 상태 유지</label></div>
<button type="submit" class="lg-btn"${S.lbusy?' disabled':''}>${S.lbusy?'로그인 중…':'로그인 '+LGI.arrow}</button>
</form>
<div class="lg-or"><span>간편 로그인</span></div>
<div class="lg-sns"><button data-sns="apple" aria-label="Apple로 로그인">${LGI.apple}</button><button data-sns="google" aria-label="Google로 로그인">${LGI.google}</button><button data-sns="naver" aria-label="네이버로 로그인">${LGI.naver}</button></div>
</div>
<p class="lg-bot">아직 회원이 아니신가요?<button class="em" data-lnk="join">회원가입${UI.chevS}</button></p></div>${toastH()}`;
const joinScr=()=>`<div class="lg">
<div class="lg-top"><button class="logo" data-go="home" aria-label="0차 홈으로 이동">${LOGO}<span>0차</span></button></div>
<div class="lg-main">
<h1 class="vh">0차 회원가입</h1>
${lgTabs('join')}
<form id="jf" class="lg-form" novalidate>
<div class="lg-f"><span class="lg-ic">${LGI.user}</span><input id="jid" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" placeholder="아이디 (영문·숫자·_ 4~20자)" value="${esc(S.jid)}" aria-label="아이디"></div>
<div class="lg-f"><span class="lg-ic">${LGI.lock}</span><input id="jpw" type="password" autocomplete="new-password" placeholder="비밀번호 (4자 이상)" value="${esc(S.jpw)}" aria-label="비밀번호"><button type="button" class="lg-eye" data-lgeye="jpw" aria-pressed="false" aria-label="비밀번호 보기">${LGI.eyeOff}</button></div>
<div class="lg-f"><span class="lg-ic">${LGI.lock}</span><input id="jpw2" type="password" autocomplete="new-password" placeholder="비밀번호를 한 번 더 입력해주세요" value="${esc(S.jpw2)}" aria-label="비밀번호 확인"><button type="button" class="lg-eye" data-lgeye="jpw2" aria-pressed="false" aria-label="비밀번호 확인 보기">${LGI.eyeOff}</button></div>
${S.jerr?`<p class="lg-err" id="jgerr" role="alert">${esc(S.jerr)}</p>`:''}
<button type="submit" class="lg-btn mt2"${S.lbusy?' disabled':''}>${S.lbusy?'가입 중…':'회원가입 '+LGI.arrow}</button>
</form>
</div>
<p class="lg-bot">이미 회원이신가요?<button class="em" data-lnk="login">로그인${UI.chevS}</button></p></div>${toastH()}`;
const SNS={apple:'Apple',google:'Google',naver:'네이버'};
function signIn(id,via){
 saveFavs();saveCourses();S.user={id,via};S.lpw='';S.lerr='';loadAccount();mergeGuest();   // 이 계정의 관심 공간 · 코스 불러오기
 try{if(S.lkeep)localStorage.setItem(AUTH,JSON.stringify(S.user));else localStorage.removeItem(AUTH)}catch(e){}
 if(!S.wr)loadWr(false);   // 로그아웃 전에 등록해 둔 웨이팅 정보 복원 (대기 완료 예정 시각 전까지)
 S.i=S.after&&S.after!='login'?S.after:'home';S.after=null;
 draw()}   // v2.0 로그인 환영 알림 없음
function signOut(){
 saveFavs();saveCourses();   // 마지막 상태를 계정 저장소에 남긴 뒤
 S.user=null;S.lid='';S.lpw='';clearAccount();cLast=JSON.stringify([]);   // 화면에서만 지움 (다시 로그인하면 그대로 나옴)
 S.active=false;S.start=null;S.sel=[];S.stay={};S.focus=null;S.cid=null;S.editId=null;S.curId=null;S.fin=null;   // 진행·작성 중이던 코스도 정리
 S.nfired={};S.nlog=[];S.unread=0;S.nopen=false;S.rsheet=false;S.wadj=false;S.picked=false;S.wsrch=false;S.wr=null;wrLast='-';S.wq='';S.sugg=[];S.res=[];S.rstat='';S.sgst='';S.seg='c';   // 웨이팅 정보는 저장소(0cha:wr · 계정 표시)에 남겨 두고 화면에서만 지움
 try{localStorage.removeItem(AUTH)}catch(e){}S.i='home';toast('로그아웃했어요')}

/* ---------- 렌더 ---------- */
/* ---------- 온보딩 (첫 방문 3장 · 건너뛰기 · 좌우로 넘기기) ---------- */
// v1.8 온보딩 3장 (그림으로 사용 방법: 등록 → 다녀오기 → 복귀) · 위 진행 막대 + 건너뛰기 · 제목 · 설명 · 그림 · 아래 큰 버튼
const OBS=[
 {t:'줄 서면서<br>웨이팅만 등록하세요',s:'장소를 고르고 대기 시간을 맞추면<br>바로 코스를 추천해드려요.',art:()=>`<svg viewBox="0 0 330 400" role="img" aria-label="줄 서 있는 사람이 휴대폰으로 웨이팅 장소와 60분을 입력하고 등록 버튼을 누르는 그림"><defs><filter id="sh1" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1F2D5B" flood-opacity="0.14"/></filter></defs><circle cx="165" cy="210" r="160" fill="#EEF2FD"/><rect x="0" y="302" width="330" height="3" rx="1.5" fill="#D5DCEC"/><defs><clipPath id="awa"><path d="M8 186H158L166 212a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0a11.86 11.86 0 0 1 -23.71 0L8 186z"/></clipPath><linearGradient id="gla" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4ECFB"/><stop offset="1" stop-color="#C9D6F2"/></linearGradient></defs><ellipse cx="83.0" cy="304" rx="93.0" ry="6" fill="#1F2D5B" opacity="0.07"/><rect x="8" y="156" width="150" height="146" fill="#FFFFFF"/><rect x="148" y="156" width="10" height="146" fill="#EEF2FA"/><rect x="2" y="146" width="162" height="12" rx="4" fill="#2A3557"/><rect x="56.0" y="162" width="54" height="20" rx="6" fill="#141B33"/><circle cx="67.0" cy="172" r="3" fill="#FFD36E"/><text x="88.0" y="176.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#FFFFFF" letter-spacing="0.5">맛집</text><g clip-path="url(#awa)"><rect x="0.0" y="186" width="24.2" height="34" fill="#E5484D"/><rect x="23.7" y="186" width="24.2" height="34" fill="#FFF4F4"/><rect x="47.4" y="186" width="24.2" height="34" fill="#E5484D"/><rect x="71.1" y="186" width="24.2" height="34" fill="#FFF4F4"/><rect x="94.9" y="186" width="24.2" height="34" fill="#E5484D"/><rect x="118.6" y="186" width="24.2" height="34" fill="#FFF4F4"/><rect x="142.3" y="186" width="24.2" height="34" fill="#E5484D"/><rect x="0" y="186" width="166" height="4" fill="#000" opacity="0.08"/></g><rect x="18" y="228" width="72" height="48" rx="5" fill="url(#gla)" stroke="#2A3557" stroke-width="3"/><path d="M54.0 228v48" stroke="#2A3557" stroke-width="2.5"/><path d="M26 258l14-14M26 270l22-22M62.0 254l10-10" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/><rect x="14" y="276" width="80" height="6" rx="3" fill="#2A3557"/><rect x="106" y="224" width="34" height="78" rx="4" fill="#3D4A70"/><rect x="112" y="232" width="22" height="31" rx="3" fill="url(#gla)"/><circle cx="132" cy="274" r="2.4" fill="#FFD36E"/><rect x="111" y="265" width="24" height="11" rx="2" fill="#FFFFFF"/><text x="123.0" y="273.4" text-anchor="middle" font-size="7.5" font-weight="900" fill="#1F7A47">OPEN</text><path d="M146 302l3-16h14l3 16z" fill="#C97B4A"/><ellipse cx="156" cy="276" rx="7" ry="11" fill="#2E9E5B"/><ellipse cx="149" cy="281" rx="6" ry="8" fill="#3FB56F" transform="rotate(-25 149 281)"/><ellipse cx="163" cy="282" rx="6" ry="8" fill="#279150" transform="rotate(25 163 282)"/><rect x="2" y="298" width="162" height="6" rx="2" fill="#DCE3F1"/><g transform="translate(40 326) scale(0.86 0.86)"><ellipse cx="0" cy="1" rx="20" ry="4" fill="#1F2D5B" opacity="0.1"/><rect x="-3" y="-52" width="10" height="48" rx="5" fill="#2F3957"/><path d="M-2 -6h11q3 0 3 4v2h-14z" fill="#1F2D5B"/><rect x="-8" y="-52" width="10" height="48" rx="5" fill="#3D4A70"/><path d="M-14 0v-2q0-4 4-4h12v6z" fill="#141B33"/><path d="M12 -112C18 -98 17 -84 9 -78C5 -84 3 -94 4 -104z" fill="#3B2A22"/><path d="M-6 -88L10 -60" stroke="#997E42" stroke-width="2.2"/><rect x="5" y="-64" width="17" height="15" rx="4" fill="#FFD36E"/><rect x="5" y="-64" width="17" height="4" rx="2" fill="#D8B35D"/><rect x="-13" y="-91" width="26" height="45" rx="11" fill="#E8A87C"/><g transform="rotate(14 0 -84)"><rect x="-4.5" y="-86" width="9" height="36" rx="4.5" fill="#BE8965"/><circle cx="0" cy="-50" r="4.6" fill="#F4C7A1"/></g><rect x="-3.5" y="-98" width="7" height="9" rx="2" fill="#E2A982"/><g transform="translate(0 0)"><circle cx="0" cy="-106" r="13" fill="#F4C7A1"/><circle cx="-13" cy="-104" r="2.6" fill="#F4C7A1"/><path d="M12 -103C15 -117 2 -124 -8 -119C-13 -116 -14 -111 -12 -109C-6 -112 1 -112 4 -106C5 -101 8 -98 12 -103z" fill="#3B2A22"/><circle cx="4.5" cy="-104" r="2.6" fill="#E2A982"/><circle cx="-6" cy="-106" r="1.5" fill="#141B33"/></g></g><g transform="translate(84 326) scale(0.86 0.86)"><ellipse cx="0" cy="1" rx="20" ry="4" fill="#1F2D5B" opacity="0.1"/><rect x="-3" y="-52" width="10" height="48" rx="5" fill="#202943"/><path d="M-2 -6h11q3 0 3 4v2h-14z" fill="#1F2D5B"/><rect x="-8" y="-52" width="10" height="48" rx="5" fill="#2A3557"/><path d="M-14 0v-2q0-4 4-4h12v6z" fill="#141B33"/><rect x="-13" y="-91" width="26" height="45" rx="11" fill="#2E9E5B"/><g transform="rotate(14 0 -84)"><rect x="-4.5" y="-86" width="9" height="36" rx="4.5" fill="#25814A"/><circle cx="0" cy="-50" r="4.6" fill="#F4C7A1"/></g><rect x="-3.5" y="-98" width="7" height="9" rx="2" fill="#E2A982"/><g transform="translate(0 0)"><circle cx="0" cy="-106" r="13" fill="#F4C7A1"/><circle cx="-13" cy="-104" r="2.6" fill="#F4C7A1"/><path d="M12 -103C15 -117 2 -124 -8 -119C-13 -116 -14 -111 -12 -109C-6 -112 1 -112 4 -106C5 -101 8 -98 12 -103z" fill="#141B33"/><circle cx="4.5" cy="-104" r="2.6" fill="#E2A982"/><circle cx="-6" cy="-106" r="1.5" fill="#141B33"/></g></g><g transform="translate(134 326) scale(0.86 0.86)"><ellipse cx="0" cy="1" rx="20" ry="4" fill="#1F2D5B" opacity="0.1"/><rect x="-3" y="-52" width="10" height="48" rx="5" fill="#182346"/><path d="M-2 -6h11q3 0 3 4v2h-14z" fill="#1F2D5B"/><rect x="-8" y="-52" width="10" height="48" rx="5" fill="#1F2D5B"/><path d="M-14 0v-2q0-4 4-4h12v6z" fill="#141B33"/><rect x="-13" y="-91" width="26" height="45" rx="11" fill="#4169E1"/><path d="M0 -84L-3 -64L-16 -72" fill="none" stroke="#3556B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="-27" y="-86" width="10" height="17" rx="2.5" fill="#141B33" transform="rotate(-12 -22 -77)"/><rect x="-25.5" y="-84" width="7" height="12" rx="1.5" fill="#6E93F0" transform="rotate(-12 -22 -77)"/><circle cx="-17" cy="-72" r="4.6" fill="#F4C7A1"/><rect x="-3.5" y="-98" width="7" height="9" rx="2" fill="#E2A982"/><g transform="translate(0 0)" transform="rotate(-8 0 -104)"><circle cx="0" cy="-106" r="13" fill="#F4C7A1"/><circle cx="-13" cy="-104" r="2.6" fill="#F4C7A1"/><path d="M12 -103C15 -117 2 -124 -8 -119C-13 -116 -14 -111 -12 -109C-6 -112 1 -112 4 -106C5 -101 8 -98 12 -103z" fill="#2A1E1A"/><circle cx="4.5" cy="-104" r="2.6" fill="#E2A982"/><circle cx="-6" cy="-106" r="1.5" fill="#141B33"/></g></g><g filter="url(#sh1)"><rect x="168" y="70" width="150" height="312" rx="26" fill="#141B33"/><rect x="174" y="76" width="138" height="300" rx="21" fill="#FFFFFF"/></g><rect x="225" y="86" width="36" height="5" rx="2.5" fill="#E3E8F4"/><text x="184" y="118" font-size="11" font-weight="700" fill="#6B7A99">어디서 기다려요?</text><rect x="182" y="126" width="122" height="34" rx="10" fill="#F3F6FE"/><path d="M196 152c-5-6-7-9-7-12a7 7 0 1 1 14 0c0 3-2 6-7 12z" fill="#E5484D"/><circle cx="196" cy="140" r="2.6" fill="#FFFFFF"/><text x="209" y="148" font-size="12.5" font-weight="800" fill="#141B33">성수 ○○식당</text><text x="184" y="190" font-size="11" font-weight="700" fill="#6B7A99">얼마나 기다려요?</text><rect x="182" y="198" width="122" height="56" rx="12" fill="#F3F6FE"/><circle cx="204" cy="226" r="14" fill="#FFFFFF" stroke="#D5DCEC" stroke-width="1.5"/><path d="M198 226h12" stroke="#3D4A70" stroke-width="2.4" stroke-linecap="round"/><text x="243" y="234" text-anchor="middle" font-size="22" font-weight="900" fill="#141B33">60<tspan font-size="13" font-weight="800">분</tspan></text><circle cx="282" cy="226" r="14" fill="#4169E1"/><path d="M276 226h12M282 220v12" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><text x="243" y="276" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F7A47">오후 1:40쯤 입장해요</text><rect x="182" y="318" width="122" height="40" rx="12" fill="#4169E1"/><text x="243" y="343" text-anchor="middle" font-size="13.5" font-weight="800" fill="#FFFFFF">웨이팅 등록</text><circle cx="292" cy="346" r="16" fill="#4169E1" opacity="0.25"/><circle cx="292" cy="346" r="22" fill="none" stroke="#4169E1" stroke-width="2" opacity="0.3"/><path d="M290 344l0 26 7-6 5 11 6-3-5-10 9-1z" fill="#FFFFFF" stroke="#141B33" stroke-width="2" stroke-linejoin="round"/></svg>`},
 {t:'추천 코스를 따라<br>근처를 다녀와요',s:'이동 시간까지 계산한 코스라<br>시간 안에 돌아올 수 있어요.',art:()=>`<svg viewBox="0 0 330 400" role="img" aria-label="지도 위에서 웨이팅 장소에서 카페, 소품샵을 거쳐 다시 웨이팅 장소로 돌아오는 코스 그림"><defs><filter id="sh2" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1F2D5B" flood-opacity="0.14"/></filter></defs><rect x="4" y="14" width="322" height="376" rx="26" fill="#EEF2F8"/><path d="M4 128H326M4 276H326M108 14V390M236 14V390" stroke="#FFFFFF" stroke-width="14"/><ellipse cx="290" cy="340" rx="44" ry="34" fill="#D8EEDD"/><ellipse cx="44" cy="62" rx="30" ry="24" fill="#D8EEDD"/><rect x="128" y="150" width="88" height="106" rx="8" fill="#E3E8F4"/><rect x="20" y="150" width="70" height="106" rx="8" fill="#E3E8F4"/><path d="M80 318 L160 96" stroke="#4169E1" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M160 96 L276 206" stroke="#2E9E5B" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M276 206 L80 318" stroke="#9AA6C4" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><rect x="92" y="212" width="72" height="28" rx="14" fill="#FFFFFF"/><text x="128.0" y="231" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3D4A70">도보 3분</text><rect x="196" y="262" width="72" height="28" rx="14" fill="#FFFFFF"/><text x="232.0" y="281" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3D4A70">도보 3분</text><g filter="url(#sh2)"><path d="M80 318c-13-15-20-23-20-32a20 20 0 1 1 40 0c0 9-7 17-20 32z" fill="#141B33"/><circle cx="80" cy="286" r="11" fill="#FFFFFF"/><path d="M76 279v6M80 279v6M84 279v6M76 285h8M80 285v8" stroke="#141B33" stroke-width="1.8" stroke-linecap="round"/><path d="M160 96c-13-15-20-23-20-32a20 20 0 1 1 40 0c0 9-7 17-20 32z" fill="#4169E1"/><circle cx="160" cy="64" r="11" fill="#FFFFFF"/><path d="M154 60h10v7a5 5 0 0 1-5 5h0a5 5 0 0 1-5-5z" fill="#4169E1"/><path d="M164 62h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#4169E1" stroke-width="1.8"/><path d="M276 206c-13-15-20-23-20-32a20 20 0 1 1 40 0c0 9-7 17-20 32z" fill="#2E9E5B"/><circle cx="276" cy="174" r="11" fill="#FFFFFF"/><rect x="270" y="171" width="12" height="10" rx="2" fill="#2E9E5B"/><path d="M273 171v-2a3 3 0 0 1 6 0v2" fill="none" stroke="#2E9E5B" stroke-width="1.8"/></g><rect x="30" y="326" width="100" height="28" rx="14" fill="#141B33"/><text x="80.0" y="345" text-anchor="middle" font-size="12.5" font-weight="800" fill="#FFFFFF">웨이팅 장소</text><rect x="176" y="40" width="92" height="28" rx="14" fill="#4169E1"/><text x="222.0" y="59" text-anchor="middle" font-size="12.5" font-weight="800" fill="#FFFFFF">카페 25분</text><rect x="230" y="116" width="90" height="28" rx="14" fill="#2E9E5B"/><text x="275.0" y="135" text-anchor="middle" font-size="12.5" font-weight="800" fill="#FFFFFF">소품샵 15분</text><g transform="translate(206 128)"><circle cx="0" cy="0" r="17" fill="#FFFFFF" filter="url(#sh2)"/><circle cx="2" cy="-8" r="3" fill="#141B33"/><path d="M-4 9l3-7 4 3v5M-6 -1l4-5 5 1 3 5 4 1" fill="none" stroke="#141B33" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g><g filter="url(#sh2)"><rect x="168" y="348" width="146" height="34" rx="17" fill="#FFFFFF"/></g><text x="241" y="370" text-anchor="middle" font-size="12.5" font-weight="800" fill="#141B33">50분 코스 · <tspan fill="#1F7A47">여유 10분</tspan></text></svg>`},
 {t:'알림이 오면<br>돌아가면 돼요',s:'입장 10분 전에 도착하도록<br>출발할 때를 알려드려요.',art:()=>`<svg viewBox="0 0 330 400" role="img" aria-label="휴대폰에 돌아갈 시간 알림이 오고 사람이 웨이팅 장소로 걸어가는 그림"><defs><filter id="sh3" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1F2D5B" flood-opacity="0.14"/></filter></defs><circle cx="165" cy="200" r="160" fill="#EEF2FD"/><rect x="92" y="18" width="146" height="200" rx="26" fill="#141B33"/><rect x="98" y="24" width="134" height="188" rx="21" fill="#2A3557"/><text x="165" y="70" text-anchor="middle" font-size="30" font-weight="800" fill="#FFFFFF">1:30</text><path d="M78 40q-8 12 0 24M66 34q-14 18 0 36M252 40q8 12 0 24M264 34q14 18 0 36" fill="none" stroke="#4169E1" stroke-width="2.6" stroke-linecap="round"/><g filter="url(#sh3)"><rect x="22" y="96" width="286" height="92" rx="20" fill="#FFFFFF"/></g><rect x="38" y="112" width="40" height="40" rx="12" fill="#4169E1"/><path d="M50 137v-6a8 8 0 0 1 16 0v6l2 3h-20z M55 143h6" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="90" y="124" font-size="11.5" font-weight="700" fill="#6B7A99">0차</text><text x="292" y="124" text-anchor="end" font-size="11.5" font-weight="700" fill="#6B7A99">지금</text><text x="90" y="146" font-size="16" font-weight="900" fill="#141B33">돌아갈 시간이에요</text><text x="90" y="170" font-size="12" font-weight="500" fill="#3D4A70">지금 출발하면 입장 10분 전 도착</text><rect x="0" y="356" width="330" height="3" rx="1.5" fill="#D5DCEC"/><defs><clipPath id="awb"><path d="M188 256H308L316 282a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0a9.71 9.71 0 0 1 -19.43 0L188 256z"/></clipPath><linearGradient id="glb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4ECFB"/><stop offset="1" stop-color="#C9D6F2"/></linearGradient></defs><ellipse cx="248.0" cy="358" rx="78.0" ry="6" fill="#1F2D5B" opacity="0.07"/><rect x="188" y="226" width="120" height="130" fill="#FFFFFF"/><rect x="298" y="226" width="10" height="130" fill="#EEF2FA"/><rect x="182" y="216" width="132" height="12" rx="4" fill="#2A3557"/><rect x="221.0" y="232" width="54" height="20" rx="6" fill="#141B33"/><circle cx="232.0" cy="242" r="3" fill="#FFD36E"/><text x="253.0" y="246.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="#FFFFFF" letter-spacing="0.5">맛집</text><g clip-path="url(#awb)"><rect x="180.0" y="256" width="19.9" height="34" fill="#E5484D"/><rect x="199.4" y="256" width="19.9" height="34" fill="#FFF4F4"/><rect x="218.9" y="256" width="19.9" height="34" fill="#E5484D"/><rect x="238.3" y="256" width="19.9" height="34" fill="#FFF4F4"/><rect x="257.7" y="256" width="19.9" height="34" fill="#E5484D"/><rect x="277.1" y="256" width="19.9" height="34" fill="#FFF4F4"/><rect x="296.6" y="256" width="19.9" height="34" fill="#E5484D"/><rect x="180" y="256" width="136" height="4" fill="#000" opacity="0.08"/></g><rect x="198" y="298" width="42" height="32" rx="5" fill="url(#glb)" stroke="#2A3557" stroke-width="3"/><path d="M219.0 298v32" stroke="#2A3557" stroke-width="2.5"/><path d="M206 328l14-14M206 340l22-22M227.0 324l10-10" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/><rect x="194" y="330" width="50" height="6" rx="3" fill="#2A3557"/><rect x="256" y="294" width="34" height="62" rx="4" fill="#3D4A70"/><rect x="262" y="302" width="22" height="24" rx="3" fill="url(#glb)"/><circle cx="282" cy="334" r="2.4" fill="#FFD36E"/><rect x="261" y="327" width="24" height="11" rx="2" fill="#FFFFFF"/><text x="273.0" y="335.4" text-anchor="middle" font-size="7.5" font-weight="900" fill="#1F7A47">OPEN</text><path d="M296 356l3-16h14l3 16z" fill="#C97B4A"/><ellipse cx="306" cy="330" rx="7" ry="11" fill="#2E9E5B"/><ellipse cx="299" cy="335" rx="6" ry="8" fill="#3FB56F" transform="rotate(-25 299 335)"/><ellipse cx="313" cy="336" rx="6" ry="8" fill="#279150" transform="rotate(25 313 336)"/><rect x="182" y="352" width="132" height="6" rx="2" fill="#DCE3F1"/><path d="M30 268h20M22 286h24M34 304h16" stroke="#9AA6C4" stroke-width="3" stroke-linecap="round"/><g transform="translate(92 364) scale(-1.12 1.12)"><ellipse cx="0" cy="1" rx="20" ry="4" fill="#1F2D5B" opacity="0.1"/><g transform="rotate(24 0 -50)"><rect x="-5" y="-52" width="10" height="46" rx="5" fill="#182346"/><path d="M-6 -6h13q4 0 4 4v2h-17z" fill="#1F2D5B"/></g><g transform="translate(0 0) rotate(-26 0 -50)"><rect x="-5" y="-52" width="10" height="46" rx="5" fill="#1F2D5B"/><path d="M-6 -6h13q5 0 5 4v2h-18z" fill="#141B33"/></g><g transform="rotate(-38 0 -84)"><rect x="-4.5" y="-86" width="9" height="34" rx="4.5" fill="#3556B8"/><circle cx="0" cy="-52" r="4.6" fill="#E2A982"/></g><rect x="-13" y="-91" width="26" height="44" rx="11" fill="#4169E1" transform="rotate(8 0 -50)"/><g transform="rotate(36 0 -84)"><rect x="-4.5" y="-86" width="9" height="34" rx="4.5" fill="#3556B8"/><circle cx="0" cy="-52" r="4.6" fill="#F4C7A1"/></g><rect x="1.5" y="-98" width="7" height="9" rx="2" fill="#E2A982"/><g transform="translate(5 0)"><circle cx="0" cy="-106" r="13" fill="#F4C7A1"/><circle cx="-13" cy="-104" r="2.6" fill="#F4C7A1"/><path d="M12 -103C15 -117 2 -124 -8 -119C-13 -116 -14 -111 -12 -109C-6 -112 1 -112 4 -106C5 -101 8 -98 12 -103z" fill="#2A1E1A"/><circle cx="4.5" cy="-104" r="2.6" fill="#E2A982"/><circle cx="-6" cy="-106" r="1.5" fill="#141B33"/></g></g><path d="M128 316H174" stroke="#4169E1" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/><path d="M170 309l8 7-8 7" fill="none" stroke="#4169E1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g filter="url(#sh3)"><rect x="150" y="366" width="170" height="30" rx="15" fill="#E7F6EC"/></g><circle cx="168" cy="381" r="8" fill="#2E9E5B"/><path d="M164 381l3 3 5-6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="182" y="386" font-size="12.5" font-weight="800" fill="#1F7A47">입장 10분 전 도착</text></svg>`}];
const obDone=()=>{try{localStorage.setItem(ONB,'1')}catch(e){}S.ob=0;S.obanim=0;S.i=S.user?'home':'login';if(!S.user){S.after='home';S.lerr=''}try{history.replaceState(null,'',location.pathname)}catch(e){}};
function obAct(a){const last=OBS.length-1;
 if(a=='browse'){obDone();S.after=null;S.lerr='';S.i='home';S.locAsk=true;S.locNew=true}   // 로그인 없이 둘러보기 → 홈 (웨이팅 등록·마이페이지를 누르면 로그인)
 else if(a=='skip'||(a=='next'&&S.ob>=last)){obDone()}   // 웨이팅 시간을 아직 안 정한 사용자 → 홈에서 둘러보기
 else if(a=='wait'){obDone();S.rpend=false;S.editId=null;S.wsrch=false;S.picked=false;S.hpick=false;S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.cand=null;S.i='reg'}   // 웨이팅 시간을 입력할 사용자 → 웨이팅 정보 등록 (로그인 전이면 로그인 후 이동)
 else if(a=='next'){S.ob++;S.obanim=1}
 else if(a=='prev'){if(S.ob>0){S.ob--;S.obanim=-1}}
 else{const n=Math.max(0,Math.min(last,+a||0));S.obanim=n>S.ob?1:n<S.ob?-1:0;S.ob=n}
 draw()}
const onbScr=()=>{const k=Math.max(0,Math.min(OBS.length-1,S.ob||0)),o=OBS[k],last=k==OBS.length-1,an=S.obanim;S.obanim=0;
 return `<div class="ob ob3"><div class="ob3-top"><div class="ob3-pg" role="group" aria-label="소개 ${k+1} / ${OBS.length}">${OBS.map((_,i)=>`<button data-ob="${i}" class="${i<=k?'on':''}" aria-label="${i+1}번째 소개로 이동"${i==k?' aria-current="step"':''}></button>`).join('')}</div></div>
<section class="ob-st ob3-st${an>0?' fwd':an<0?' back':''}" aria-roledescription="소개" aria-label="${k+1} / ${OBS.length}"><div class="ob-tx ob3-tx"><h1>${o.t}</h1><p>${o.s}</p></div><div class="ob-art ob3-art">${o.art()}</div></section>
<div class="ob3-bot">${last?`<button class="ob3-btn" data-ob="wait">웨이팅 시간 입력하기</button><button class="ob3-guest" data-ob="browse">로그인 없이 먼저 둘러볼게요</button>`:`<button class="ob3-btn" data-ob="next">다음</button>`}</div></div>`};
document.addEventListener('change',e=>{if(e.target.id=='wmin'){const v=parseInt(e.target.value,10);S.wait=clampWait(Number.isFinite(v)?v:S.wait);if(!S.active&&S.rpendAct!=='start')prune();draw()}});   // 입력을 마치면 10~300분 범위로만 맞춤 (적은 분 그대로)
document.addEventListener('keydown',e=>{if(S.i!=='onb')return;if(e.key=='ArrowRight')obAct('next');else if(e.key=='ArrowLeft')obAct('prev')});
{let x0=null,y0=null;
 document.addEventListener('touchstart',e=>{if(S.i!=='onb')return;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 document.addEventListener('touchend',e=>{if(S.i!=='onb'||x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0&&S.ob<OBS.length-1)obAct('next');else if(dx>0&&S.ob>0)obAct('prev')}},{passive:true})}
const SC={onb:onbScr,home,rc:rcScr,rd:rdScr,reg,map,theme:themeScr,confirm:confirmScr,prog,done,my,mc,login,join:joinScr};
let lastScr=null;
function draw(){
 if(S.i==='reg'&&!S.user){S.after='reg';S.i='login';S.lerr=''}   // 로그인 전 웨이팅 등록 → 로그인 화면 (로그인 후 등록 시트)
 if(S.i==='reg'){   // v1.5 웨이팅 정보 화면은 없앰 → 홈 히어로에서 입력 (웨이팅 중이면 수정 모드, 코스 진행 중이면 진행 화면)
  if(S.active){S.i='prog';toast('진행 중에는 남은 시간 카드에서 대기시간을 조정할 수 있어요')}
  else{S.i='home';S.top=0;S.rsh=true;S.rshNew=true;if(wrOn()){S.hedit=true;S.hpick=true;S.rest=S.wr.n;S.wait=S.wr.w}else{S.hfocus=!S.hpick}}}   // v1.6 → 홈에서 등록 시트를 연다
 if(S.user&&S.i==='home'&&!S.rsh&&!S.locAsk&&!locAsked()){S.locAsk=true;S.locNew=true}
 if(S.i!=='home')S.addAsk=null;
 if(S.i!=='my'){S.msel=null;S.mpick=[];S.mdd=null;S.cfOpen=false}
 {const B=['map','confirm'];if(B.includes(lastScr)&&!B.includes(S.i)&&S.i!=='login'){if(S.active){if(S.esnap){S.sel=[...S.esnap.sel];S.stay={...S.esnap.stay};S.esnap=null}}else if(S.sel.length||S.editId!=null){resetBuild()}}}   // 나만의 코스 만들기·수정 중 다른 화면(뒤로·하단 메뉴)으로 나가면 담던 장소를 비움 (진행 중 코스 수정은 수정 전으로)
 if(S.i!=='rc')S.rsOpen=false;if(S.i!=='map')S.msOpen=false;   // v1.9 정렬 목록은 코스 화면을 벗어나면 닫음   // 로그인 후 처음 홈에 오면 현재 위치 사용 여부를 물음
 if(!S.user&&NEED_LOGIN.includes(S.i)){S.after=S.i;S.i='login';S.lerr=''}   // 로그인 전이면 로그인 화면으로 (로그인 후 원래 화면으로 이동)
 const root=document.getElementById('phone'),sc=root.querySelector('.body,.sheet,.lg');
 const keep=S.i===lastScr&&sc?sc.scrollTop:0,jump=S.top;          // 버튼을 눌러도 스크롤 위치 유지 (기존엔 맨 위로 튐)
 const mc0=S.i===lastScr&&root.querySelector('.mcats'),mcL=mc0?mc0.scrollLeft:0;   // 칩을 눌러도 가로 스크롤 위치 유지
 root.dataset.scr=S.i;   // 화면별 스타일 (홈 전용 디자인 등)
 root.innerHTML=SC[S.i]();if(S.i==='map'||S.i==='theme')mountKakaoMap();
 if(S.hfocus&&RSH_ON.includes(S.i)){S.hfocus=false;setTimeout(()=>{const i=document.getElementById('wq');if(i)i.focus()},60)}   // v1.5 '웨이팅 등록'으로 오면 히어로 검색창에 바로 입력
 {const mc=root.querySelector('.mcats');if(mc&&mcL)mc.scrollLeft=mcL}
 const n=root.querySelector('.body,.sheet,.lg');if(n)n.scrollTop=keep;root.querySelectorAll('.nr-chips').forEach(r=>{const b=r.querySelector('.on');if(b)r.scrollLeft=Math.max(0,b.offsetLeft-r.clientWidth/2+b.offsetWidth/2)});   // v1.0 고른 칩이 보이게
 if((S.i==='map'||S.i==='theme')&&jump&&S.focus!=null){const r=root.querySelector('[data-row="'+S.focus+'"]');if(r){if(S.rowTop){const sh=root.querySelector('.sheet');if(sh)sh.scrollTop+=r.getBoundingClientRect().top-sh.getBoundingClientRect().top-8}else r.scrollIntoView({block:'nearest'})}}S.rowTop=0;
 if(S.i==='reg'&&S.swait){S.swait=false;const w=root.querySelector('#waitsec');if(w)w.scrollIntoView({block:'start',behavior:'smooth'})}   // 장소를 고르면 대기시간 입력이 보이게
 lastScr=S.i;S.top=0;save();saveCourses();saveWr();
}
const clampWait=w=>Math.min(300,Math.max(10,w));   // v18: 10분 ~ 5시간
// 저장된 코스를 불러와 수정 모드로 (위치·대기시간·장소·체류 시간 복원)
function loadCourse(c){S.sel=[...c.sel];S.stay={...c.stay};S.wait=c.wait;{const l=locOf(c);S.loc={lat:l.lat,lng:l.lng};S.area=c.area||areaLabel(S.loc);GC.clear();recenter=true}S.rest=c.rest||'웨이팅 중인 식당';S.editId=c.id;S.cid=c.id;S.from='mc';S.picked=true}
const closeTips=keep=>document.querySelectorAll('.tipw.open').forEach(w=>{if(w===keep)return;w.classList.remove('open');const b=w.querySelector('[data-tip]');if(b)b.setAttribute('aria-expanded','false')});
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeTips()});
// 대기시간이 모두 지나면 자동으로 코스 종료 → 완료 화면(만족도 조사)
function startNow(){S.curId=saveCourse();S.active=true;S.start=Date.now();if(!wrOn()){S.wr={n:S.rest,at:S.start,w:S.wait,lat:S.loc.lat,lng:S.loc.lng}}S.nfired={};S.nlog=[];S.i='prog'}   // 코스 시작 (확인 화면 '코스 시작하기')
function finishCourse(msg){
 S.rsheet=false;S.wadj=false;S.nopen=false;if(S.editId!=null)saveCourse();
 S.fin={rest:S.rest,n:S.sel.length,use:Math.min(total(),bud()),rest2:Math.max(rem(),0),names:nm(S.sel),cid:S.curId,wait:S.wait};
 S.active=false;S.start=null;S.nfired={};S.nlog=[];S.sat='';resetBuild();S.wr=null;S.picked=false;S.hpick=false;S.hedit=false;S.i='done';   // v1.5 코스를 끝내면 웨이팅도 끝 (홈이 웨이팅 전 상태로)
 toast(msg||'대기시간이 끝나 코스를 종료했어요');draw()}
document.addEventListener('click',e=>{
 const tg=e.target.closest('[data-tip]'),tw=tg&&tg.closest('.tipw');closeTips(tw);   // ? 툴팁: 누르면 열고, 다시 누르거나 다른 곳을 누르면 닫음 (화면을 다시 그리지 않음)
 if(tg){const o=tw.classList.toggle('open');tg.setAttribute('aria-expanded',o);return}
 const c=e.target.closest('[data-cid]'),t=c||e.target.closest('button');
 if(!t||t.disabled)return;const d=t.dataset,has=k=>d[k]!==undefined;
 if(has('rpre')){const c=recFind(d.rpre);if(!c)return;S.rcur={...c,sel:[...c.sel],stay:{...c.stay}}}   // v1.0 홈 추천 코스 카드: 편집·따라가기 전에 그 코스를 고름
 if(has('go')){S.rsheet=false;S.rpend=false;S.rask=false;if(S.i==='confirm'&&S.active&&S.esnap&&d.go===S.from){S.sel=[...S.esnap.sel];S.stay={...S.esnap.stay};S.esnap=null}   // 진행 중 코스 수정을 뒤로 나가면 수정 전으로
 if(S.i==='confirm'&&!S.active&&((S.from==='home'&&d.go==='home')||(['rc','rd'].includes(S.from)&&d.go===S.from)))resetBuild();   // v1.0 홈 추천 코스 편집을 뒤로 나가면 담던 것 비움
 if(d.go=='reg'){S.editId=null;S.wsrch=false;if(!S.active&&['home','my','mc','done'].includes(S.i)){S.picked=false;S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.cand=null}}if(d.go=='map'){S.mback=S.i;if(['home','reg','rc','my'].includes(S.i))mapEnter()}if(d.go=='confirm'&&!(S.i==='map'&&S.mback==='confirm'))S.from=S.i;S.i=(d.go=='prog'&&!S.active)?'home':d.go}
 else if(has('ob')){obAct(d.ob);return}
 else if(has('rhcd')){const el=document.getElementById('rhc');if(el){RHC.t=Date.now();rhcGo(el,+d.rhcd)}return}   // 캐러셀 아래 점: 누르면 그 코스로 (배너처럼)
 else if(has('hfoc')){const k=+d.hfoc;S.hfoc=S.hfoc===k?null:k}   // v1.1 홈 인기 장소: 누르면 바로 아래 설명 (다시 누르면 접기)
 else if(has('rdf')){const k=+d.rdf;S.rdf=S.rdf===k?null:k}   // v1.1 코스 상세: 장소 칸을 누르면 장소 설명
 else if(has('hadd')&&S.active){S.addAsk=+d.hadd;S.addAskNew=true}   // 진행 중 코스가 있으면 '담기' 전에 수정할지 묻기
 else if(has('aaskx')){S.addAsk=null}
 else if(has('aasko')){const k=S.addAsk;S.addAsk=null;if(!S.active||k==null||!P[k]){draw();return}S.esnap={sel:[...S.sel],stay:{...S.stay}};if(!S.sel.includes(k))S.sel=[...S.sel,k];S.from='home';S.mback=null;S.top=0;S.i='confirm'}
 else if(has('hedc')){if(!S.active){draw();return}S.esnap={sel:[...S.sel],stay:{...S.stay}};S.from='home';S.mback=null;S.top=0;S.i='confirm'}   // 홈 '수정'(코스 진행 중) → 오늘의 0차 코스
 else if(has('hpl')||has('hadd')){const k=+(d.hpl??d.hadd);if(has('hadd')&&!S.sel.includes(k)){S.sel=[...S.sel,k];toast(P[k].n+(()=>{const c=P[k].n.replace(/[^가-힣]+$/,'').slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172?(c%28?'을':'를'):'을(를)'})()+' 코스에 담았어요')}mapEnter();S.focus=k;S.sheetX='e';S.rowTop=1;panNext=true;S.mback='home';S.i='map'}   // v1.0 홈 주변 장소: 누르면/담기 → 장소 담기 지도에서 그 장소 설명을 목록 맨 위에 펼침   // A 홈 주변 장소 → 장소 담기 지도에서 그 장소 펼치기
 else if(has('rtab'))S.rtab=d.rtab;
 else if(has('rsdb')){S.rsOpen=!S.rsOpen}
 else if(has('rsdx')){S.rsOpen=false}
 else if(has('rsdo')){S.rsort=d.rsdo;S.rsOpen=false}
 else if(has('msdb')){S.msOpen=!S.msOpen}
 else if(has('msdx')){S.msOpen=false}
 else if(has('msdo')){S.sort=d.msdo;S.msOpen=false}
 else if(has('rfo2')){S.rfOpen=true;S.rfNew=true;S.rfTab='c';S.rfd={c:[...S.rfc],n:[...S.rfn]}}   // v1.8 깔때기 → 필터 시트
 else if(has('rfx')){S.rfOpen=false}
 else if(has('rft')){S.rfTab=d.rft}
 else if(has('rfo')){if(S.rfTab=='n'){const v=+d.rfo;S.rfd.n=S.rfd.n.includes(v)?[]:[v]}else{const a=S.rfd.c,v=d.rfo,i=a.indexOf(v);if(i<0)a.push(v);else a.splice(i,1)}}   // 장소 수는 하나만
 else if(has('rfr')){S.rfd={c:[],n:[]}}
 else if(has('rfa')){S.rfc=[...S.rfd.c];S.rfn=[...S.rfd.n];S.rfOpen=false}
 else if(has('rcs')){S.rcs=!S.rcs;if(S.rcs)setTimeout(()=>{const i=document.getElementById('rcq');if(i)i.focus()},30)}   // v1.3 추천 코스 검색 열기/닫기
 else if(has('rcpick')){const r=(S.rcsg||[])[+d.rcpick];if(!r)return;if(!S.rcHome)S.rcHome={lat:S.loc.lat,lng:S.loc.lng};S.rcPick={n:r.n.replace(/\s*\(.*?\)\s*/g,'').slice(0,14),lat:r.lat,lng:r.lng};S.loc={lat:r.lat,lng:r.lng};S.area=areaLabel(S.loc);GC.clear();S.rcs=false;S.rcq='';S.rcsg=[]}
 else if(has('rcgeo')){if(!navigator.geolocation){toast('이 기기에서는 현재 위치를 쓸 수 없어요');draw();return}toast('현재 위치를 찾는 중이에요');navigator.geolocation.getCurrentPosition(p=>{S.rcPick=null;S.rcHome=null;S.rcq='';S.rcsg=[];S.loc={lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)};S.area=areaLabel(S.loc);GC.clear();draw()},()=>{toast('위치를 가져오지 못했어요. 위치 권한을 확인해주세요');draw()},{enableHighAccuracy:true,timeout:8000})}   // v1.4 현재 위치 주변 코스
 else if(has('rcclr')){S.rcPick=null;S.rcq='';S.rcsg=[];if(S.rcHome){S.loc={...S.rcHome};S.area=areaLabel(S.loc);GC.clear();S.rcHome=null}}   // 추천 코스: 요즘 뜨는 / 인기 많은 / 재방문 높은
 else if(has('rcid')){const c=recFind(d.rcid);if(!c)return;S.rdBack=S.i==='home'?'home':'rc';   // v2.1 홈 카드에서 열면 < 는 홈으로
S.rcur={...c,sel:[...c.sel],stay:{...c.stay}};
  S.top=0;S.rdf=null;S.i='rd'}   // v1.1 웨이팅 전에도 코스 상세는 바로 보기 (편집·따라가기를 누를 때 웨이팅 입력)
 else if(has('rbm')){const c=recFind(d.rbm);if(!c)return;const g=rsig(c),ex=S.courses.find(x=>x.rsig===g);   // 북마크 = 내 코스에 저장
  if(ex){S.courses=S.courses.filter(x=>x!==ex);toast('내 코스에서 뺐어요')}
  else{S.courses.push({id:Date.now(),sel:[...c.sel],stay:{...c.stay},wait:S.wait,rest:wrOn()?S.wr.n:S.rest,area:S.area,loc:{...S.loc},date:'오늘',review:'',rsig:g});toast('내 코스에 저장했어요')}}
 else if(has('redit')){if(S.active){toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}if(!S.rcur)return;if(!wrOn()&&!S.active){S.rpend=true;S.rpendAct='edit';S.editId=null;S.wsrch=false;S.picked=false;S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.cand=null;regHere();toast('먼저 웨이팅 장소와 대기시간을 입력해주세요')}else {rcLoad();S.from=S.i==='home'?'home':S.i==='rc'?'rc':'rd';S.rdf=null;S.i='confirm'}}   // 코스 탭에서 연필 → 편집 → 뒤로 = 코스 탭   // 코스 편집 → 기존 코스 확인(편집) 화면
 else if(has('rgo')){if(S.active){toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}if(!S.rcur)return;if(!wrOn()&&!S.active){S.rpend=true;S.rpendAct='go';S.editId=null;S.wsrch=false;S.picked=false;S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.cand=null;regHere();toast('먼저 웨이팅 장소와 대기시간을 입력해주세요')}else S.rask=true}   // v1.0 바로 시작하지 않고 한 번 묻기
 else if(has('raskx')){S.rask=false}
 else if(has('rstart')){S.rask=false;if(S.active||!S.rcur){draw();return}const back=S.i;rcLoad();   // 코스 따라가기 → 바로 시작 (시간이 넘치면 편집으로)
  if(!S.sel.length||rem()<0){S.from=back==='home'?'home':'rd';S.i='confirm';toast('대기시간을 넘어요. 체류 시간이나 장소를 조정해주세요')}
  else{S.curId=saveCourse();S.active=true;S.start=Date.now();if(!wrOn()){S.wr={n:S.rest,at:S.start,w:S.wait,lat:S.loc.lat,lng:S.loc.lng}}S.nfired={};S.nlog=[{at:Date.now(),t:'코스를 시작했어요',s:S.sel.map(k=>P[k].n).join(' → ')}];S.unread=(S.unread||0)+1;S.i='prog';toast('코스를 시작했어요 · 알림에서 다시 볼 수 있어요')}}
 else if(has('cid')){S.cid=+d.cid;S.i='mc'}
 else if(has('copen')){const c=S.courses.find(x=>x.id==+d.copen);if(!c)return;   // v1.2 마이페이지 코스 카드 → 오늘의 0차 코스(순서·체류 수정)
  if(S.active){if(S.curId===c.id){S.esnap={sel:[...S.sel],stay:{...S.stay}};S.from='my';S.mback=null;S.i='confirm'}else{toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}}
  else{if(c._miss&&!placesFinal){toast('코스 장소를 아직 불러오는 중이에요. 잠시 후 다시 눌러주세요');draw();return}loadCourse(c);S.from='my';S.mback=null;S.i='confirm'}}
 else if(has('share')){S.shareId=+d.share}
 else if(has('shx')){S.shareId=null}
 else if(has('sh0')){const c=shareCourse();if(!c)return;if(!shareTo0(c))return;S.shareId=null;toast('0차에 공유했어요 · 코스 탭에서 볼 수 있어요')}
 else if(has('shk')||has('shl')||has('shi')||has('shm')){const c=shareCourse();if(!c)return;
  if(has('shk'))shareKakao(c);else if(has('shm'))shareMore(c);else if(has('shi'))shareImage(c);else copyTxt(shareText(c)+'\n'+shareUrl()).then(ok=>liveToast(ok?'링크를 복사했어요':'복사하지 못했어요'));return}
 else if(has('tog')){const k=+d.tog;if(S.sel.includes(k)){S.sel=S.sel.filter(x=>x!=k);delete S.stay[k]}else S.sel=[...S.sel,k]}
 else if(has('hcat')){if(S.active){toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}S.cats=[d.hcat];S.i='reg';S.wsrch=false;S.picked=false;S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.cand=null}
 else if(has('pop')){S.mback=null;if(S.active){toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}const[cs,w]=d.pop.split('|');S.wait=+w;S.from='map';S.picked=true;resetBuild();
  cs.split(',').forEach(cat=>{const k=P.map((p,i)=>i).filter(i=>P[i].c==cat&&!S.sel.includes(i)&&inRad(i)&&fit(i)).sort(byDist)[0];if(k!=null)S.sel.push(k)});
  if(S.sel.length)S.i='confirm';else{S.i='map';toast('조건에 맞는 장소를 찾지 못했어요')}}
 else if(has('geo')){
  if(!navigator.geolocation){toast('이 브라우저에서는 위치를 지원하지 않아요');draw();return}
  navigator.geolocation.getCurrentPosition(p=>{S.picked=true;S.rest='웨이팅 중인 식당';S.swait=true;moveTo(p.coords.latitude,p.coords.longitude,true);draw()},()=>{toast('위치를 가져오지 못했어요. 지도를 눌러 직접 지정해주세요');draw()},{enableHighAccuracy:true,timeout:8000});
  return}
 else if(has('thcat')){S.thcat=S.thcat===d.thcat?'':d.thcat;S.focus=null;KM.key=null}   // v2.0 주제 지도 종류 칩 (바뀐 핀에 맞춰 지도 범위 다시 맞춤)
 else if(has('cat')){S.cats=(!d.cat||(S.cats.length==1&&S.cats[0]==d.cat))?[]:[d.cat]}   // 서점 → 서점만 / 같은 칩 다시 누르면 전체
 else if(has('favgo')){S.rsheet=false;S.seg='f';S.i='my'}
 else if(has('fcat')){if(!d.fcat)S.fcats=[];else S.fcats=S.fcats.includes(d.fcat)?S.fcats.filter(x=>x!=d.fcat):[...S.fcats,d.fcat]}
 else if(has('fcatmenu'))S.fcatOpen=!S.fcatOpen;
 else if(has('fonow'))S.fonow=!S.fonow;
 else if(has('onow'))S.onow=!S.onow;
 else if(has('view'))S.view=d.view;
 else if(has('wait')){S.wait=+d.wait;if(!S.active&&S.rpendAct!=='start')prune()}
 else if(has('adj')){S.wait=clampWait(S.wait+ +d.adj);if(!S.active&&S.rpendAct!=='start')prune()}   // 내 코스 시작 전 웨이팅 등록 중에는 코스 장소를 빼지 않음
 else if(has('wadj'))S.wadj=!S.wadj;
 else if(has('live')){S.wait=Math.min(300,Math.max(10,(S.wr?S.wr.w:S.wait)+ +d.live));if(S.wr)S.wr.w=S.wait;toast(`대기시간을 ${d.live>0?'+':'−'}10분 조정했어요 · 복귀 ${backAt()}`)}
 else if(has('focus')){if(S.focus===+d.focus&&t.closest('.lr2'))S.focus=null;else{S.focus=+d.focus;S.top=1;panNext=true}}   // 행을 다시 누르면 상세 접기
 else if(has('fav')&&!S.user){S.after=S.i;S.i='login';toast('로그인하면 관심 공간에 저장할 수 있어요')}   // 홈 하트 등 로그인 전
 else if(has('fav')){const k=+d.fav,had=S.favs.includes(k);S.favs=had?S.favs.filter(x=>x!=k):[...S.favs,k];saveFavs();toast(had?'관심 공간에서 삭제했어요':'관심 공간에 저장했어요 · 마이페이지에서 볼 수 있어요')}
 else if(has('st')){const[k,m]=d.st.split(':').map(Number);S.stay[k]=Math.min(240,Math.max(dstay(),stay(k)+m))}
 else if(has('rm'))S.sel=S.sel.filter(x=>x!=+d.rm);
 else if(has('start')){if(!S.active&&!wrOn()&&['my','mc'].includes(S.from)){   // 마이페이지 내 코스 시작: 웨이팅 정보부터 등록 (그 코스의 웨이팅 장소 · 대기시간이 채워진 채로)
  const c=S.courses.find(x=>x.id==S.editId),l=c?locOf(c):S.loc;if(c){S.rest=c.rest||S.rest;S.wait=clampWait(c.wait||S.wait)}
  S.hedit=false;S.hpick=true;S.picked=true;S.locMode='pick';S.cand={n:S.rest,lat:l.lat,lng:l.lng};S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';
  S.rpendAct='start';S.rsh=true;S.rshNew=true;draw();return}
  startNow()}
 else if(has('bell')){S.nopen=!S.nopen;S.unread=0;S.rsheet=false}
 else if(has('nclose'))S.nopen=false;
 else if(has('nperm')){try{Notification.requestPermission().then(()=>draw())}catch(e){}return}
 else if(has('pick')){const[w,n]=d.pick.split(':'),r=(w=='r'?S.res:S.sugg)[+n];if(!r||S.active)return;
  S.picked=true;S.hpick=true;S.locMode='pick';S.wsrch=false;S.rest=r.n;S.cand={n:r.n,lat:r.lat,lng:r.lng};S.wq='';S.sugg=[];S.sgst='';S.res=[];S.rstat='';S.swait=true;moveTo(r.lat,r.lng,true);if(!HWAIT.includes(S.wait)&&!S.hedit&&S.rpendAct!=='start')S.wait=60}
 else if(has('route'))S.rsheet=true;
 else if(has('rclose'))S.rsheet=false;
 else if(has('nav')){openNaver();return}
 else if(has('apply')){S.esnap=null;S.curId=saveCourse();S.i='prog';toast('코스를 수정했어요')}   // 진행 중 코스 수정 완료 → 진행 화면으로
 else if(has('later')){const ed=editing(),id=saveCourse();resetBuild();if(ed){S.cid=id;S.i='mc';toast('수정한 코스를 저장했어요')}else{S.seg='c';S.i='my';toast('내 코스에 저장했어요')}}
 else if(has('sat')){S.sat=d.sat;toast('소중한 의견 감사합니다')}
 else if(has('share')){const txt=`0차 코스 · ${(S.fin&&S.fin.names||[]).join(' → ')} (대기 ${fm(S.fin?S.fin.wait:0)})`;
  if(navigator.share)navigator.share({text:txt}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>{toast('코스를 복사했어요');draw()},()=>{});
  else toast('이 브라우저에서는 공유를 지원하지 않아요')}
 else if(has('lgeye')){const i=document.getElementById(d.lgeye);if(!i)return;const show=i.type=='password';i.type=show?'text':'password';t.innerHTML=show?LGI.eye:LGI.eyeOff;t.setAttribute('aria-pressed',show);t.setAttribute('aria-label',show?'비밀번호 숨기기':'비밀번호 보기');return}
 else if(has('lnk')){if(d.lnk=='join'){S.i='join';S.jerr='';S.jpw='';S.jpw2=''}else if(d.lnk=='login'){S.i='login';S.lerr=''}else toast({id:'아이디 찾기',pw:'비밀번호 찾기'}[d.lnk]+'은(는) 준비 중이에요')}
 else if(has('sns')){signIn(SNS[d.sns]+' 사용자',d.sns);return}
 else if(has('logout'))signOut();
 else if(has('endc')){if(!S.active)return;if(!confirm('코스를 지금 종료할까요?'))return;finishCourse('코스를 종료했어요');return}   // v18.7: 진행 중 코스 직접 종료
 else if(has('rsh')&&!S.user){S.after='reg';S.lerr='';S.i='login'}   // 로그인 전 웨이팅 등록 → 로그인 화면 (로그인 후 등록 시트)
 else if(has('rsh')){S.rsh=true;S.rshNew=true;if(!S.hpick)S.hfocus=true}   // v1.6 웨이팅 등록 시트 열기
 else if(has('rshx')){S.rsh=false;if(S.rpendAct==='start'){S.rpendAct=null;S.hpick=false}if(S.hedit){S.hedit=false;S.hpick=false;if(S.wr){S.rest=S.wr.n;S.wait=S.wr.w}}}
 else if(has('hsr')){const i=document.getElementById('wq');if(i)S.wq=i.value;runSearch();return}   // v1.5 히어로 검색 버튼
 else if(has('hpx')){S.hpick=false;if(!S.hedit)S.picked=false;S.wq='';S.sugg=[];S.sgst='';clearRes();setTimeout(()=>{const i=document.getElementById('wq');if(i)i.focus()},30)}   // 장소 다시 고르기
 else if(has('hcancel')){S.hedit=false;S.hpick=false;S.rsh=false;if(S.wr){S.rest=S.wr.n;S.wait=S.wr.w}}
 else if(has('hrecx')){delRecent(+d.hrecx)}
 else if(has('hrecall')){try{localStorage.removeItem(RECK)}catch(e){}}   // 최근 본 공간 전체 삭제
 else if(has('hrec')){const r=recents()[+d.hrec];if(!r)return;S.picked=true;S.hpick=true;S.locMode='pick';S.rest=r.n;S.cand=r;moveTo(r.lat,r.lng,true);if(!HWAIT.includes(S.wait)&&S.rpendAct!=='start')S.wait=60}
 else if(has('hgeo')){if(!navigator.geolocation){toast('이 기기에서는 현재 위치를 쓸 수 없어요');draw();return}toast('현재 위치를 찾는 중이에요');
  navigator.geolocation.getCurrentPosition(p=>{S.picked=true;S.hpick=true;S.locMode='geo';S.rest='현재 위치';S.cand=null;moveTo(p.coords.latitude,p.coords.longitude,true);if(!HWAIT.includes(S.wait)&&S.rpendAct!=='start')S.wait=60;draw()},()=>{toast('위치를 가져오지 못했어요. 식당 이름으로 검색해주세요');draw()},{enableHighAccuracy:true,timeout:8000});return}
 else if(has('hreg')){if(!S.user){S.after='home';S.lerr='';S.i='login';draw();return}   // 다녀올 곳 찾기 = 웨이팅 등록
  const was=S.hedit&&wrOn();S.wr={n:S.rest,at:was?S.wr.at:Date.now(),w:S.wait,lat:S.loc.lat,lng:S.loc.lng};if(S.rest!=='현재 위치')addRecent({n:S.rest,lat:S.loc.lat,lng:S.loc.lng});
  S.hpick=false;S.hedit=false;S.rsh=false;S.top=0;if(was)toast('웨이팅 정보를 수정했어요');   // v2.1 등록 알림 없음
  if(S.rpendAct==='start'){S.rpendAct=null;if(!S.sel.length||rem()<0){S.i='confirm';toast('대기시간을 넘어요. 체류 시간이나 장소를 조정해주세요')}else{startNow();toast('코스를 시작했어요')}}
  else if(S.rpend&&S.rcur){S.rpend=false;const rf=S.rpendFrom==='rc'?'rc':'rd';if(S.rpendAct==='edit'){rcLoad();S.from=rf;S.rdf=null;S.i='confirm'}else{S.i=rf;S.rask=S.rpendAct==='go'}S.rpendAct=null}else S.i='home'}
 else if(has('locok')||has('locno')){S.locAsk=false;try{localStorage.setItem(LOCK,'1')}catch(e){}   // v1.5 로그인 후 현재 위치 사용 동의
  const sung=()=>{const a=AREAS[0];S.locMode='def';if(!S.picked&&!S.active){S.loc={lat:a.lat,lng:a.lng};S.area=areaLabel(S.loc);GC.clear()}};
  if(has('locno')||!navigator.geolocation){sung();if(has('locok'))toast('이 기기에서는 현재 위치를 쓸 수 없어 성수동 기준으로 보여드려요')}
  else{navigator.geolocation.getCurrentPosition(p=>{S.locMode='geo';if(!S.picked&&!S.active){S.loc={lat:+p.coords.latitude.toFixed(5),lng:+p.coords.longitude.toFixed(5)};S.area=areaLabel(S.loc);GC.clear()}draw()},()=>{sung();toast('위치를 가져오지 못해 성수동 기준으로 보여드려요');draw()},{enableHighAccuracy:true,timeout:8000})}}
 else if(has('hth')){S.hth=d.hth}   // v1.0 홈 '취향대로 골라보기' 주제 칩
 else if(has('ncat')){S.ncat=d.ncat}   // v1.0 홈 주변 장소 종류 칩
 else if(has('theme')){S.thcat='';S.theme=d.theme;S.focus=null;S.sheetX='c';S.top=0;S.i='theme'}   // v19 홈 '더보기' → 주제 지도
 else if(has('thp')){S.thcat='';const[id,k]=d.thp.split(':');S.theme=id;S.focus=+k;S.sheetX='e';S.top=1;panNext=true;S.i='theme'}   // 홈 주제 카드 → 그 장소를 펼친 주제 지도
 else if(has('shh')){if(e.detail===0)setSheet(S.sheetX==='e'?'c':'e');return}   // 키보드(Enter·Space)로 시트 전환 (마우스·터치는 pointerup에서 처리)
 else if(has('repick')){if(S.active)return;S.wsrch=true;S.wq='';S.sugg=[];S.sgst='';clearRes();draw();const i=document.getElementById('wq');if(i)i.focus();return}   // 선택한 장소 카드 → 그 자리에서 바로 검색
 else if(has('repickx')){S.wsrch=false;S.wq='';S.sugg=[];S.sgst='';clearRes();PL.seq++}   // 검색 취소 → 원래 선택한 장소
 else if(has('wreg')){S.rsheet=false;   // 등록하기: 웨이팅 등록 정보 저장 → 장소 담기(지도)
  if(!S.active){if(!editing())S.wr={n:S.rest,at:wrOn()?S.wr.at:Date.now(),w:S.wait,lat:S.loc.lat,lng:S.loc.lng};if(S.rpend&&S.rcur){S.rpend=false;S.top=0;if(S.rpendAct==='edit'){rcLoad();S.from='rd';S.i='confirm'}else{S.i='rd';S.rask=S.rpendAct==='go'}S.rpendAct=null}else if(editing()){S.mback=S.i;S.i='map'}else{S.top=0;S.i='home'}}   // B가 추천 코스를 골라 왔으면 등록 후 그 코스 상세로
  else{if(S.wr)S.wr.w=S.wait;if(S.sel.length)S.i='prog';else{S.mback=S.i;S.i='map'}}}
 else if(has('wqclr')){S.wq='';S.sugg=[];S.sgst='';clearRes();PL.seq++;draw();const i=document.getElementById('wq');if(i)i.focus();return}   // 검색어 지우기(✕)
 else if(has('mzoom')){if(KM.map)KM.map.setLevel(Math.min(14,Math.max(1,KM.map.getLevel()+ +d.mzoom)),{animate:true});return}   // 지도 확대·축소
 else if(has('mme')){if(KM.map){if(isTheme())fitTheme();else fitRadius()}return}   // 웨이팅 장소(반경 전체)로 이동
 else if(has('mroute')){if(!S.sel.length){toast('장소를 1곳 이상 담으면 코스 전체 길찾기를 열 수 있어요');draw();return}window.open(gUrl(),'_blank','noopener');return}
 else if(has('seg')){S.seg=d.seg;S.msel=null;S.mpick=[];S.mdd=null}
 else if(has('msel')){S.msel=S.seg;S.mpick=[];S.mdd=null;S.ffoc=null}   // 마이페이지 '선택' → 체크박스
 else if(has('mselx')){S.msel=null;S.mpick=[]}
 else if(has('mck')){const v=S.seg=='c'?+d.mck:+d.mck;S.mpick=S.mpick.includes(v)?S.mpick.filter(x=>x!==v):[...S.mpick,v]}
 else if(has('mall')){const ids=mpItems(),all=ids.length>0&&ids.every(x=>S.mpick.includes(x));S.mpick=all?[]:[...ids]}
 else if(has('mdel')||has('mdelall')){const ids=has('mdelall')?mpItems():mpItems().filter(x=>S.mpick.includes(x));if(!ids.length)return;const allSel=ids.length===mpItems().length;
  if(S.seg=='c'){const live=S.active&&ids.some(id=>S.curId==id||S.editId==id);
   if(!confirm((live?'진행 중인 코스가 포함돼 있어요. 삭제하면 진행도 함께 종료돼요. ':'')+(allSel?`코스 ${ids.length}개를 모두 삭제할까요?`:`선택한 코스 ${ids.length}개를 삭제할까요?`)))return;
   S.courses=S.courses.filter(c=>!ids.includes(c.id));
   if(live){S.active=false;S.start=null;S.curId=null;S.nfired={};S.nlog=[];S.unread=0;S.rsheet=false;S.wadj=false;resetBuild();toast('진행 중이던 코스를 삭제하고 종료했어요')}else toast(`코스 ${ids.length}개를 삭제했어요`)}
  else{if(!confirm(allSel?`관심 공간 ${ids.length}곳을 모두 삭제할까요?`:`선택한 관심 공간 ${ids.length}곳을 삭제할까요?`))return;S.favs=S.favs.filter(k=>!ids.includes(k));if(ids.includes(S.ffoc))S.ffoc=null;saveFavs();toast(`관심 공간 ${ids.length}곳을 삭제했어요`)}
  S.msel=null;S.mpick=[];S.i='my'}
 else if(has('mddb')){S.mdd=S.mdd===d.mddb?null:d.mddb}   // 관심 공간 카테고리·정렬 목록 열기
 else if(has('mddx')){S.mdd=null}
 else if(has('mddo')){const[key,v]=d.mddo.split(':');if(key=='fcat')S.fcats=v?[v]:[];else S.fsort=v;S.mdd=null}
 else if(has('ffoc')){const k=+d.ffoc;S.ffoc=S.ffoc===k?null:k}   // 관심 공간: 누르면 아래로 상세 설명 (다시 누르면 접기)
 else if(has('cfo')){S.cfOpen=true;S.cfNew=true;S.cfd={p:S.cdate,s:S.csort}}   // 내 코스 필터 시트
 else if(has('cfx')){S.cfOpen=false}
 else if(has('cfv')){const[key,v]=d.cfv.split(':');S.cfd={...S.cfd,[key]:v}}
 else if(has('cfr')){S.cfd={p:'all',s:'new'}}
 else if(has('cfa')){S.cdate=S.cfd.p;S.csort=S.cfd.s;S.cfOpen=false}
 else if(has('redo')||has('edit')){if(S.active){toast('진행 중인 코스가 있어요. 먼저 종료해주세요');draw();return}
  const c=S.courses.find(x=>x.id==+(d.redo??d.edit));if(!c)return;
  if(c._miss&&!placesFinal){toast('코스 장소를 아직 불러오는 중이에요. 잠시 후 다시 눌러주세요');draw();return}
  loadCourse(c);S.mback=null;S.i=has('edit')?'map':'confirm'}   // 시작 → 코스 확인 / 장소 바꾸기 → 지도
 else if(has('del')){const id=+d.del,live=S.active&&(S.curId==id||S.editId==id);   // v18.7: 진행 중인 코스면 진행도 함께 끝냄
  if(!confirm(live?'진행 중인 코스예요. 삭제하면 진행도 함께 종료돼요. 삭제할까요?':'이 코스를 삭제할까요?'))return;
  S.courses=S.courses.filter(x=>x.id!=id);
  if(live){S.active=false;S.start=null;S.curId=null;S.nfired={};S.nlog=[];S.unread=0;S.rsheet=false;S.wadj=false;resetBuild();toast('진행 중이던 코스를 삭제하고 종료했어요')}
  S.i='my'}
 else return;
 draw()});
document.addEventListener('submit',async e=>{   // 로그인 / 회원가입 (엔터 또는 버튼) → 구글 시트(member) 연동
 const fid=e.target.id;if(fid!='lgf'&&fid!='jf')return;e.preventDefault();
 if(S.lbusy)return;
 const err=(k,m,f)=>{S[k]=m;draw();const el=document.getElementById(f);if(el)el.focus()};
 if(fid=='lgf'){
  const id=S.lid.trim();
  if(!id)return err('lerr','아이디를 입력해주세요','lid');
  if(!S.lpw)return err('lerr','비밀번호를 입력해주세요','lpw');
  S.lbusy=true;S.lerr='';draw();
  const r=await memberApi({action:'login',userId:id,password:S.lpw});
  S.lbusy=false;
  if(r&&r.ok)return signIn(String(r.userId||id).slice(0,40),'id');
  return err('lerr',(r&&r.message)||'로그인하지 못했어요','lpw');
 }
 const id=S.jid.trim();
 if(!/^[A-Za-z0-9_]{4,20}$/.test(id))return err('jerr','아이디는 영문·숫자·_ 4~20자로 입력해주세요','jid');
 if(S.jpw.length<4)return err('jerr','비밀번호는 4자 이상 입력해주세요','jpw');
 if(S.jpw!==S.jpw2)return err('jerr','비밀번호가 서로 달라요','jpw2');
 S.lbusy=true;S.jerr='';draw();
 const r=await memberApi({action:'join',userId:id,password:S.jpw});
 S.lbusy=false;
 if(r&&r.ok){S.lid=id;S.lpw='';S.lerr='';S.jid='';S.jpw='';S.jpw2='';S.i='login';toast('회원가입이 완료됐어요. 로그인해주세요');return draw()}
 err('jerr',(r&&r.message)||'회원가입하지 못했어요','jid')});
document.addEventListener('input',e=>{
 if(e.target.id=='lid'||e.target.id=='lpw'){S[e.target.id]=e.target.value;if(S.lerr){S.lerr='';const el=document.getElementById('lgerr');if(el)el.remove()}}
 if(e.target.id=='jid'||e.target.id=='jpw'||e.target.id=='jpw2'){S[e.target.id]=e.target.value;if(S.jerr){S.jerr='';const el=document.getElementById('jgerr');if(el)el.remove()}}
 if(e.target.id=='q'){S.q=e.target.value;refreshSearch()}
 if(e.target.id=='wmin'){const v=parseInt(e.target.value,10);if(Number.isFinite(v)&&v>=10&&v<=300){S.wait=v;const el=document.getElementById('rgseta');if(el)el.innerHTML=rgsEta(S.hpick?avail(true):0);const hr=document.getElementById('rgshr');if(hr)hr.textContent=rgsHr()}}   // v1.6 대기시간 직접 입력(분)
 if(e.target.id=='rcq'){S.rcq=e.target.value;rcSuggest()}
 if(e.target.id=='cq'){S.cq=e.target.value;const el=document.getElementById('cl');if(el)el.innerHTML=clistHtml();const sr=document.querySelector('.mpl-s');if(sr)sr.outerHTML=mpSel()}   // 입력창은 다시 그리지 않고 목록만 갱신
 if(e.target.id=='wq'){S.wq=e.target.value;if(S.res.length||S.rstat)clearRes();suggest()}   // 다시 입력하면 이전 검색 결과 마커를 지우고 관련 장소 목록으로
});
document.addEventListener('keydown',e=>{
 if(e.target.id=='wq'&&e.key=='Enter'){e.preventDefault();S.wq=e.target.value;runSearch()}   // 엔터(검색) → 지도에 표시
 else if(e.key=='Escape'&&S.nopen){S.nopen=false;draw()}
});
document.addEventListener('change',e=>{   // 입력을 마치면 범위(5~240)에 맞춰 표시값 정리
 if(e.target.id=='lkeep'){S.lkeep=e.target.checked;return}
 if(e.target.id=='sort'){S.sort=e.target.value;draw();return}
 if(e.target.id=='rsort'){S.rsort=e.target.value;draw();return}
 if(e.target.id=='onow'){S.onow=e.target.value=='on';draw();return}
 if(e.target.id=='fonow'){S.fonow=e.target.value=='on';draw();return}
 if(e.target.id=='fsort'){S.fsort=e.target.value;draw();return}
 if(e.target.id=='cperiod'){S.cdate=e.target.value;draw();return}
 if(e.target.id=='csort'){S.csort=e.target.value;draw();return}
});
/* ---------- 코스 확인: 드래그로 순서 변경 ---------- */
let DR=null;
document.addEventListener('pointerdown',e=>{
 const h=e.target.closest&&e.target.closest('[data-drag]');if(!h||S.i!=='confirm')return;
 const cards=[...document.querySelectorAll('#order .pc2')],j=+h.dataset.drag,el=cards[j];if(!el)return;
 e.preventDefault();
 const rects=cards.map(c=>c.getBoundingClientRect());
 DR={j,el,cards,rects,y0:e.clientY,to:j,id:e.pointerId,gap:cards[1]?rects[1].top-rects[0].bottom:8};
 el.classList.add('drag');cards.forEach((c,i)=>{if(i!==j)c.classList.add('sh')});
 try{h.setPointerCapture(e.pointerId)}catch(_){}
});
document.addEventListener('pointermove',e=>{
 if(!DR||e.pointerId!==DR.id)return;
 const {j,el,cards,rects,gap}=DR,dy=e.clientY-DR.y0,cy=rects[j].top+rects[j].height/2+dy;
 el.style.transform=`translateY(${dy}px)`;
 let to=j;rects.forEach((r,i)=>{if(cy>=r.top&&cy<=r.bottom)to=i});
 if(cy<rects[0].top)to=0;if(cy>rects[rects.length-1].bottom)to=rects.length-1;
 DR.to=to;const sh=rects[j].height+gap;
 cards.forEach((c,i)=>{if(i===j)return;c.style.transform=(j<to&&i>j&&i<=to)?`translateY(${-sh}px)`:(j>to&&i>=to&&i<j)?`translateY(${sh}px)`:''});
});
const dragEnd=e=>{
 if(!DR||e.pointerId!==DR.id)return;
 const {j,to,cards}=DR;DR=null;
 if(e.type=='pointerup'&&to!==j){const [k]=S.sel.splice(j,1);S.sel.splice(to,0,k);draw()}
 else cards.forEach(c=>{c.style.transform='';c.classList.remove('drag','sh')});
};
document.addEventListener('pointerup',dragEnd);document.addEventListener('pointercancel',dragEnd);

/* ---------- v18.1 장소 목록 시트: 손잡이를 끌어 높이 조절 (놓으면 작게/크게 중 가까운 쪽으로) · 누르면 전환 ---------- */
const SH={id:null,y0:0,h0:0,H:0,el:null,moved:false};
function setSheet(x){S.sheetX=x;const el=document.getElementById('bsheet');if(!el)return;el.style.height='';el.classList.toggle('ex',x==='e');
 const h=el.querySelector('.sh-h');if(h){h.setAttribute('aria-expanded',x==='e');h.setAttribute('aria-label',`장소 목록 ${x==='e'?'줄이기':'크게 보기'} (위아래로 끌어서 조절)`)}
 setTimeout(()=>{if(KM.map&&document.getElementById('kmap')){const c=KM.map.getCenter();KM.map.relayout();KM.map.setCenter(c);readView();refreshMap()}},260)}   // 시트 높이가 바뀌면 지도 크기 다시 계산
document.addEventListener('pointerdown',e=>{
 const h=e.target.closest&&e.target.closest('[data-shh]');if(!h)return;
 const el=document.getElementById('bsheet'),mb=el&&el.parentElement;if(!el)return;
 e.preventDefault();SH.id=e.pointerId;SH.y0=e.clientY;SH.h0=el.getBoundingClientRect().height;SH.H=mb.getBoundingClientRect().height;SH.el=el;SH.moved=false;
 el.classList.add('drg');try{h.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{
 if(SH.id!==e.pointerId||!SH.el)return;const dy=e.clientY-SH.y0;if(!SH.moved&&Math.abs(dy)<4)return;SH.moved=true;
 SH.el.style.height=Math.min(SH.H*.8,Math.max(SH.H*.22,SH.h0-dy))+'px'});
const shEnd=e=>{
 if(SH.id!==e.pointerId||!SH.el)return;const el=SH.el;SH.el=null;SH.id=null;el.classList.remove('drg');
 if(!SH.moved){setSheet(S.sheetX==='e'?'c':'e');return}   // 그냥 누르면 전환
 const r=el.getBoundingClientRect().height/SH.H;setSheet(r>.47?'e':'c')};   // 놓은 높이에 따라 가까운 쪽으로
document.addEventListener('pointerup',shEnd);document.addEventListener('pointercancel',shEnd);
document.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('[data-shh]');if(!h)return;
 if(e.key==='ArrowUp'){e.preventDefault();setSheet('e')}else if(e.key==='ArrowDown'){e.preventDefault();setSheet('c')}});

/* ---------- 지도 위 칩 줄: 마우스로 끌어서 좌우로 넘기기 (터치는 손가락으로 밀면 기본 동작) ---------- */
const MC={el:null,x0:0,l0:0,id:null,moved:false};
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0)return;
 const el=e.target.closest&&e.target.closest('.mcats');if(!el)return;
 MC.el=el;MC.x0=e.clientX;MC.l0=el.scrollLeft;MC.id=e.pointerId;MC.moved=false;
});
document.addEventListener('pointermove',e=>{
 if(!MC.el||e.pointerId!==MC.id)return;
 const dx=e.clientX-MC.x0;
 if(!MC.moved&&Math.abs(dx)<5)return;           // 5px 넘게 움직여야 드래그로 인정 (그 전엔 그냥 클릭)
 MC.moved=true;MC.el.classList.add('drg');MC.el.scrollLeft=MC.l0-dx;
});
const mcEnd=e=>{if(!MC.el||e.pointerId!==MC.id)return;MC.el.classList.remove('drg');MC.el=null;setTimeout(()=>{MC.moved=false},0)};
document.addEventListener('pointerup',mcEnd);document.addEventListener('pointercancel',mcEnd);
document.addEventListener('click',e=>{if(MC.moved){e.stopPropagation();e.preventDefault();MC.moved=false}},true);   // 끌고 놓을 때 칩이 눌리지 않게
document.addEventListener('keydown',e=>{   // 키보드: 핸들에서 ↑↓
 const h=e.target.closest&&e.target.closest('[data-drag]');if(!h||!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();const j=+h.dataset.drag,n=j+(e.key=='ArrowUp'?-1:1);if(n<0||n>=S.sel.length)return;
 [S.sel[j],S.sel[n]]=[S.sel[n],S.sel[j]];draw();const nh=document.querySelector(`[data-drag="${n}"]`);if(nh)nh.focus();
});
draw();
loadPlaces();
const CDH={mp2:()=>miniPlayer(),whc:()=>whBar(),whcard:()=>whCard()};   // v1.9 통째로 다시 그리는 칸 (바뀐 경우만)
setInterval(()=>{if(!S.active)return;if(S.start&&remSec()<=0){finishCourse();return}checkAlerts();document.querySelectorAll('[data-cd]').forEach(el=>{const k=el.dataset.cd;
 if(CDH[k]){if(!S.wr&&k!=='mp2')return;const h=CDH[k]();if(h&&el._h!==h){const t=document.createElement('div');t.innerHTML=h;const n=t.firstElementChild;n._h=h;el.replaceWith(n)}return}
 if(k=='stage')el.textContent=stageTxt();
 else if(k=='left')el.textContent=leftTxt();
 else if(k=='mpd')el.textContent=mpDest();
 else if(k=='mpbig')el.textContent=mpLeft();
 else if(k=='mpret')el.textContent=backAt()+'까지 복귀';
 else if(k=='mpc')el.className='mp '+banner().c;
 else if(k=='st1')el.textContent=stageInfo().t;
 else if(k=='st2')el.textContent=stageInfo().s;
 else if(k=='hero')el.className='live2 '+banner().c;
 else if(k=='cdn')el.textContent=hms(remSec());
 else if(k=='ring')el.setAttribute('stroke-dasharray',ringDash());
 else if(k=='ph'){const c=curIdx();if(+el.dataset.cur!==c){el.dataset.cur=c;const ct=c>=0?P[S.sel[c]].c:null;el.style.setProperty('--c',ct?CC[ct]:'#4169E1');el.innerHTML=ct?ico(ct):UI.fork}}
 else if(k=='tl'){const c=curIdx();if(+el.dataset.cur!==c){el.dataset.cur=c;el.innerHTML=pgTl(c)}}
 else if(k=='banner'){const b=banner();el.className='bn '+b.c;el.textContent=b.t;el.hidden=b.c=='ok'}})},1000);

/* ===== 비짓서울 API 연동 (v15) =====
 * 앱을 열면 비짓서울 API에서 장소를 받아 addPlaces()로 목록에 추가합니다 (JSON 파일 없음).
 * 받아온 장소는 서점·도서관·공원과 똑같이 지도 핀 · 장소 이름 검색 · 카테고리 버튼 · 담기에 쓰입니다.
 *   API로 받는 버튼: 카페 · 체험관광(공예체험·전통체험) — 박물관·미술관·쇼핑은 data/*.json (전시회는 삭제)
 * 순서: 카테고리 목록 → 카테고리별 콘텐츠 목록(좌표 없음) → 장소마다 상세 조회(좌표·주소·전화·시간 등) → 추가
 * 결과는 localStorage에 24시간 캐시 (카테고리 구성을 바꾸면 VS_CKEY 의 숫자를 올리세요)
 */
(function () {
  const API_KEY = '4f825688-9ac1-4d47-b040-38c7a4aadc07';
  const BASE = 'https://api-call.visitseoul.net/api/v1';
  const TTL = 24 * 3600 * 1000;
  const VS_CKEY = 'vs:places:v5';
  const CONC = 2;                    // 상세 조회 동시 호출 수 (호출 제한에 걸리면 더 줄이세요)

  // c = 앱 버튼 이름 / codes = 코드 직접 지정 / under·mid·name = 카테고리 경로(예: "문화관광 > 전시시설 > 박물관")에서
  // 최상위 이름이 under, (선택) 두 번째 이름이 mid, 마지막 이름이 name 에 맞는 카테고리를 자동 선택 / not = 제외 / max = 최대 개수(최신순)
  // ※ 경로가 한글인지 영어인지 확실치 않아 둘 다 맞게 써둠. 콘솔의 '[비짓서울] 선택된 카테고리' 로그를 보고 조정
  const CULT = /문화관광|culture/i, EXH = /전시시설|exhibition/i, FEST = /축제|공연|행사|festival|event/i;
  // v20: 카페·체험관광은 다시 비짓서울 API로 실시간 호출 (JSON 사용 안 함)
  const PICK = [   // 카테고리 코드는 비짓서울 category/list 에서 확인한 값. 작은 카테고리부터 받아서 바로 뭔가 보이게 함
    // 박물관(Cr0q2v2)·미술관(Ct9t6m8)·쇼핑(전문매장·쇼핑몰/아울렛·전통시장·백화점)은 data/*.json 에서 읽음 (SOURCES 참고) · 마트/창고형(Ct1z4k9)은 안 씀
    { c: '체험관광', codes: ['Cq3m6s6', 'Cd0m9o0'], max: 500 },                               // Experience Programs > Craft Workshops(공예체험) · Traditional Experience(전통체험)
    { c: '카페', codes: ['Cx0t8m5'], max: 1000 },                                              // Cuisine > Cafes & Tea Shops
  ];

  const H = { 'Accept': 'application/json;charset=UTF-8', 'Content-Type': 'application/json;charset=UTF-8', 'VISITSEOUL-API-KEY': API_KEY };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function call(path, o) {
    const { method = 'POST', body, r500 = true } = o || {};
    let last = 0;
    for (let t = 0; t < 4; t++) {
      const r = await fetch(BASE + path, { method, headers: H, body: body && JSON.stringify(body) });
      if (r.ok) return r.json();
      last = r.status;
      const lk = method + ' ' + path.split('?')[0]; call.logged = call.logged || {};
      if (r.status >= 500 && !call.logged[lk]) { call.logged[lk] = 1; r.clone().text().then(t => console.warn('[비짓서울] 서버 오류 응답:', r.status, lk, t.slice(0, 300))).catch(() => {}); }   // 원인 확인용: 서버가 보낸 오류 내용을 1번만 출력
      if (r.status === 429 || (r500 && r.status >= 500)) {   // 호출 제한(429)·서버 오류는 점점 길게 쉬었다가 재시도. 상세 조회의 500은 그 콘텐츠 자체 오류라 재시도 안 함
        const ra = +r.headers.get('Retry-After');
        await sleep(ra > 0 ? Math.min(ra, 30) * 1000 : 1500 * 2 ** t);
        continue;
      }
      const e = new Error(r.status + ' ' + method + ' ' + path); e.status = r.status; throw e;
    }
    const e = new Error(`재시도 초과 (마지막 응답 ${last}) ${path}`); e.status = last; throw e;
  }

  async function listAll(code, limit) {
    const out = [];
    for (let p = 1; out.length < limit; p++) {
      const d = await call('/contents/list', { body: { com_ctgry_sn: code, lang_code_id: 'ko', sort_type: 'latest', page_no: p } });
      if (d.data[0] && !listAll.logged) { listAll.logged = 1; console.info('[비짓서울] 목록 항목 예시:', JSON.stringify(d.data[0]).slice(0, 500)); }
      out.push(...d.data);
      if (!d.data.length || out.length >= d.paging.total_count) break;
    }
    return out.slice(0, limit);
  }

  // 상세 조회는 POST 만 허용됨 (GET 은 서버가 405 로 거부)
  async function detail(cid) {
    return (await call('/contents/info', { body: { cid }, r500: false })).data;
  }

  // 날짜 → 숫자(YYYYMMDD). '2026.12.31' · '2026-12-31' · '20261231' 어떤 형식이든 같은 값 (예전엔 글자 비교라 '-' 형식이면 진행 중 전시도 끝난 것으로 빠졌음)
  const dnum = s => { const m = /(\d{4})\D?(\d{1,2})\D?(\d{1,2})/.exec(String(s || '')); return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : null; };
  const todayN = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };   // 한국 시간 기준 오늘
  // 좌표가 없는 전시·행사는 주소로 위치 찾기 (카카오 주소 검색 · 지도 SDK의 services 사용)
  const geocode = addr => new Promise(res => {
    const a = String(addr || '').replace(/\([^)]*\)/g, ' ').split(/[,·]/)[0].replace(/\s+/g, ' ').trim();   // 괄호(층·관 이름 등) 빼고 첫 주소만
    if (!a || typeof kLoad !== 'function') return res(null);
    const ok = kLoad(() => {
      try { new kakao.maps.services.Geocoder().addressSearch(a, (d, st) => res(st === kakao.maps.services.Status.OK && d[0] ? { lat: +d[0].y, lng: +d[0].x } : null)); }
      catch (e) { res(null); }
    });
    if (!ok) res(null);
  });
  const clean = (s, n) => String(s == null ? '' : s).replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim().slice(0, n);
  const lines = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').split('\n').map(v => v.trim()).filter(Boolean).join(' / ').slice(0, n);

  // 상세 응답 → 앱 장소 형식 (정보는 상세 패널에 전부 표시)
  function toPlace(c, d, cid) {
    const x = d.extra || {}, t = d.traffic || {}, lat = +t.map_position_y, lng = +t.map_position_x;
    const end = dnum(d.schdul_info_endde);
    if (end && end < todayN()) return { _skip: 'ended' };   // 이미 끝난 전시/행사
    const noXY = !lat || !lng, addr0 = t.new_adres || t.adres || '';
    if (noXY && !addr0) return { _skip: 'nocoord' };       // 좌표도 주소도 없음
    const fee = x.trrsrt_use_chrge === 'F' ? '무료' : x.trrsrt_use_chrge === 'C' ? '유료' : '';
    return {
      n: d.post_sj, c, e: CE[c], cid, lat: noXY ? null : lat, lng: noXY ? null : lng, _geo: noXY,
      addr: t.new_adres || t.adres || '', tel: x.cmmn_telno || '', site: x.cmmn_hmpg_url || '',
      hrsTxt: lines(x.cmmn_use_time, 200), closedTxt: lines(x.closed_days, 120), bizDays: lines(x.business_days, 80),
      period: d.schdul_info_bgnde ? d.schdul_info_bgnde + (d.schdul_info_endde ? ' ~ ' + d.schdul_info_endde : '') : '',
      fee: [fee, clean(x.trrsrt_use_chrge_guidance, 160)].filter(Boolean).join(' · '),
      subway: clean(t.subway_info, 120), important: clean(x.cmmn_important, 160),
      access: Array.isArray(x.disabled_facility) ? x.disabled_facility.join(', ') : '',
      desc: clean(d.post_desc || d.sumry, 240), tags: Array.isArray(d.tag) ? d.tag.slice(0, 8).map(v => '#' + v).join(' ') : '',
    };
  }

  const VS_FAIL = [];
  let gap = 200, streak = 0, halted = false;   // 요청 간격(자동 조절) · 연속 실패 수 · 서버가 계속 실패하면 중단

  // 받은 장소를 앱에 추가 (같은 장소는 한 번만). 입력창이 있는 화면은 다시 그리지 않음(타이핑 끊김 방지)
  function add(list) {
    const have = new Set(P.map(p => p.c + '|' + p.n + '|' + p.lat + '|' + p.lng));
    list = list.filter(p => { const k = p.c + '|' + String(p.n || '').trim() + '|' + p.lat + '|' + p.lng; if (have.has(k)) return false; have.add(k); return true; });
    if (!list.length) return;
    addPlaces(list, false);
    if (S.i === 'map') refreshMap(); else if (S.i === 'home' || (S.i === 'my' && courseDirty)) { courseDirty = false; draw(); }
  }

  // 카테고리별 캐시 (24시간). 받는 도중에도 주기적으로 저장 → 새로고침해도 받은 곳까지는 남고, 이어서 받음
  const ckey = c => VS_CKEY + ':' + c;
  const sigOf = p => p.codes.join(',') + (p.ver ? '#' + p.ver : '');
  const OLD_OK = new Set();   // sig 없이 저장된 예전 캐시는 쓰지 않음 (체험관광 코드가 바뀜)
  // JSON으로 옮긴 카테고리(미술관·박물관·쇼핑)의 예전 API 캐시는 지워서 저장 공간 확보
  try { ['미술관', '박물관', '쇼핑', '전시회'].forEach(c => localStorage.removeItem(VS_CKEY + ':' + c)); } catch (e) {}
  const readCache = p => { try { const v = JSON.parse(localStorage.getItem(ckey(p.c))); if (!v || Date.now() - v.t >= TTL || !Array.isArray(v.places)) return null; if (v.sig ? v.sig !== sigOf(p) : !OLD_OK.has(p.c)) return null; return { places: v.places, done: Array.isArray(v.done) ? v.done : [], complete: v.complete !== false }; } catch (e) { return null; } };
  const writeCache = (p, places, done, complete) => { try { localStorage.setItem(ckey(p.c), JSON.stringify({ t: Date.now(), sig: sigOf(p), places, done, complete })); } catch (e) { /* 용량 초과면 캐시 생략 */ } };

  async function run() {
    const jobs = [];
    for (const p of PICK) {
      const c = readCache(p);
      if (c) { add(c.places); if (c.complete) continue; }   // 다 받은 카테고리는 API를 부르지 않음
      jobs.push({ p, pr: c, skip: new Set(c ? c.done : []), items: [], i: 0, out: [], done: [], bad: [], pend: [], sinceSave: 0, lastAdd: Date.now(), err: null, why: { ended: 0, nocoord: 0, geo: 0 } });
    }
    if (!jobs.length) { if (typeof placesDone === 'function') placesDone(true); return; }   // 전부 캐시에 있으면 바로 완료
    if (typeof liveToast === 'function') liveToast('비짓서울 장소를 받는 중이에요. 처음엔 몇 분 걸리고, 받는 대로 지도에 나타나요');

    // 1) 카테고리별 콘텐츠 목록 (가벼운 호출)
    const seen = new Set();
    for (const j of jobs) {
      try {
        let items = [];
        for (const code of j.p.codes) { const got = await listAll(code, j.p.max - items.length); console.info('[비짓서울] 코드', code, '목록', got.length, '건'); items.push(...got); }
        j.items = items.filter(x => !seen.has(x.cid) && !j.skip.has(x.cid)); j.items.forEach(x => seen.add(x.cid));
      } catch (e) { j.err = e; console.error('[비짓서울] 목록 실패:', j.p.c, e.message); }
    }

    // 2) 상세 조회: 카테고리를 번갈아 가며 하나씩 → 모든 버튼에 골고루, 빨리 채워짐
    const save = (j, complete) => writeCache(j.p, (j.pr ? j.pr.places : []).concat(j.out), [...j.skip, ...j.done], complete);
    const flush = j => { if (j.pend.length) { add(j.pend); j.pend = []; } save(j, false); j.sinceSave = 0; };
    let rr = 0;
    const nextJob = () => { for (let k = 0; k < jobs.length; k++) { const j = jobs[(rr + k) % jobs.length]; if (j.i < j.items.length) { rr = (rr + k + 1) % jobs.length; return j; } } return null; };
    const attempt = async it => {   // 서버 500은 일시적인 경우가 많아서, 실패하면 점점 길게 쉬었다가 같은 요청(POST)을 다시 보냄
      for (let a = 0; a < 3; a++) {
        try { return { ok: true, r: toPlace(null, await detail(it.cid), it.cid) }; }
        catch (e) { await sleep(Math.min(8000, 800 * 2 ** a)); }
      }
      return { ok: false };
    };
    const one = async (j, it) => {
      const x = await attempt(it);
      if (x.ok) {
        j.done.push(it.cid); streak = 0; gap = Math.max(200, gap * 0.8);
        let r = x.r;
        if (r && r._skip) { j.why[r._skip]++; r = null; }
        if (r && r._geo) {                                          // 좌표 없음 → 주소로 위치 찾기
          const g = await geocode(r.addr);
          if (g) { r.lat = g.lat; r.lng = g.lng; j.why.geo++; } else { j.why.nocoord++; r = null; }
          if (r) delete r._geo;
        }
        if (r) { r.c = j.p.c; r.e = CE[j.p.c]; j.out.push(r); j.pend.push(r); }
        if (j.pend.length >= 8 || (j.pend.length && Date.now() - j.lastAdd > 4000)) { add(j.pend); j.pend = []; j.lastAdd = Date.now(); }   // 8개 모이거나 4초가 지나면 화면에 반영
        if (++j.sinceSave >= 25) flush(j);                         // 25개마다 저장 (새로고침해도 이어받기)
      } else {
        j.bad.push(it); streak++; gap = Math.min(3000, gap * 1.5);
        if (streak % 10 === 0) { if (streak >= 40) halted = true; else { console.warn('[비짓서울] 연속 실패 ' + streak + '건 → 20초 쉬었다가 계속'); await sleep(20000); } }
      }
    };
    await Promise.all(Array.from({ length: CONC }, async () => {
      for (let j; !halted && (j = nextJob());) { await one(j, j.items[j.i++]); await sleep(gap); }
    }));
    for (let round = 0; round < 2 && !halted && jobs.some(j => j.bad.length); round++) {   // 못 받은 콘텐츠는 잠시 쉬었다가 최대 2번 더 시도
      await sleep(5000 * (round + 1));
      for (const j of jobs) { const again = j.bad; j.bad = []; for (const it of again) { if (halted) { j.bad.push(it); continue; } await one(j, it); await sleep(gap); } }
    }

    // 3) 마무리: 저장 + 결과 로그
    const failed = [];
    for (const j of jobs) {
      flush(j);
      const nf = j.bad.length, complete = !j.err && !halted && nf <= Math.max(3, j.items.length * 0.05);   // 원래 500이 나는 콘텐츠 몇 개 때문에 매번 다시 받지 않도록 5%(최소 3건)까진 완료로 침
      save(j, complete);
      j.bad.forEach(it => VS_FAIL.push(it.cid));
      console.info(`[비짓서울] ${j.p.c}: 새로 받을 목록 ${j.items.length}건 → 표시 ${j.out.length}건 (상세 조회 실패 ${nf}건${halted ? ', 서버 불안정으로 중단' : ''}, 제외: 끝난 전시·행사 ${j.why.ended}건 · 좌표·주소 없음 ${j.why.nocoord}건 · 그 밖 ${Math.max(0, j.done.length - j.out.length - j.why.ended - j.why.nocoord)}건 / 주소로 위치를 찾은 곳 ${j.why.geo}건)`);
      if (!complete) failed.push(j.p.c);
    }
    if (VS_FAIL.length) console.info(`[비짓서울] 상세 정보를 못 받은 콘텐츠 ${VS_FAIL.length}건 (다음 새로고침 때 이어서 시도):`, VS_FAIL.join(', '));
    if (failed.length && typeof liveToast === 'function') liveToast(halted ? '비짓서울 서버가 불안정해요. 받은 장소까지만 표시했어요. 잠시 뒤 새로고침하면 이어서 받아요' : `비짓서울 ${failed.join('·')} 장소를 일부 못 불러왔어요. 새로고침하면 이어서 받아요`);
    else if (typeof liveToast === 'function') liveToast('비짓서울 장소를 모두 받았어요');
    if (typeof placesDone === 'function') placesDone(!failed.length && !halted);
  }

  run().catch(e => {
    console.error('[비짓서울]', e);
    if (typeof liveToast === 'function') liveToast('비짓서울 장소를 불러오지 못했어요');
    if (typeof placesDone === 'function') placesDone(false);
  });
})();
