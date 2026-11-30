---
title: 다음 단계
---

# 다음 단계

<LessonMeta level="마스터" :minutes="20" prev="파트별 체크 문항과 실기 문제로 내 수준을 진단했습니다." />

## 이번에 배울 것

- 파이썬으로 갈 수 있는 **분야별 로드맵**: 웹 백엔드, 데이터 분석·시각화, 머신러닝, 자동화·크롤링, 데브옵스
- 외부 라이브러리를 고를 때 **신뢰성과 라이선스**를 확인하는 법
- 웹 크롤링 전에 지켜야 할 것(robots.txt, 이용약관)
- **공식 문서 읽는 법**: docs.python.org의 구조와 `help()`
- 오픈소스에 기여하는 첫걸음

## 먼저 알아 둘 것

- [자가 진단](./05-self-assessment)에서 최소한 "초급" 단계까지 채웠다면 이 레슨의 어느 분야로 가도 됩니다.
- 이 레슨에 나오는 외부 라이브러리 이름은 **"이런 것이 있다"는 안내**이지 추천·보증이 아닙니다. 설치 전에 아래 "라이브러리 고르는 법"을 꼭 읽으세요.
- 라이선스 판단은 이 위키가 확정할 수 있는 일이 아닙니다. 회사 업무에 쓸 때는 **사내 담당 부서(법무·보안·오픈소스 관리 담당)에 확인**하세요.

## 비유로 이해하기

운전면허를 땄다고 바로 화물차·버스·택시를 몰 수 있는 것은 아닙니다. 기본 운전 실력 위에 **어떤 차를 몰지**에 따라 따로 익힐 것이 있습니다. 화물차는 적재와 긴 차체, 택시는 길 찾기와 손님 응대가 중요합니다.

이 위키에서 배운 파이썬은 운전면허입니다. 이제 웹 서비스를 만들지, 데이터를 분석할지, 업무를 자동화할지에 따라 **그 분야의 도구와 지식**을 더 익히면 됩니다. 다행히 기본기는 어느 분야에서나 그대로 씁니다.

## 개념 설명

### 분야 한눈에 보기

```mermaid
flowchart TD
  core["이 위키의 기본기<br/>문법 · 자료구조 · 예외 · 파일 · 모듈<br/>OOP · 타입 힌트 · 테스트"]
  core --> web["웹 백엔드<br/>FastAPI · Django · DB · 인증"]
  core --> data["데이터 분석 · 시각화<br/>pandas · Jupyter · 차트"]
  data --> ml["머신러닝<br/>scikit-learn · 딥러닝 프레임워크"]
  core --> auto["자동화 · 크롤링<br/>파일 · 엑셀 · API · 웹 페이지"]
  core --> ops["데브옵스<br/>스크립트 · CI · 클라우드 SDK"]
  web --> ops
```

모든 분야가 이 위키의 기본기 위에 있습니다. 머신러닝은 데이터 분석을 먼저 익히는 것이 자연스럽고, 웹 백엔드를 하다 보면 배포·자동화(데브옵스)로 이어지는 경우가 많습니다. 하나를 골라 깊게 판 뒤 옆으로 넓히는 것을 권합니다.

| 분야 | 이런 사람에게 | 이 위키에서 이어지는 레슨 |
|---|---|---|
| 웹 백엔드 | 서비스·앱의 서버를 만들고 싶다 | [FastAPI로 웹 API 만들기](../part10-practice/05-fastapi), [할 일 관리 API 서버](../part10-practice/07-project-todo-api) |
| 데이터 분석·시각화 | 엑셀로 하던 분석을 더 크게, 반복 가능하게 하고 싶다 | [pandas 데이터 분석 입문](../part10-practice/04-pandas), [매출 리포트 자동화](../part10-practice/06-project-sales-report) |
| 머신러닝 | 데이터로 예측·분류 모델을 만들고 싶다 | 데이터 분석부터 |
| 자동화·크롤링 | 반복 업무를 줄이고 싶다 | [파일 정리 스크립트](../part10-practice/01-file-automation), [엑셀과 CSV 보고서](../part10-practice/02-excel-csv-report), [웹 요청](../part10-practice/03-http-api) |
| 데브옵스 | 서버 운영·배포·인프라를 자동화하고 싶다 | [로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer), [패키징](../part9-tools/05-packaging) |

