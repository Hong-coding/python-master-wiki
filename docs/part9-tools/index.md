---
title: 'Part 9. 개발 도구'
---

# Part 9. 개발 도구

지금까지는 "코드를 쓰고 → 실행해 보고 → 눈으로 결과를 확인"하는 방식으로 일했습니다. 프로그램이 작을 때는 이것으로 충분하지만, 함수가 수십 개로 늘고 여러 사람이 함께 고치기 시작하면 금방 한계가 옵니다. 어제 고친 부분이 오늘 다른 곳을 망가뜨려도 모르고, 사람마다 들여쓰기와 이름 짓는 방식이 달라 코드가 읽기 어려워지고, 버그를 찾느라 `print`를 수십 줄 끼워 넣게 됩니다.

이 파트는 실무 개발자가 매일 쓰는 네 가지 도구를 다룹니다.

- **pytest**: 코드가 맞게 동작하는지 자동으로 확인하는 **테스트**를 쓰고 실행합니다.
- **ruff**: 파이썬 스타일 규칙(PEP 8)을 검사하고 자동으로 고치며, 코드 모양을 한 가지로 맞춥니다.
- **pdb와 VS Code 디버거**: 프로그램을 원하는 줄에서 멈추고 변수를 들여다보며 버그를 추적합니다.
- **pyproject.toml과 패키징**: 내 코드를 `pip install`로 설치할 수 있는 패키지로 만들고, 명령어 하나로 실행되게 합니다.

## 이 파트가 왜 필요한가요?

- **테스트가 있으면 고치기가 두렵지 않습니다.** 코드를 고친 뒤 `pytest` 한 번이면 기존 기능이 그대로인지 몇 초 만에 확인할 수 있습니다. 테스트가 없으면 고칠 때마다 손으로 모든 경우를 다시 실행해 봐야 하고, 그래서 결국 아무도 코드를 손대지 않게 됩니다.
- **스타일 도구는 리뷰 시간을 아껴 줍니다.** "여기 공백 하나 빠졌어요" 같은 지적은 도구가 하고, 사람은 로직에 집중할 수 있습니다. ruff는 쓰지 않는 import, 정의되지 않은 이름 같은 **실제 버그**도 실행하기 전에 잡아 줍니다.
- **디버거는 `print` 디버깅보다 훨씬 빠릅니다.** 프로그램을 멈춘 채 변수 값을 마음대로 확인하고, 한 줄씩 진행하며 "어디서 값이 이상해지는지"를 직접 볼 수 있습니다.
- **패키징은 코드를 남에게 건네는 표준 방법입니다.** "이 폴더를 복사해서 이 경로에 두고…" 대신 `pip install`로 설치하고 명령어 하나로 실행하게 할 수 있습니다.

이 네 가지는 Part 10의 실습 프로젝트([할 일 관리 API 서버](../part10-practice/07-project-todo-api), [로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer))에서 모두 다시 씁니다.

## 학습 흐름

```mermaid
flowchart LR
  code["코드 작성"] --> fmt["03 ruff<br/>스타일 검사 · 자동 정리"]
  fmt --> test["01 · 02 pytest<br/>테스트 실행"]
  test -->|"실패"| dbg["04 디버깅<br/>pdb · VS Code"]
  dbg --> code
  test -->|"통과"| pkg["05 패키징<br/>pyproject.toml · wheel"]
  pkg --> share["설치 · 배포"]
```

실무의 한 바퀴는 이렇습니다. 코드를 쓰면 ruff로 모양과 흔한 실수를 정리하고, pytest로 테스트를 돌립니다. 테스트가 실패하면 디버거로 원인을 찾아 고치고 다시 돌립니다. 모두 통과하면 패키지로 만들어 설치하거나 다른 사람에게 건넵니다.

레슨 순서는 테스트(01 · 02)부터 시작합니다. 테스트를 쓸 줄 알아야 03 이후 레슨에서 "고친 뒤 테스트로 확인"하는 흐름을 계속 쓸 수 있기 때문입니다. 05 패키징에서는 앞에서 만든 테스트와 ruff 설정을 모두 `pyproject.toml` 한 파일에 모읍니다.

## 레슨 목록

<PartLessons dir="part9-tools" />

## 이 파트를 마치면 할 수 있는 것

