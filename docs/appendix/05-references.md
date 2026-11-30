---
title: 참고 자료
---

# 참고 자료

이 위키를 쓰면서 확인한 **공식 문서**와 도구의 **공식 사이트** 주소입니다. 모든 주소는 2026-12-01에 실제로 열리는 것을 확인했습니다. 사이트 구조가 바뀌면 주소가 달라질 수 있으니, 열리지 않으면 각 사이트의 첫 페이지에서 찾아 들어가세요.

블로그·동영상 강의도 좋은 자료가 많지만, 작성 시점의 버전을 기준으로 하므로 **공식 문서를 먼저 확인하는 습관**을 권합니다. 공식 문서 읽는 법은 [다음 단계](../part11-master/06-next-steps)에 정리했습니다.

## Python 공식 문서

| 자료 | 주소 | 이럴 때 |
|---|---|---|
| Python 문서 첫 페이지 | https://docs.python.org/3/ | 모든 공식 문서의 출발점. 왼쪽 위에서 버전·언어 선택 |
| Python 문서 한국어판 | https://docs.python.org/ko/3/ | 한국어로 번역된 공식 문서(일부는 영어 원문 그대로 남아 있음) |
| 파이썬 자습서(한국어) | https://docs.python.org/ko/3/tutorial/index.html | 언어 전체를 차례로 훑을 때. **한국어판이 있습니다**(2026-12-01 확인, 3.15 문서 기준) |
| 자습서(영어 원문) | https://docs.python.org/3/tutorial/index.html | 번역이 어색하거나 최신 내용을 확인할 때 |
| 라이브러리 레퍼런스 | https://docs.python.org/3/library/index.html | 표준 모듈·자료형의 모든 기능 |
| 내장 함수 | https://docs.python.org/3/library/functions.html | `print`, `len` 등의 정확한 인수 — 이 위키의 [내장 함수 표](./02-builtins)와 함께 |
| 내장 예외 | https://docs.python.org/3/library/exceptions.html | 예외 계층 전체 — [오류 메시지 사전](../part11-master/03-error-dictionary)과 함께 |
| 언어 레퍼런스 | https://docs.python.org/3/reference/index.html | 문법의 정확한 정의 |
| HOWTO 모음 | https://docs.python.org/3/howto/index.html | 정렬·로깅·정규식·유니코드 등 주제별 안내 |
| What's New | https://docs.python.org/3/whatsnew/index.html | 버전별 변경 사항 — [버전별 새 기능](../part11-master/04-version-features)의 출처 |
| 용어집 | https://docs.python.org/3/glossary.html | 공식 용어 정의 — 이 위키의 [용어 사전](./03-glossary)과 함께 |
| Windows에서 Python 사용하기 | https://docs.python.org/3/using/windows.html | 설치 관리자, `py` 런처, Python install manager |
| 프로파일러 | https://docs.python.org/3/library/profile.html | `cProfile`·`pstats` — [성능](../part11-master/02-performance) |
| asyncio | https://docs.python.org/3/library/asyncio.html | 비동기 프로그래밍 |
| 타입 힌트 문서 | https://typing.python.org/ | 타입 시스템 안내와 명세 |

## 버전 · 설치 · 제안 문서

| 자료 | 주소 | 이럴 때 |
|---|---|---|
| Python 다운로드 | https://www.python.org/downloads/ | 공식 설치 파일 |
| 버전 상태와 지원 일정 | https://devguide.python.org/versions/ | 각 버전의 지원 종료(EOL) 날짜 |
| Python 개발자 안내서 | https://devguide.python.org/ | CPython 기여 절차, 문서 번역 참여 |
| PEP 목록 | https://peps.python.org/ | 기능 제안 문서 전체 |
| PEP 8 스타일 가이드 | https://peps.python.org/pep-0008/ | 이름 짓기·들여쓰기·줄 길이 등 코드 스타일 — [PEP 8과 ruff](../part9-tools/03-ruff) |
| PEP 20 The Zen of Python | https://peps.python.org/pep-0020/ | `import this`의 원문 — [파이썬다운 코드](../part11-master/01-pythonic) |

## 패키지 · 도구

| 자료 | 주소 | 이럴 때 |
|---|---|---|
| PyPI | https://pypi.org/ | 패키지 검색. 정확한 이름·최신 버전·지원 Python 버전·라이선스 표기 확인 |
| Python 패키징 사용자 안내서 | https://packaging.python.org/ | `pyproject.toml`, 배포 — [패키징](../part9-tools/05-packaging) |
| uv 문서 | https://docs.astral.sh/uv/ | uv 설치와 사용법 — [uv](../part5-modules/07-uv) |
| ruff 문서 | https://docs.astral.sh/ruff/ | 규칙 목록과 설정 — [ruff](../part9-tools/03-ruff) |
| pytest 문서 | https://docs.pytest.org/ | fixture, parametrize, 플러그인 — [pytest](../part9-tools/01-pytest) |
| mypy 문서 | https://mypy.readthedocs.io/ | 타입 검사 — [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| VS Code Python 자습서 | https://code.visualstudio.com/docs/python/python-tutorial | VS Code에서 파이썬 설정 — [VS Code](../part0-start/03-vscode) |

## 실전 라이브러리

| 자료 | 주소 | 이럴 때 |
|---|---|---|
| FastAPI 문서 | https://fastapi.tiangolo.com/ | 웹 API 만들기 — [FastAPI](../part10-practice/05-fastapi) |
| FastAPI 문서 한국어 | https://fastapi.tiangolo.com/ko/ | 한국어 번역 페이지(번역되지 않은 부분은 영어) |
| pandas 문서 | https://pandas.pydata.org/docs/ | 데이터 분석 — [pandas](../part10-practice/04-pandas) |
| requests 문서 | https://requests.readthedocs.io/ | HTTP 요청 — [웹 요청](../part10-practice/03-http-api) |
| HTTPX 문서 | https://www.python-httpx.org/ | 비동기 지원 HTTP 클라이언트 |
| openpyxl 문서 | https://openpyxl.readthedocs.io/ | 엑셀 파일 — [엑셀과 CSV 보고서](../part10-practice/02-excel-csv-report) |

## 보안

| 자료 | 주소 | 이럴 때 |
|---|---|---|
| OWASP Top 10 | https://owasp.org/www-project-top-ten/ | 웹 애플리케이션의 대표 보안 위험(인젝션, 인증 실패 등) |

## 자료를 볼 때 주의할 점

- **버전을 확인하세요.** docs.python.org는 기본으로 최신 버전 문서를 보여 줍니다. 내 버전과 다르면 왼쪽 위에서 바꿉니다. 외부 라이브러리 문서도 버전 선택 메뉴가 있는 경우가 많습니다.
- **번역 문서는 원문보다 늦을 수 있습니다.** 한국어판에서 이해가 안 되거나 내용이 다르면 영어 원문을 확인하세요.
- **외부 라이브러리는 설치 전에 신뢰성과 라이선스를 확인하세요.** PyPI 페이지와 저장소의 `LICENSE` 파일을 보고, 회사 업무에 쓸 때는 사내 담당 부서에 라이선스 확인을 받으세요. 확인 방법은 [다음 단계](../part11-master/06-next-steps)의 "외부 라이브러리 고르는 법"에 있습니다.
- 이 목록에 없는 사이트에서 코드나 패키지를 내려받을 때는 출처를 한 번 더 확인하세요.