### 로드맵 1: 웹 백엔드

웹 백엔드(backend, 사용자에게 보이지 않는 서버 쪽 프로그램)는 요청을 받아 데이터를 저장·조회하고 응답을 돌려줍니다.

| 단계 | 익힐 것 | 메모 |
|---|---|---|
| 1. HTTP 기초 | 메서드(GET·POST·PUT·DELETE), 상태 코드, 헤더, JSON | [웹 요청 레슨](../part10-practice/03-http-api)에서 맛봤습니다 |
| 2. 프레임워크 하나 | **FastAPI**(타입 힌트 기반, 자동 문서, 비동기 지원) 또는 **Django**(관리자 화면·ORM·인증이 모두 들어 있는 "배터리 포함" 프레임워크) | API 서버만이면 FastAPI, 관리 화면이 있는 웹사이트 전체면 Django가 출발하기 좋습니다. Flask처럼 더 작은 프레임워크도 있습니다 |
| 3. 데이터베이스 | SQL 기초(SELECT·INSERT·UPDATE·DELETE, JOIN, 인덱스), 표준 라이브러리 `sqlite3`, ORM(객체로 DB를 다루는 도구, 예: Django ORM, SQLAlchemy) | **UPDATE·DELETE는 먼저 SELECT로 범위를 확인하고 트랜잭션 안에서** 실행하는 습관을 처음부터 들이세요 |
| 4. 인증·보안 | 비밀번호 해시, 토큰 인증, 입력 검증, SQL 인젝션·XSS 방어, 비밀 값은 환경 변수로 | 보안 공부는 OWASP Top 10 같은 공개 자료로 시작합니다 |
| 5. 테스트·배포 | pytest로 API 테스트, 로그, 서버에 올리기(리눅스 기초, 리버스 프록시, 컨테이너 개념) | 데브옵스 로드맵과 이어집니다 |

**첫 프로젝트 예:** [할 일 관리 API 서버](../part10-practice/07-project-todo-api)에 SQLite 저장, 사용자 로그인, 테스트를 추가해 봅니다.

### 로드맵 2: 데이터 분석 · 시각화

| 단계 | 익힐 것 | 메모 |
|---|---|---|
| 1. 노트북 환경 | **Jupyter**(코드·결과·설명을 한 문서에 섞어 쓰는 도구), VS Code의 노트북 기능 | 분석 과정을 기록하며 실행하기 좋습니다 |
| 2. pandas 심화 | 그룹·피벗, 결측값 처리, 날짜 다루기, 여러 표 합치기(merge) | 이 위키의 pandas 레슨 다음 단계 |
| 3. 시각화 | matplotlib(가장 기본), seaborn(통계 차트), plotly(대화형 차트) | 한글이 네모로 깨지면 한글 글꼴을 지정해야 합니다 |
| 4. 통계 기초 | 평균·중앙값·분산, 상관, 표본과 모집단, 가설 검정 | 도구보다 **질문을 바르게 세우는 것**이 중요합니다 |
| 5. SQL과 대용량 | SQL로 데이터 뽑기, 더 빠른 데이터프레임 도구(polars, DuckDB 등) | 데이터가 메모리보다 크면 도구를 바꿉니다 |

**첫 프로젝트 예:** 공공 데이터 포털 같은 곳의 공개 데이터(이용 조건 확인)를 내려받아 질문 3개를 세우고, 표와 차트로 답하는 노트북을 만듭니다. 개인정보가 들어 있는 데이터는 쓰지 않습니다.

### 로드맵 3: 머신러닝

