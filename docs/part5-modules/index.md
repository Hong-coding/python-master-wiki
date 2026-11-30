---
title: 'Part 5. 모듈과 패키지'
---

# Part 5. 모듈과 패키지

지금까지는 프로그램 하나를 파일 하나에 썼고, 파이썬에 기본으로 들어 있는 기능만 썼습니다. 이 파트에서는 **코드를 여러 파일(모듈)과 폴더(패키지)로 나누고**, 파이썬이 기본으로 갖춘 **표준 라이브러리**를 골라 쓰며, 다른 사람이 만든 **외부 패키지**를 프로젝트별 가상 환경에 설치해 관리하는 법을 배웁니다.

앞의 두 레슨은 "내 코드를 나누는 법"(import, main 검사, 패키지), 가운데 세 레슨은 "이미 있는 도구를 쓰는 법"(표준 라이브러리 투어, 정규식, logging), 뒤의 두 레슨은 "외부 패키지와 환경을 관리하는 법"(pip · venv, uv)입니다.

## 이 파트가 왜 필요한가요?

실무 프로그램은 수십 개의 파일과 수십 개의 외부 패키지로 이루어집니다. 이 구조를 다루지 못하면 코드가 커질수록 한 파일에 모든 것이 뒤엉키고, "내 PC에서는 되는데 동료 PC에서는 안 돼요"라는 문제를 끝없이 겪게 됩니다.

특히 세 가지를 이 파트에서 확실히 잡고 갑니다.

- **import가 실제로 어떻게 동작하는지.** 파이썬이 모듈을 찾는 순서(`sys.path`)를 알면, 연습 파일 이름을 `random.py`로 지었을 때 표준 모듈이 가려지는 함정이나, 패키지 안 파일을 직접 실행했을 때의 `ImportError`를 스스로 해결할 수 있습니다.
- **`print` 대신 `logging`, 하드코딩 대신 환경 변수.** 운영 중인 프로그램의 기록은 로그 파일로 남기고, API 키 같은 비밀 값은 코드가 아니라 `os.environ`으로 넘기는 습관을 들입니다.
- **환경 재현.** 패키지는 항상 프로젝트별 가상 환경에 설치하고, `requirements.txt`나 `pyproject.toml` · `uv.lock`으로 목록을 남겨 어느 PC에서나 같은 환경을 만듭니다. Windows PowerShell의 실행 정책 오류처럼 처음에 꼭 부딪히는 문제도 함께 해결합니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 import와 모듈<br/>sys.path · 이름 겹침 함정"] --> l2["02 main 검사와 패키지<br/>__init__.py · 상대 import · python -m"]
  l2 --> l3["03 표준 라이브러리 투어<br/>datetime · random · os · sys"]
  l3 --> l4["04 정규식 기초<br/>re 모듈"]
  l3 --> l5["05 logging<br/>수준 · 핸들러 · 파일"]
  l4 --> l6["06 pip와 venv<br/>requirements.txt"]
  l5 --> l6
  l6 --> l7["07 uv<br/>pyproject.toml · uv.lock"]
  l7 --> p6["Part 6 객체지향"]
```

01 · 02에서 내 코드를 모듈과 패키지로 나누는 법을 먼저 익힙니다. 03에서 표준 라이브러리를 둘러본 뒤, 04(정규식)와 05(logging)는 서로 독립적이라 어느 것을 먼저 해도 됩니다. 06에서 가상 환경과 pip의 기본 원리를 익히고, 07에서 같은 일을 한 도구로 처리하는 uv를 배웁니다. 07은 06의 개념(가상 환경, 의존성)을 바탕으로 하므로 반드시 06 다음에 합니다.

이 파트를 마친 뒤의 프로젝트 모습은 이렇습니다.

```mermaid
flowchart LR
  subgraph proj["프로젝트 폴더"]
    main["main.py<br/>main() · logging 설정"]
    pkg["hanbit_cafe/ 패키지<br/>__init__.py · 모듈들"]
    cfg["pyproject.toml / requirements.txt"]
    lock["uv.lock"]
    venv[".venv<br/>외부 패키지 (git 제외)"]
  end
  main -->|"import"| pkg
  pkg -->|"import"| std["표준 라이브러리<br/>json · datetime · re · logging"]
  pkg -->|"import"| venv
  cfg -->|"uv sync / pip install -r"| venv
