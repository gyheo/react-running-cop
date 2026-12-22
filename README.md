# React Running CoP

- Running 대회 정보 제공 및 개인 러닝대회 아카이빙

## 주차별 진행 상황

### 1주차

- [x] Next.js 프로젝트 및 Github Repository 만들기
- [x] 아이디어 선정, 마라톤 오픈 API 알아보기
[문화체육관광부_국내마라톤대회 정보](https://www.data.go.kr/data/15138980/fileData.do)

### 2주차

- [x] [문화체육관광부_국내마라톤대회 정보](https://www.data.go.kr/data/15138980/fileData.do) API를 활용한 마라톤 대회 리스트 가져오기
- [x] 마라톤 대회 리스트를 위한 페이지 만들기

### 3주차

- [x] 러닝기록 저장 추가
- [x] 404 페이지 추가
- [x] 대회목록 리스트 조회 시 로딩 화면 반영
- [x] Vercel 통한 배포 및 확인

## API 키 설정

대회 정보 API 키는 브라우저에 노출되지 않도록 서버 환경 변수로 관리
프로젝트 루트의 `.env.local` 파일에 발급받은 키를 설정

```env
ODCLOUD_SERVICE_KEY=발급받은_서비스키
```

## 트러블 슈팅

### 상황

- 공공 데이터 API 호출을 통해 데이터를 가져오는데 렌더링이 되지 않는 현상
- `Next.js encountered uncached data during prerendering.` 에러 로그가 콘솔에 나타나는 현상

### 해결

- `return`안에서 문법이 잘못되어 있어 출력되지 않는 현상 해결
- fetch 실행시 `cache: 'force-cache'` 추가