| 단계 | 익힐 것 | 메모 |
|---|---|---|
| 1. 데이터 분석 기본기 | 로드맵 2의 1~4단계 | 모델보다 데이터 정리가 훨씬 오래 걸립니다 |
| 2. 수학 기초 | 선형대수(벡터·행렬), 미분의 개념, 확률 | 처음에는 직관만 잡고, 필요할 때 깊게 봅니다 |
| 3. 고전 머신러닝 | **scikit-learn**: 학습/테스트 나누기, 회귀·분류·군집, 교차 검증, 평가 지표 | 과적합(학습 데이터만 외우는 문제)을 이해하는 것이 핵심 |
| 4. 딥러닝 | PyTorch 같은 딥러닝 프레임워크, GPU, 이미지·텍스트 모델 | 공식 튜토리얼이 잘 되어 있습니다 |
| 5. 배포와 운영 | 모델을 API로 제공(FastAPI), 데이터 변화 감시 | 웹 백엔드 로드맵과 만납니다 |

머신러닝 모델은 학습 데이터의 편향을 그대로 배웁니다. 사람에 관한 판단(채용·대출 등)에 쓰는 모델은 공정성과 개인정보 보호를 특히 신경 써야 합니다.

### 로드맵 4: 자동화 · 크롤링

| 단계 | 익힐 것 | 메모 |
|---|---|---|
| 1. 파일·엑셀·CSV | pathlib, openpyxl, csv | [Part 10](../part10-practice/) 1~2레슨 |
| 2. API 호출 | requests·httpx, 인증 키는 환경 변수로, 재시도·타임아웃 | **API가 있으면 크롤링보다 API를 먼저** 씁니다 |
| 3. 웹 페이지 읽기 | HTML 구조, BeautifulSoup 같은 HTML 파서 | 정적 페이지 |
| 4. 브라우저 자동화 | Playwright·Selenium 같은 도구 | 자바스크립트로 그려지는 페이지 |
| 5. 예약 실행 | Windows 작업 스케줄러, cron, 로그 남기기, 실패 알림 | [logging](../part5-modules/05-logging) |

::: warning 크롤링 전에 반드시 확인할 것
웹 크롤링(crawling, 프로그램으로 웹 페이지를 자동으로 읽어 오는 것)은 기술보다 **규칙**이 먼저입니다.

1. **이용약관**: 많은 사이트가 자동 수집을 약관으로 금지합니다. 금지되어 있으면 하지 않습니다.
2. **robots.txt**: 사이트 주소 뒤에 `/robots.txt`를 붙이면 "어떤 로봇이 어느 경로를 읽어도 되는지" 적힌 파일이 나옵니다. 지켜야 할 최소한의 약속입니다(아래 예제에서 확인하는 법을 봅니다).
3. **공식 API가 있는지**: 있으면 API를 씁니다. 안정적이고 허용된 방법입니다.
4. **요청 간격**: 짧은 시간에 요청을 몰아 보내면 서버에 부담을 주고 차단당합니다. 요청 사이에 쉬는 시간을 둡니다.
5. **개인정보·저작권**: 개인정보를 모으거나, 수집한 글·이미지를 그대로 다시 게시하면 법적 문제가 될 수 있습니다.
6. **로그인이 필요한 페이지**: 남의 계정 정보로 접근하거나 접근 제한을 우회하지 않습니다.

법적 판단이 필요한 경우(업무 목적 수집, 데이터 재배포 등)는 혼자 판단하지 말고 담당 부서나 전문가에게 확인하세요.
:::

### 로드맵 5: 데브옵스

데브옵스(DevOps, 개발과 운영을 이어 배포·운영을 자동화하는 일)에서 파이썬은 "접착제" 역할을 합니다.