- 가상 환경에 pytest를 설치하고, `test_`로 시작하는 파일과 함수로 테스트를 쓰고 실행할 수 있습니다.
- 실패한 테스트의 출력(`E` 줄, 차이 표시)을 읽고 무엇이 틀렸는지 찾을 수 있습니다.
- `pytest.raises`로 예외를, `pytest.approx`로 실수 계산을 검사할 수 있습니다.
- `-v` · `-k` · `-x` · `-q` 옵션으로 원하는 테스트만 골라 실행할 수 있습니다.
- fixture · `tmp_path` · `conftest.py` · `parametrize` · `monkeypatch` · `unittest.mock.patch`로 테스트를 짧고 독립적으로 만들 수 있습니다.
- PEP 8의 주요 규칙을 알고, `ruff check` · `ruff check --fix` · `ruff format`과 `pyproject.toml`의 `[tool.ruff]` 설정을 쓸 수 있습니다.
- `breakpoint()`와 pdb 명령(`n` · `s` · `c` · `p` · `l` · `q`)으로 프로그램을 멈추고 살펴볼 수 있고, VS Code에서 중단점을 걸어 디버깅할 수 있습니다.
- `pyproject.toml`의 `[project]` · `[build-system]`을 쓰고, src 레이아웃으로 패키지를 만들어 `pip install -e .`와 `python -m build`로 설치 · 빌드하고, 콘솔 명령어를 만들 수 있습니다.

## 시작하기 전에

- [pip와 가상 환경(venv), requirements.txt](../part5-modules/06-pip-venv)를 끝냈다고 가정합니다. 이 파트의 도구(pytest, ruff, build)는 모두 **프로젝트의 가상 환경에** 설치합니다. 시스템 전체(전역)에 설치하지 않습니다.
- [import와 모듈 만들기](../part5-modules/01-import)와 [실행 진입점(main 검사)과 패키지 구조](../part5-modules/02-main-package)를 알면 05 패키징이 쉽게 읽힙니다.
- [최신 도구: uv로 프로젝트 관리하기](../part5-modules/07-uv)를 읽었다면 `pip install` 대신 `uv add --dev pytest`처럼 써도 됩니다. 이 파트는 `pip` 기준으로 씁니다.
- 실습 폴더는 레슨마다 `C:\py-practice` 아래에 새로 만듭니다(macOS/Linux는 `~/py-practice`).
- 예제는 Python 3.13, pytest 9.2, ruff 0.17에서 실행해 확인했습니다. 도구 버전이 다르면 출력 모양(구분선, 요약 문구)이 조금 다를 수 있지만 읽는 법은 같습니다.

가상 환경 만들기를 한 번 더 적어 둡니다.

::: code-group

```powershell [Windows]
mkdir C:\py-practice\cafe-test
cd C:\py-practice\cafe-test
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install pytest ruff
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/cafe-test
cd ~/py-practice/cafe-test
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest ruff
```

:::

PowerShell에서 `Activate.ps1`이 "스크립트를 실행할 수 없습니다" 오류로 막히면 PowerShell 실행 정책 때문입니다. [pip와 가상 환경](../part5-modules/06-pip-venv) 레슨을 다시 보거나, 가상 환경을 켜지 않고 `.venv\Scripts\python.exe -m pytest`처럼 가상 환경의 python을 직접 불러도 됩니다.

## 막힐 때 팁

- **`pytest`라는 명령을 찾을 수 없다고 나와요.** 가상 환경이 켜져 있는지(프롬프트 앞에 `(.venv)`가 보이는지) 확인합니다. 켜기 어렵다면 `python -m pytest`로 실행해도 됩니다.
- **테스트가 하나도 안 잡혀요(`no tests ran`).** 파일 이름이 `test_`로 시작하는지, 함수 이름이 `test_`로 시작하는지 확인합니다(01 레슨).
- **`ModuleNotFoundError: No module named '...'`가 나요.** 테스트 파일이 `tests/` 폴더 안에 있으면 자주 생깁니다. `python -m pytest`로 실행하거나 `pyproject.toml`에 `pythonpath` 설정을 넣습니다(01 레슨).
- **ruff가 너무 많은 것을 지적해요.** 처음에는 기본 규칙만 쓰고, `ruff check --fix`로 자동으로 고칠 수 있는 것부터 고칩니다(03 레슨).
- **디버거에서 빠져나오지 못해요.** pdb에서는 `q` 입력 후 Enter, VS Code에서는 디버그 도구 모음의 빨간 사각형(중지) 버튼 또는 `Shift+F5`입니다.
- **`pip install -e .`가 실패해요.** `pyproject.toml`이 있는 폴더에서 실행했는지, `[build-system]` 표가 있는지 확인합니다(05 레슨).

## 다음 단계

[pytest로 테스트 쓰기](./01-pytest)부터 시작합니다.
