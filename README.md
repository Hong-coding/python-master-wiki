# Python 마스터 위키

Python과 프로그래밍을 전혀 모르는 사람이 실무 수준(업무 자동화·데이터 분석·웹 API·테스트)까지 익히도록 만든 한국어 학습 위키입니다. [VitePress](https://vitepress.dev/)로 만들었고, 도식은 [Mermaid](https://mermaid.js.org/)로 그립니다.

- 사이트: https://hong-coding.github.io/python-master-wiki/
- 기준 버전: Python 3.13에서 모든 예제 실행 확인 (3.10 · 3.12 · 3.14 · 3.15 등 버전별 차이는 본문에 표시)

## 구성

| 경로 | 내용 |
|---|---|
| `docs/guide/` | 학습 로드맵, 전체 목차, 공부하는 법, 진도 체크리스트, 문서 작성 규칙 |
| `docs/part0-start/` ~ `docs/part11-master/` | 파트별 레슨 (입문 → 마스터) |
| `docs/appendix/` | 문법 치트시트, 내장 함수 표, 용어 사전, FAQ, 참고 자료 |
| `docs/.vitepress/curriculum.mts` | **커리큘럼 단일 정의.** 사이드바·목차·파트 소개 표·진도 체크리스트가 모두 여기서 만들어집니다 |
| `docs/.vitepress/theme/` | 테마 확장과 컴포넌트(LessonMeta, CurriculumToc, PartLessons, ProgressChecklist, Mermaid) |
| `scripts/fix-frontmatter.mjs` | frontmatter `title`의 콜론 등을 따옴표로 감싸 주는 스크립트 |

레슨을 추가·이동할 때는 마크다운 파일을 만들고 `curriculum.mts`에 한 줄을 추가합니다. 작성 규칙은 `docs/guide/writing-guide.md`에 있습니다.

## 로컬에서 실행

Node.js 20 이상이 필요합니다(Node 22·24에서 확인).

```bash
npm ci
npm run dev          # http://localhost:5186
```

## 빌드

```bash
npm run fix:frontmatter   # title의 콜론 등 YAML 특수문자를 따옴표로 감쌉니다
npm run build             # 결과: docs/.vitepress/dist
npm run preview           # 빌드 결과 미리 보기 (http://localhost:5186)
```

하위 경로(예: GitHub Pages의 `/python-master-wiki/`)에 올릴 때는 `WIKI_BASE` 환경 변수로 base를 지정합니다.

```bash
WIKI_BASE=/python-master-wiki/ npm run build
```

## Docker로 상시 띄우기

빌드 후 nginx로 정적 파일을 서비스합니다.

```bash
docker compose up -d --build   # http://localhost:8096
docker compose down
```

## GitHub Pages 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드해 GitHub Pages에 배포합니다. 저장소 설정의 Pages 소스는 **GitHub Actions**여야 합니다. 수동 실행은 다음과 같습니다.

```bash
gh workflow run deploy.yml
```

## Mermaid 도식

펜스 언어를 `mermaid`로 쓰면 됩니다. `config.mts`의 markdown-it 설정이 펜스를 `<Mermaid>` 컴포넌트로 바꾸고, 컴포넌트가 브라우저에서만 mermaid를 불러와 그립니다(SSR 빌드 중에는 원문을 출력). 다크 모드로 바꾸면 다시 그립니다. 라벨은 큰따옴표로 감싸는 등 작성 규칙은 `docs/guide/writing-guide.md`를 봅니다.

## 실습 환경 주의

본문의 예제는 실습 폴더(`C:\py-practice`, `~/py-practice`)에서 실행하는 것을 전제로 합니다. 외부 패키지는 시스템 전역이 아니라 가상 환경(`.venv`)에 설치하세요. 예제의 API 키·비밀번호(`changeme`, `<API 키>` 등)는 예시 값이며, 실제 값은 코드나 저장소에 하드코딩하지 말고 환경 변수나 `.env` 파일(저장소에 올리지 않음)로 넘기세요.

## 라이선스

학습용 문서입니다. 본문에서 소개하는 외부 라이브러리는 각 프로젝트의 라이선스를 따르며, 업무에 도입할 때는 소속 조직의 담당 부서에 라이선스 확인을 받으세요.