| 단계 | 익힐 것 | 메모 |
|---|---|---|
| 1. 리눅스와 셸 | 파일·권한·프로세스, bash 기초, SSH | 서버는 대부분 리눅스입니다 |
| 2. 운영 스크립트 | `subprocess`·`argparse`·`logging`·`pathlib`, 로그 분석 | [로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer) |
| 3. Git과 CI | 브랜치·풀 리퀘스트, CI(코드를 올릴 때마다 테스트·ruff를 자동 실행) | pytest·ruff를 CI에서 돌리는 것부터 |
| 4. 컨테이너·클라우드 | 컨테이너 개념, 클라우드 SDK(파이썬으로 클라우드 자원 다루기) | 클라우드 비용·권한 설정에 주의 |
| 5. 설정 관리·모니터링 | 설정 자동화 도구, 지표 수집과 알림 | |

**첫 프로젝트 예:** 서버 로그에서 오류를 세어 하루 한 번 요약을 파일로 남기는 스크립트를 만들고, 작업 스케줄러로 예약합니다. 비밀번호·토큰은 코드에 넣지 않고 환경 변수로 읽습니다.

### 외부 라이브러리 고르는 법

PyPI에는 누구나 패키지를 올릴 수 있습니다. 대부분은 선의로 만든 좋은 도구지만, **이름을 비슷하게 지은 악성 패키지**(타이포스쿼팅)가 발견된 사례도 있습니다. 설치 전에 아래를 확인하세요.

| 확인 항목 | 어떻게 | 왜 |
|---|---|---|
| 정확한 이름 | 공식 문서·PyPI 페이지에서 이름을 복사 | 오타 하나로 다른 패키지가 설치될 수 있음 |
| 관리 상태 | PyPI의 최근 릴리스 날짜, 저장소의 최근 커밋·이슈 응답 | 몇 년째 방치된 패키지는 보안 수정이 없음 |
| 사용자 규모 | 공식 문서의 존재, 저장소의 사용자·기여자 수 | 많이 쓰일수록 문제가 빨리 발견됨 |
| 지원 Python 버전 | PyPI의 "Requires: Python", 분류 정보 | 내 버전에서 안 될 수 있음 |
| **라이선스** | PyPI 페이지의 License, 저장소의 `LICENSE` 파일 | 라이선스마다 고지 의무·소스 공개 의무 등이 다름 |
| 의존성 | 설치하면 함께 깔리는 패키지 수 | 의존성이 많을수록 관리할 것이 늘어남 |

설치된 패키지의 버전과 라이선스 표기는 코드로도 확인할 수 있습니다.

```python
# package_info.py
from importlib.metadata import metadata, version, PackageNotFoundError

for name in ["requests", "pandas", "fastapi", "없는패키지"]:
    try:
        meta = metadata(name)
    except PackageNotFoundError:
        print(f"{name}: 설치되어 있지 않습니다")
        continue
    license_text = meta.get("License-Expression") or meta.get("License") or "(메타데이터에 없음)"
    print(f"{name} {version(name)}")
    print(f"  라이선스 표기: {license_text[:60]}")
    print(f"  홈페이지: {meta.get('Home-page') or '(없음)'}")
    urls = meta.get_all("Project-URL") or []
    for u in urls[:2]:
        print(f"  {u}")
```

```text
requests 2.34.2
  라이선스 표기: Apache-2.0
  홈페이지: (없음)
  Documentation, https://requests.readthedocs.io
  Source, https://github.com/psf/requests
pandas 3.1.1
  라이선스 표기: BSD-3-Clause
  홈페이지: (없음)
  homepage, https://pandas.pydata.org
  source, https://github.com/pandas-dev/pandas
fastapi 0.165.0
  라이선스 표기: MIT
  홈페이지: (없음)
  Homepage, https://github.com/fastapi/fastapi
  Documentation, https://fastapi.tiangolo.com/
없는패키지: 설치되어 있지 않습니다
```

(가상 환경에 설치된 패키지로 실행한 결과입니다. 버전은 설치 시점에 따라 다릅니다.)

- `importlib.metadata`는 표준 라이브러리라 따로 설치할 필요가 없습니다.
- 라이선스 정보는 패키지마다 `License-Expression`(새 방식) 또는 `License`(옛 방식)에 들어 있고, 비어 있는 패키지도 있습니다.
- **이것은 배포자가 스스로 적은 표기일 뿐입니다.** 실제 라이선스 조건, 그 패키지가 의존하는 다른 패키지의 라이선스까지 확인해야 하며, 회사 제품에 넣을지는 담당 부서의 확인을 받으세요.

