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

## 트러블 슈팅

### 상황

- 공공 데이터 API 호출을 통해 데이터를 가져오는데 렌더링이 되지 않는 현상
- `Next.js encountered uncached data during prerendering.` 에러 로그가 콘솔에 나타나는 현상

### 해결

- `return`안에서 문법이 잘못되어 있어 출력되지 않는 현상 해결
- fetch 실행시 `cache: 'force-cache'` 추가