```

진입점 `main.py`가 내 패키지를 import하고, 패키지는 표준 라이브러리와 가상 환경(`.venv`)에 설치된 외부 패키지를 씁니다. 필요한 외부 패키지는 `pyproject.toml`(또는 `requirements.txt`)과 `uv.lock`에 기록되어, 어느 PC에서나 같은 `.venv`를 다시 만들 수 있습니다.

## 레슨 목록

<PartLessons dir="part5-modules" />

## 이 파트를 마치면 할 수 있는 것

- 내 함수를 모듈로 나누고 `import` · `from ... import` · `as`로 가져다 쓸 수 있습니다.
- `sys.path`와 모듈 검색 순서를 설명하고, 표준 모듈과 이름이 겹치는 파일 · 순환 import 문제를 해결할 수 있습니다.
- `if __name__ == "__main__":`과 `main()` 함수로 실행 진입점을 만들 수 있습니다.
- `__init__.py`가 든 패키지를 만들고, 절대 · 상대 import를 쓰며, `python -m 패키지.모듈`로 실행할 수 있습니다.
- `datetime` · `timedelta` · `zoneinfo`로 날짜를 계산 · 표시하고, `random` · `secrets`를 용도에 맞게 고를 수 있습니다.
- `os.environ`으로 비밀 값을 읽고, `sys.argv` · `sys.exit` · `argparse`로 명령줄 프로그램을 만들 수 있습니다.
- `re` 모듈로 패턴을 찾고 · 바꾸고 · 나누며, 개인정보를 마스킹할 수 있습니다.
- `logging`으로 수준별 로그를 화면과 파일(UTF-8)에 남기고, 예외를 트레이스백과 함께 기록할 수 있습니다.
- 가상 환경을 만들고 활성화하며(PowerShell 실행 정책 오류 포함), pip와 `requirements.txt`로 환경을 재현할 수 있습니다.
- uv로 프로젝트를 만들고 `uv add` · `uv run` · `uv sync`로 관리하며, 파이썬 버전을 골라 쓸 수 있습니다.

## 시작하기 전에

- [Part 4. 예외와 파일](../part4-files-errors/)을 마쳤다고 가정합니다. 예외 처리, `pathlib`, JSON을 자주 씁니다.
- 실습 폴더는 `C:\py-practice`(macOS · 리눅스는 홈 폴더 아래 `py-practice`)를 기준으로 적었습니다. 01 · 02 레슨은 여러 파일을 **같은 폴더**에 만들어 실행하므로, 레슨마다 하위 폴더를 하나씩 만들어 쓰면 파일이 섞이지 않습니다.
- 06 · 07 레슨은 인터넷에 연결되어 있어야 합니다(PyPI에서 패키지를 내려받음). 회사 네트워크에서는 프록시 설정이 필요할 수 있습니다.
- 모든 예제는 Windows 11 + Python 3.13에서 실행했고, uv는 0.13.10으로 확인했습니다. 현재 시각 · 난수 · 패키지 버전이 들어간 출력은 실행할 때마다 다릅니다.

## 막힐 때 팁

- **`ModuleNotFoundError: No module named ...`가 나요.** 내 모듈이라면 실행하는 스크립트와 같은 폴더에 있는지, 외부 패키지라면 **지금 실행하는 파이썬**에 설치됐는지 확인합니다. `python -c "import sys; print(sys.executable)"`와 `python -m pip --version`을 비교합니다([pip와 venv](./06-pip-venv)).
- **`AttributeError: module 'random' has no attribute ...`가 나요.** 같은 폴더에 `random.py` 같은 이름의 내 파일이 있습니다. Python 3.13은 괄호 안에 "consider renaming"이라고 알려 줍니다([import 레슨](./01-import)).
- **`ImportError: attempted relative import with no known parent package`가 나요.** 패키지 안 파일을 경로로 직접 실행했습니다. 프로젝트 폴더에서 `python -m 패키지.모듈`로 실행합니다([main 검사와 패키지](./02-main-package)).
- **PowerShell에서 `Activate.ps1`이 실행되지 않아요.** 실행 정책 때문입니다. `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`(이 창에서만)를 먼저 실행하거나 CMD의 `activate.bat`을 씁니다.
- **`logging.info()`가 안 보여요.** 기본 수준이 WARNING입니다. `logging.basicConfig(level=logging.INFO)`를 프로그램 맨 앞에서 한 번 부릅니다([logging](./05-logging)).

## 다음 단계

[import와 모듈 만들기](./01-import)부터 시작합니다.