### 공식 문서 읽는 법

docs.python.org는 파이썬의 가장 정확한 자료입니다. 처음에는 양이 많아 보이지만 구조를 알면 원하는 것을 빨리 찾습니다.

| 메뉴 | 내용 | 언제 보나 |
|---|---|---|
| Tutorial(자습서) | 언어 전체를 차례로 소개 | 한 번 통독. 한국어판이 있습니다(docs.python.org/ko/3/tutorial) |
| Library Reference(라이브러리 레퍼런스) | 내장 함수·자료형·표준 모듈의 모든 기능 | **가장 자주 봄.** "이 함수의 인수가 뭐였지?" |
| Language Reference(언어 레퍼런스) | 문법의 정확한 정의 | 문법의 세부 동작이 궁금할 때 |
| HOWTOs | 주제별 안내(정렬, 로깅, 정규식, 유니코드 등) | 실무 패턴을 익힐 때 |
| What's New | 버전별 변경 사항 | 버전을 올리기 전 |
| Glossary(용어집) | 용어 정의 | 낯선 용어(EAFP, 이터러블 등) |

라이브러리 레퍼런스의 함수 설명을 읽는 순서:

1. **시그니처**(함수 이름과 매개변수 목록)를 봅니다. 예: `str.split(sep=None, maxsplit=-1)`. 기본값이 있는 매개변수는 생략할 수 있습니다. `/` 앞은 위치 전용, `*` 뒤는 키워드 전용입니다.
2. **첫 문단**에 무엇을 돌려주는지 적혀 있습니다.
3. **"Added in version 3.x" / "Changed in version 3.x"** 표시로 내 버전에서 쓸 수 있는지 확인합니다.
4. **예제**와 **주의(Note, Warning)** 상자를 읽습니다.
5. 페이지 왼쪽 위에서 **문서 버전**을 내 파이썬 버전으로 바꿉니다. 기본은 최신 버전 문서라 내 버전에 없는 기능이 나올 수 있습니다.

터미널에서 바로 보려면 `help()`를 씁니다.

```python
>>> help(str.split)
Help on method_descriptor:

split(self, /, sep=None, maxsplit=-1) unbound builtins.str method
    Return a list of the substrings in the string, using sep as the separator string.

      sep
        The separator used to split the string.

        When set to None (the default value), will split on any whitespace
        character (including \n \r \t \f and spaces) and will discard
        empty strings from the result.
      maxsplit
        Maximum number of splits.
        -1 (the default value) means no limit.

    Splitting starts at the front of the string and works to the end.

    Note, str.split() is mainly useful for data that has been intentionally
    delimited.  With natural text that includes punctuation, consider using
    the regular expression module.
```

`help()` 화면이 길면 페이지 단위로 보여 줍니다. 스페이스로 넘기고 `q`로 나옵니다. `dir(객체)`는 그 객체가 가진 속성·메서드 이름 목록을 보여 줍니다.

외부 라이브러리는 각자 공식 문서 사이트가 있습니다(위 `Project-URL`의 Documentation). 블로그 글보다 **공식 문서를 먼저** 보는 습관을 들이세요. 블로그는 오래된 버전 기준인 경우가 많습니다. 참고할 만한 공식 문서 주소는 부록 [참고 자료](../appendix/05-references)에 모았습니다.

### 오픈소스 기여 첫걸음

오픈소스(open source, 소스 코드가 공개되어 누구나 보고 고칠 수 있는 소프트웨어)에 기여하는 것은 실력을 키우고 다른 개발자와 협업하는 법을 배우는 좋은 방법입니다. 코드만 기여가 아닙니다.

```mermaid
flowchart LR
  u["1. 써 보기<br/>내가 쓰는 라이브러리"] --> r["2. 버그 제보<br/>재현 방법을 정확히"]
  r --> d["3. 문서 기여<br/>오타 · 예제 · 번역"]
  d --> c["4. 작은 코드 기여<br/>good first issue"]
  c --> m["5. 꾸준한 기여<br/>리뷰 · 유지보수"]
```

내가 실제로 쓰는 라이브러리에서 시작해, 버그를 정확히 제보하고, 문서를 고치고, 작은 이슈로 코드를 기여하는 순서가 자연스럽습니다.

1. **기여 안내 문서부터 읽습니다.** 저장소의 `CONTRIBUTING.md`, 행동 강령(Code of Conduct), 이슈·PR 템플릿을 먼저 봅니다. CPython은 Python 개발자 안내서(devguide.python.org)에 절차가 정리되어 있습니다.
2. **좋은 버그 제보 쓰기:** 환경(OS, Python 버전, 라이브러리 버전) → 최소 재현 코드 → 기대한 결과 → 실제 결과(트레이스백 전체). 이 위키에서 배운 트레이스백 읽기가 그대로 쓰입니다. 회사 코드·데이터·서버 주소 같은 내부 정보는 지우고 올립니다.
3. **문서 기여:** 오타, 이해하기 어려운 설명, 빠진 예제를 고칩니다. 파이썬 공식 문서의 한국어 번역에도 참여할 수 있습니다(번역 참여 방법은 devguide의 번역 안내를 확인하세요).
4. **`good first issue` 라벨:** 많은 프로젝트가 처음 기여하는 사람에게 맞는 이슈에 이런 라벨을 붙입니다.
5. **PR(풀 리퀘스트) 예절:** 하나의 PR에는 하나의 변경만, 테스트 포함, 리뷰 의견에는 감사하며 반영합니다. 큰 변경은 PR을 만들기 전에 이슈로 먼저 의논합니다.

회사에 다니면서 오픈소스에 기여할 때는 회사 정책(업무 시간 사용, 회사 코드 공개 여부, 저작권 귀속)을 먼저 확인하세요.

## 자주 하는 실수

### 실수 1: 블로그 예제를 그대로 따라 하다 막힘

**원인:** 오래된 글은 예전 버전 라이브러리나 Python 2 문법을 씁니다. 함수 이름이 바뀌었거나 사라져서 `AttributeError`·`ImportError`가 납니다.

**해결:** 글의 작성일과 라이브러리 버전을 확인하고, 막히면 공식 문서에서 같은 기능을 찾아봅니다. `pip show 패키지`로 내가 설치한 버전을 확인합니다.

### 실수 2: 크롤링 코드부터 짜기

**원인:** 데이터를 빨리 모으고 싶어 robots.txt와 이용약관을 확인하지 않고 요청을 반복해 보냅니다. IP가 차단되거나, 약관 위반이 될 수 있습니다.

**해결:** 공식 API → 공개 데이터 다운로드 → (허용된 경우에만) 크롤링 순서로 검토합니다. 아래 문제 4처럼 robots.txt를 코드로 확인하고, 요청 사이에 간격을 둡니다.

### 실수 3: 모든 분야를 동시에 시작

**원인:** Django, pandas, 딥러닝, 클라우드를 한꺼번에 공부하면 어느 것도 깊어지지 않고 지칩니다.

**해결:** 분야 하나, 프레임워크 하나를 골라 **작은 프로젝트를 끝까지** 완성합니다. 완성한 프로젝트 하나가 시작만 한 프로젝트 열 개보다 훨씬 많이 가르쳐 줍니다.

### 실수 4: 검색 결과 첫 번째 패키지를 바로 설치

**원인:** 비슷한 이름의 패키지가 여럿 있고, 그중에는 방치되었거나 악성인 것도 있을 수 있습니다.

**해결:** 위 "외부 라이브러리 고르는 법" 표를 확인하고, 가상 환경에 먼저 설치해 시험합니다.

## 직접 해 보기

### 문제 1 ⭐ help()로 문서 읽기

REPL에서 `help(sorted)`를 실행해 `sorted`의 매개변수 이름 세 가지를 찾고, 그중 `key`와 `reverse`가 키워드로만 넘길 수 있는지 시그니처에서 확인하세요.

::: details 정답 보기
```python
>>> help(sorted)
Help on built-in function sorted in module builtins:

sorted(iterable, /, *, key=None, reverse=False)
    Return a new list containing all items from the iterable in ascending order.

    A custom key function can be supplied to customize the sort order, and the
    reverse flag can be set to request the result in descending order.
```

매개변수는 `iterable`, `key`, `reverse`입니다. `iterable` 뒤의 `/`는 "앞은 위치 전용", `*`는 "뒤는 키워드 전용"이라는 뜻이므로 `key`와 `reverse`는 `sorted(xs, key=len)`처럼 이름을 붙여야 합니다.
:::

### 문제 2 ⭐ 버전 표시 찾기

docs.python.org의 Library Reference에서 `itertools.batched`를 찾아 몇 버전에 추가되었는지 확인하세요. 문서 왼쪽 위의 버전을 3.11로 바꾸면 어떻게 되는지도 확인하세요.

::: details 정답 보기
`itertools.batched` 설명 아래에 "Added in version 3.12"가 있습니다. 문서 버전을 3.11로 바꾸면 해당 항목이 없습니다. 이 위키의 [버전별 새 기능](./04-version-features)에서도 3.12 기능으로 소개했습니다. 내 코드가 3.11에서도 돌아야 한다면 `batched`를 쓸 수 없습니다(자가 진단 실기 7처럼 직접 만듭니다).
:::

### 문제 3 ⭐⭐ 설치된 패키지 라이선스 표기 확인

가상 환경에 설치된 패키지 중 두 개를 골라, `importlib.metadata`로 버전·라이선스 표기·문서 주소를 출력하세요.

::: details 정답 보기
위 "외부 라이브러리 고르는 법"의 `package_info.py`가 정답 예입니다. 패키지 이름 목록만 내 환경에 맞게 바꿉니다. 모든 패키지 이름을 보려면 다음을 씁니다.

```python
>>> from importlib.metadata import distributions
>>> sorted(d.metadata["Name"] for d in distributions())[:5]
```

결과는 설치된 패키지에 따라 다르므로 출력은 생략합니다. 라이선스 표기가 비어 있거나 이해하기 어렵다면 그 패키지의 저장소에서 `LICENSE` 파일을 확인하고, 업무용이면 담당 부서에 문의합니다.
:::

### 문제 4 ⭐⭐ robots.txt 확인하기

`urllib.robotparser`로 아래 robots.txt 내용을 읽어, 우리 로봇(`HanbitStudyBot`)이 `/menu/latte`, `/admin/users`, `/search?q=라테`를 읽어도 되는지와 요청 간격을 출력하세요. (실제 사이트에 요청하지 않고 문자열로 연습합니다.)

```text
User-agent: *
Disallow: /admin/
Disallow: /search
Crawl-delay: 5

User-agent: BadBot
Disallow: /
```

::: details 정답 보기
```python
# robots_check.py
from urllib.robotparser import RobotFileParser

robots_txt = """\
User-agent: *
Disallow: /admin/
Disallow: /search
Crawl-delay: 5

User-agent: BadBot
Disallow: /
"""

rp = RobotFileParser()
rp.parse(robots_txt.splitlines())

for path in ["/menu/latte", "/admin/users", "/search?q=라테"]:
    url = "https://example.com" + path
    print(f"{path:16} 허용: {rp.can_fetch('HanbitStudyBot', url)}")
print("BadBot /menu:", rp.can_fetch("BadBot", "https://example.com/menu"))
print("요청 간격(초):", rp.crawl_delay("HanbitStudyBot"))
```

```text
/menu/latte      허용: True
/admin/users     허용: False
/search?q=라테     허용: False
BadBot /menu: False
요청 간격(초): 5
```

실제 사이트라면 `rp.set_url("https://사이트/robots.txt")`와 `rp.read()`로 읽습니다. robots.txt가 허용해도 **이용약관이 금지하면 하지 않습니다.** `Crawl-delay`가 있으면 요청 사이에 그 초만큼 쉽니다(`time.sleep(5)`).
:::

### 문제 5 ⭐⭐⭐ 4주 학습 계획 세우기

이 레슨의 로드맵 중 하나를 골라 4주 계획을 세우세요. 주마다 "익힐 것 / 만들 것 / 완료 기준"을 적고, 마지막 주에는 작은 프로젝트 하나를 완성하는 것으로 합니다.

::: details 정답 보기
정답이 하나로 정해진 문제는 아닙니다. 웹 백엔드를 고른 예입니다.

| 주 | 익힐 것 | 만들 것 | 완료 기준 |
|---|---|---|---|
| 1주 | HTTP 메서드·상태 코드, FastAPI 경로·요청 본문 | 메뉴 조회·등록 API(메모리 저장) | `/docs`에서 모든 API를 호출해 봄 |
| 2주 | SQL 기초, `sqlite3`, 트랜잭션 | 메뉴를 SQLite에 저장 | 서버를 껐다 켜도 데이터 유지 |
| 3주 | 입력 검증, 오류 응답, pytest로 API 테스트 | 잘못된 입력에 400 응답, 테스트 10개 | `pytest` 전부 통과 |
| 4주 | 로그, 환경 변수 설정, README 쓰기 | 한빛 카페 주문 API 완성 | 다른 PC에서 README만 보고 실행 가능 |

계획은 지키지 못해도 괜찮습니다. 주마다 돌아보며 고치는 것이 계획의 목적입니다.
:::

## 확인 퀴즈

1. 웹 크롤링을 하기 전에 확인할 것 세 가지를 말해 보세요.
2. 외부 라이브러리를 설치하기 전에 확인할 항목을 세 가지 이상 말해 보세요.
3. 공식 문서에서 "이 기능을 내 버전에서 쓸 수 있는지"는 어떻게 확인하나요?
4. 좋은 버그 제보에 들어가야 할 네 가지는 무엇인가요?
5. 여러 분야를 동시에 시작하는 것보다 나은 방법은 무엇인가요?

::: details 정답 보기
1. 이용약관, robots.txt, 공식 API가 있는지(그 밖에 요청 간격, 개인정보·저작권).
2. 정확한 이름, 관리 상태(최근 릴리스), 사용자 규모, 지원 Python 버전, 라이선스, 의존성.
3. "Added in version 3.x"·"Changed in version 3.x" 표시를 보고, 문서 왼쪽 위 버전 선택을 내 버전으로 바꿔 확인합니다.
4. 환경(OS·Python·라이브러리 버전), 최소 재현 코드, 기대한 결과, 실제 결과(트레이스백 전체).
5. 분야와 도구를 하나 골라 작은 프로젝트를 끝까지 완성한 뒤 넓혀 갑니다.
:::

## 정리

- 이 위키의 기본기는 웹·데이터·머신러닝·자동화·데브옵스 어디에서나 그대로 쓰입니다. **하나를 골라 깊게** 시작하세요.
- 외부 라이브러리는 이름·관리 상태·버전·**라이선스**를 확인하고, 업무용 라이선스 판단은 담당 부서에 맡깁니다.
- 크롤링은 이용약관·robots.txt·공식 API부터 확인합니다.
- 공식 문서는 Library Reference를 가장 자주 보고, 버전 표시와 문서 버전을 확인합니다. 터미널에서는 `help()`.
- 오픈소스 기여는 버그 제보와 문서 개선부터 시작할 수 있습니다.

## 다음 단계

마스터 과정을 모두 마쳤습니다. 수고하셨습니다. 이제 [부록](../appendix/)에서 문법 치트시트, 내장 함수 표, 용어 사전, 자주 묻는 질문, 참고 자료를 필요할 때마다 찾아보세요.
