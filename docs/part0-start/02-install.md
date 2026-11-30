---
title: '설치: python.org · winget · py 런처 · PATH'
---

# 설치: python.org · winget · py 런처 · PATH

<LessonMeta level="입문" :minutes="45" prev="프로그램 · 프로그래밍 언어 · 인터프리터가 무엇인지, Python으로 어떤 일을 할 수 있는지 알아봤습니다." />

## 이번에 배울 것

- 터미널(PowerShell)을 여는 법과 명령을 치는 기본
- Windows에서 Python을 설치하는 세 가지 방법: **python.org 설치 관리자**, **Python 설치 관리자(Python install manager)**, **winget**
- 설치 화면의 **"Add python.exe to PATH"** 체크가 왜 중요한지
- **PATH**가 무엇이고, `where python` · `Get-Command python`으로 어떻게 확인하는지
- **Microsoft Store 실행 별칭** 함정: `python`을 쳤더니 Store가 열리는 이유
- **py 런처**: `py`, `py -0`, `py -3.13`으로 여러 버전을 골라 실행하기
- macOS(Homebrew)와 Linux(패키지 관리자)에서 설치하는 법
- 설치가 끝났는지 확인하는 체크리스트

## 먼저 알아 둘 것

- [Python이란](./01-what-is-python)에서 인터프리터가 무엇인지 봤다면 충분합니다. 이 레슨에서 설치하는 것이 바로 그 **Python 인터프리터**(`python.exe`)입니다.
- 인터넷에 연결되어 있어야 합니다. 설치 파일은 100MB 안팎입니다.
- 이 레슨의 화면 출력은 Windows 11 + Python 3.13.3 환경에서 실제로 실행한 결과입니다. 설치 경로는 사용자마다 달라서 `%LOCALAPPDATA%`(내 사용자 폴더 아래의 `AppData\Local`을 가리키는 환경 변수)로 바꿔 적었습니다.

## 비유로 이해하기

Python 설치는 **새 직원을 회사에 등록하는 일**과 비슷합니다.

- **설치**: 직원(Python 인터프리터)을 채용해 사무실 어딘가(설치 폴더)에 자리를 마련해 줍니다.
- **PATH 등록**: 안내 데스크의 **직원 명부**에 "Python 씨는 3층 302호에 있음"이라고 적어 둡니다. 명부에 없으면 누가 "Python 씨 불러 주세요"라고 해도 안내 데스크(터미널)는 "그런 사람 없습니다"라고 답합니다.
- **py 런처**: 여러 버전의 Python 씨(3.12, 3.13, 3.15)가 근무할 때 "3.13 씨로 불러 주세요"라고 골라 주는 **비서**입니다.
- **Microsoft Store 실행 별칭**: 명부 맨 앞에 "Python을 찾으면 Store 창구로 안내"라는 **임시 메모**가 붙어 있는 것입니다. 진짜 Python 씨가 명부에 제대로 등록되지 않으면 이 메모가 먼저 읽혀서 엉뚱한 곳(Store)으로 안내됩니다.

## 개념 설명

### 터미널 열기

이 레슨부터 **터미널**을 씁니다. 터미널은 글자로 명령을 쳐서 컴퓨터를 다루는 창입니다.

- **Windows**: 시작 버튼을 누르고 "터미널"을 검색해 엽니다(Windows 11에는 기본으로 들어 있습니다). Windows 10이라면 "PowerShell"을 검색합니다. 창 안에 `PS`로 시작해서 현재 폴더 경로와 `>`로 끝나는 글자가 보이면 준비된 것입니다. 이 글자를 **프롬프트(prompt, 입력을 기다린다는 표시)** 라고 합니다.
- **macOS**: Spotlight(⌘ + Space)에서 "터미널"을 검색합니다. 프롬프트는 `사용자이름@컴퓨터이름 ~ %` 같은 모양입니다.
- **Linux**: 배포판마다 다르지만 대개 Ctrl + Alt + T로 열립니다.

명령을 치고 **Enter**를 누르면 실행됩니다. 이 위키에서 터미널 명령은 아래처럼 보여 줍니다. 앞의 `PS C:\...>` 같은 프롬프트는 빼고 적으므로, 블록 안의 글자만 치면 됩니다.

```powershell
python --version
```

::: tip 복사 · 붙여 넣기
Windows 터미널에서는 Ctrl + V로 붙여 넣을 수 있습니다. 출력을 복사하려면 마우스로 드래그해 선택한 뒤 Ctrl + C를 누릅니다(선택하지 않은 상태의 Ctrl + C는 "실행 중인 명령 멈추기"라는 뜻입니다).
:::

### 이미 설치되어 있는지 먼저 확인하기

설치하기 전에 PC에 Python이 이미 있는지 확인합니다. 터미널에 다음 두 명령을 쳐 봅니다.

```powershell
python --version
py --version
```

Python이 제대로 설치된 PC에서는 이렇게 나옵니다.

```text
Python 3.13.3
Python 3.13.3
```

결과는 셋 중 하나입니다.

| 결과 | 뜻 | 할 일 |
|---|---|---|
| `Python 3.13.3`처럼 3.13 이상이 나옴 | 이미 설치됨 | 이 레슨의 "설치 확인 체크리스트"로 건너뜁니다. |
| `Python 3.9.x`처럼 오래된 버전 | 예전에 설치한 것이 있음 | 새 버전을 추가로 설치합니다(둘 다 있어도 됩니다). |
| `Python` 한 단어만 나오거나, Store가 열리거나, "인식되지 않습니다" 오류 | 설치되지 않았거나 PATH 문제 | 아래 설치 방법 중 하나로 설치합니다. |

### Windows 설치 방법 한눈에 보기

Windows에서 Python을 설치하는 방법은 여러 가지입니다. **하나만 고르면 됩니다.**

| 방법 | 어떻게 | 이런 사람에게 |
|---|---|---|
| A. python.org 설치 관리자(.exe) | python.org에서 설치 파일을 받아 실행 | 화면을 보며 설치하고 싶은 입문자, 3.13 · 3.14 · 3.15를 쓰는 경우 |
| B. Python 설치 관리자(Python install manager) | python.org 또는 Microsoft Store에서 받은 뒤 `py install 3.15`처럼 명령으로 버전 설치 | 여러 버전을 오가며 관리하고 싶은 사람, 앞으로의 공식 방식 |
| C. winget | 터미널에서 `winget install Python.Python.3.13` 한 줄 | 명령 한 줄로 끝내고 싶은 사람, 여러 PC에 같은 설치를 반복할 때 |

::: info 공식 설치 방식이 바뀌는 중입니다
Python 공식 문서(docs.python.org의 "Using Python on Windows")에 따르면 전통적인 python.org 설치 관리자(.exe)는 **3.14부터 사용 중단 예정(deprecated)** 으로 표시되었고, **3.16부터는 만들지 않을 예정**입니다. 대신 **Python 설치 관리자(Python install manager)** 가 공식 방식이 됩니다. 3.13 · 3.14 · 3.15는 지금도 .exe 설치 관리자를 쓸 수 있으므로 이 위키는 화면이 가장 익숙한 A 방법을 기본으로 설명하고, B와 C도 함께 안내합니다. 설치 화면은 버전에 따라 조금 다를 수 있으니 python.org의 안내를 함께 확인합니다.
:::

### 방법 A: python.org 설치 관리자

1. 웹 브라우저로 [python.org/downloads](https://www.python.org/downloads/)에 접속합니다.
2. 노란 **Download Python 3.x.x** 버튼을 누르거나, 아래 목록에서 원하는 버전(예: 3.13.x)의 **Windows installer (64-bit)** 를 받습니다. 대부분의 PC는 64비트입니다. ARM 노트북(Snapdragon 등)이라면 ARM64 설치 파일을 받습니다.
3. 받은 `python-3.13.x-amd64.exe`를 실행합니다.
4. 첫 화면 **맨 아래의 두 체크 상자를 확인합니다.** 이 단계가 가장 중요합니다.
   - **Use admin privileges when installing py.exe**: 관리자 권한이 없으면 체크를 해제해도 됩니다.
   - **Add python.exe to PATH**: **반드시 체크합니다.** 기본값은 체크 해제 상태입니다.
5. **Install Now**를 누릅니다. 설치 위치는 기본값인 `%LOCALAPPDATA%\Programs\Python\Python313`(내 사용자 폴더 아래)입니다.
6. 마지막 화면에 **Disable path length limit** 버튼이 보이면 눌러 줍니다(관리자 권한 필요). Windows의 긴 경로 제한(260자)을 풀어서 나중에 패키지 설치가 실패하는 것을 막습니다. 누르지 않아도 이 위키의 실습에는 지장이 없습니다.
7. **Close**를 누르고, **열려 있던 터미널을 모두 닫은 뒤 새로 엽니다.** 이미 열려 있던 터미널은 바뀐 PATH를 모릅니다.

```mermaid
flowchart TD
  a["python.org/downloads 접속"] --> b["Windows installer (64-bit) 받기"]
  b --> c["설치 파일 실행"]
  c --> d{"Add python.exe to PATH<br/>체크했나요?"}
  d -->|"예"| e["Install Now"]
  d -->|"아니요"| f["체크하고 Install Now"]
  f --> e
  e --> g["터미널을 새로 열기"]
  g --> h["python --version 확인"]
```

설치 파일을 실행하면 맨 먼저 "Add python.exe to PATH" 체크 상자를 확인하고, 체크한 상태로 Install Now를 누른 뒤, 터미널을 새로 열어 `python --version`으로 확인합니다.

::: warning "Add python.exe to PATH"를 깜빡했다면
당황하지 않아도 됩니다. 세 가지 방법이 있습니다.

1. **`py`를 씁니다.** py 런처는 PATH와 상관없이 설치되므로 `python` 대신 `py`로 모든 실습을 할 수 있습니다.
2. **설치 파일을 다시 실행해 Modify를 고릅니다.** "Advanced Options" 화면에서 **Add Python to environment variables**를 체크하고 Install을 누릅니다.
3. **PATH를 직접 추가합니다.** 아래 "PATH 직접 고치기" 절을 봅니다.
:::

### 방법 B: Python 설치 관리자(Python install manager)

Python 설치 관리자는 여러 Python 버전을 명령으로 설치 · 삭제 · 전환하는 공식 도구입니다. Microsoft Store에서 "Python install manager"를 찾아 설치하거나, python.org 다운로드 페이지의 Windows 항목에서 받습니다. winget으로도 받을 수 있습니다(winget 패키지 ID: `Python.PythonInstallManager`).

설치하고 나면 `py` 명령으로 Python 버전을 관리합니다. 공식 문서에 나온 주요 명령은 다음과 같습니다.

```powershell
py install 3.13        # 3.13 설치
py list                # 설치된 Python 목록
py list --online 3.15  # 설치할 수 있는 3.15 찾아보기
py -V:3.13             # 3.13으로 실행
py uninstall 3.13      # 3.13 삭제
```

처음 Python을 설치할 때 설치 관리자가 "PATH에 추가할지" 물어봅니다. 추가하는 쪽을 고르면 `python`이라는 명령이 바로 동작합니다.

::: info 이 위키에서 확인하지 못한 부분
이 위키는 python.org 설치 관리자로 설치한 Python 3.13 환경에서 예제를 실행했습니다. Python 설치 관리자의 실제 화면과 출력은 이 PC에서 실행해 보지 않았으므로 명령만 소개합니다. 자세한 사용법은 공식 문서 [Using Python on Windows](https://docs.python.org/3/using/windows.html)를 봅니다.
:::

### 방법 C: winget으로 설치

**winget**(윈겟)은 Windows 10(1809 이상) · 11에 들어 있는 패키지 관리자(package manager, 프로그램 설치를 명령으로 하는 도구)입니다. 먼저 설치할 수 있는 Python 패키지 이름을 검색합니다.

```powershell
winget search --id Python.Python --source winget
```

이 위키 작성 시점(2026-11-30)에 실행한 결과의 일부입니다. 버전 숫자는 시간이 지나면 바뀝니다.

```text
이름                           장치 ID                             버전
-----------------------------------------------------------------------------
Python Install Manager         Python.PythonInstallManager         26.4.240.0
Python 3.12                    Python.Python.3.12                  3.12.10
Python 3.13                    Python.Python.3.13                  3.13.17
Python 3.14                    Python.Python.3.14                  3.14.10
Python 3.15                    Python.Python.3.15                  3.15.2
```

(실제 출력에는 Python 2, 3.0~3.11, Embeddable Package도 함께 나오는데 여기서는 줄였습니다. 영어 Windows에서는 머리글이 `Name  Id  Version`으로 나옵니다.)

**장치 ID** 열의 값이 설치할 때 쓰는 이름입니다. 3.13을 설치하려면 이렇게 칩니다.

```powershell
winget install Python.Python.3.13
```

최신 안정판인 3.15를 원하면 `winget install Python.Python.3.15`라고 칩니다. 처음 winget을 쓰면 원본 약관 동의를 묻는데, 내용을 읽고 `Y`를 입력합니다. 설치가 끝나면 **터미널을 새로 열고** `python --version`으로 확인합니다.

::: tip winget 설치는 PATH가 자동으로 잡히나요?
winget은 python.org 설치 관리자를 대신 실행해 주는 방식이라서, 설치 옵션은 패키지 설정을 따릅니다. 설치 후 새 터미널에서 `python --version`이 안 되면 아래 "PATH 확인" 절로 원인을 찾고, 그동안은 `py`를 쓰면 됩니다. 이 위키는 winget 설치를 직접 실행해 보지 않았고(이미 3.13이 설치된 PC였기 때문입니다), `winget search` 결과만 실제로 확인했습니다.
:::

### PATH란 무엇인가요

터미널에 `python`이라고 치면, 터미널은 `python.exe`라는 프로그램을 찾아서 실행해야 합니다. 그런데 PC에는 파일이 수십만 개가 있으니 전부 뒤질 수는 없습니다. 그래서 **"프로그램을 찾아볼 폴더 목록"** 을 환경 변수(environment variable, 운영체제가 프로그램들에게 알려 주는 설정 값)로 정해 두는데, 이것이 **PATH**입니다.

```mermaid
flowchart LR
  cmd["터미널에 python 입력"] --> p1{"PATH 1번 폴더에<br/>python.exe 있나?"}
  p1 -->|"없음"| p2{"PATH 2번 폴더에<br/>python.exe 있나?"}
  p1 -->|"있음"| run1["그 python.exe 실행"]
  p2 -->|"있음"| run2["그 python.exe 실행"]
  p2 -->|"없음"| p3["... 마지막 폴더까지 찾음"]
  p3 -->|"끝까지 없음"| err["명령을 찾을 수 없다는 오류"]
```

터미널은 PATH에 적힌 폴더를 **앞에서부터 차례로** 뒤져서 `python.exe`를 **처음 찾은 곳**의 것을 실행합니다. 끝까지 못 찾으면 오류를 냅니다. 그래서 두 가지가 중요합니다.

1. Python 설치 폴더가 PATH에 **있어야** 합니다("Add python.exe to PATH"가 하는 일).
2. 같은 이름의 프로그램이 여러 곳에 있으면 **PATH 순서상 앞에 있는 것**이 실행됩니다.

PATH에 Python 관련 폴더가 들어 있는지 확인해 봅시다.

::: code-group

```powershell [Windows PowerShell]
$env:Path -split ';' | Select-String Python
```

```bash [macOS / Linux]
echo "$PATH" | tr ':' '\n' | grep -i python
```

:::

python.org 설치 관리자로 설치하고 PATH에 추가한 이 PC의 결과입니다(사용자 폴더 부분은 `%LOCALAPPDATA%`로 바꿨습니다).

```text
%LOCALAPPDATA%\Programs\Python\Python313\Scripts\
%LOCALAPPDATA%\Programs\Python\Python313\
%LOCALAPPDATA%\Programs\Python\Python313
```

`Python313` 폴더에는 `python.exe`가, `Scripts` 폴더에는 나중에 쓸 `pip.exe` 같은 도구가 들어 있습니다.

### `where python`과 `Get-Command python`으로 확인하기

"지금 `python`이라고 치면 **어느** `python.exe`가 실행되는가"를 확인하는 명령입니다. 설치 문제를 풀 때 가장 먼저 칩니다.

::: code-group

```powershell [Windows PowerShell]
where.exe python
Get-Command python -All
```

```bash [macOS / Linux]
which -a python3
```

:::

이 PC의 `where.exe python` 결과입니다.

```text
%LOCALAPPDATA%\Programs\Python\Python313\python.exe
%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe
```

`Get-Command python -All` 결과입니다(긴 열은 줄였습니다).

```text
CommandType Source
----------- ------
Application %LOCALAPPDATA%\Programs\Python\Python313\python.exe
Application %LOCALAPPDATA%\Microsoft\WindowsApps\python.exe
```

- **첫 줄이 실제로 실행되는 것**입니다. 여기서는 python.org로 설치한 `Python313\python.exe`가 먼저라서 정상입니다.
- 둘째 줄의 `WindowsApps\python.exe`는 아래에서 설명할 **Microsoft Store 실행 별칭**입니다.

::: warning PowerShell에서 `where`만 치면 안 됩니다
PowerShell에서 `where`는 `Where-Object`라는 다른 명령의 별명이라서 `where python`이라고 치면 아무것도 나오지 않습니다. PowerShell에서는 **`where.exe python`** 처럼 `.exe`를 붙이거나 `Get-Command`를 씁니다. 명령 프롬프트(cmd)에서는 `where python`이 그대로 동작합니다.
:::

Python 안에서 지금 실행 중인 인터프리터의 위치를 직접 물어볼 수도 있습니다.

```powershell
python -c "import sys; print(sys.executable)"
```

```text
%LOCALAPPDATA%\Programs\Python\Python313\python.exe
```

`-c`는 "뒤에 오는 글자를 Python 코드로 실행하라"는 옵션입니다. `sys.executable`은 지금 돌고 있는 `python.exe`의 경로입니다. 나중에 가상 환경을 쓸 때 "엉뚱한 Python으로 실행하고 있지 않은가"를 확인하는 데에도 씁니다.

### Microsoft Store 실행 별칭 함정

Windows 10 · 11에는 Python을 설치하지 않아도 `%LOCALAPPDATA%\Microsoft\WindowsApps` 폴더에 `python.exe`와 `python3.exe`라는 **가짜 실행 파일(앱 실행 별칭, App execution alias)** 이 들어 있습니다. 이것은 진짜 Python이 아니라 "Microsoft Store의 Python 페이지를 열어 주는 바로 가기"입니다.

Python이 PATH에 없는 상태에서 `python`을 치면 이 별칭이 실행되어 다음 일이 생깁니다.

- 인수 없이 `python`만 치면 **Microsoft Store가 열립니다.**
- `python --version`처럼 인수를 붙이면 진짜 버전 대신 이상한 결과가 나옵니다. 이 PC에서 Store 버전을 설치하지 않은 상태로 별칭을 직접 실행해 봤더니 `Python` 한 단어만 출력하고 종료 코드 9009로 끝났습니다.

```powershell
& "$env:LOCALAPPDATA\Microsoft\WindowsApps\python.exe" --version
```

```text
Python
```

"설치했는데 버전이 안 나와요", "python을 치면 Store가 떠요"의 원인은 거의 항상 이것입니다. 해결 방법은 둘 중 하나입니다.

1. **진짜 Python을 PATH 앞쪽에 둡니다.** python.org 설치 관리자에서 "Add python.exe to PATH"를 체크하면 Python 폴더가 `WindowsApps`보다 앞에 들어가므로 별칭이 가려집니다(위의 `where.exe python` 결과처럼).
2. **별칭을 끕니다.** Windows 설정 → **앱** → **고급 앱 설정** → **앱 실행 별칭**에서 "앱 설치 관리자 python.exe", "앱 설치 관리자 python3.exe"를 끕니다. (Windows 버전에 따라 메뉴 위치가 조금 다를 수 있습니다. 시작 메뉴에서 "앱 실행 별칭"을 검색하면 바로 열립니다.)

::: info Microsoft Store의 Python은 쓰면 안 되나요?
쓸 수 있습니다. Store에서 Python(또는 Python install manager)을 설치하면 별칭이 진짜 Python과 연결됩니다. 다만 Store 버전은 설치 위치와 권한이 일반 설치와 달라서 몇몇 도구에서 경로가 다르게 보일 수 있습니다. 이 위키는 경로를 예측하기 쉬운 python.org 설치를 기준으로 설명합니다. 한 PC에 Store 버전과 python.org 버전을 함께 깔면 어느 쪽이 실행되는지 헷갈리므로 **한 가지 방식만** 쓰는 것을 권합니다.
:::

### py 런처: 여러 버전을 골라 실행하기

python.org 설치 관리자로 설치하면 **py 런처**(`py.exe`, Python launcher)가 함께 설치됩니다. py 런처는 PC에 설치된 여러 Python 중 하나를 골라 실행해 주는 작은 프로그램이고, "Add python.exe to PATH" 체크와 상관없이 따로 등록되어 어디서나 동작합니다. 관리자 권한으로 설치하면 `C:\Windows\py.exe`에 놓이고(이 PC의 경우), 관리자 권한 없이 설치하면 내 사용자 폴더 아래에 놓입니다.

**설치된 Python 목록 보기**: `py -0`(숫자 0, `--list`와 같음)

```powershell
py -0
```

```text
 -V:3.13 *        Python 3.13 (64-bit)
```

`*` 표시가 `py`만 쳤을 때 실행되는 **기본 버전**입니다. 여러 버전이 설치되어 있으면 한 줄에 하나씩 나옵니다.

**경로까지 보기**: `py -0p`

```powershell
py -0p
```

```text
 -V:3.13 *        %LOCALAPPDATA%\Programs\Python\Python313\python.exe
```

**특정 버전으로 실행하기**: `py -3.13`

```powershell
py -3.13 --version
```

```text
Python 3.13.3
```

설치되지 않은 버전을 고르면 이렇게 알려 줍니다.

```powershell
py -3.12 --version
```

```text
No suitable Python runtime found
Pass --list (-0) to see all detected environments on your machine
or set environment variable PYLAUNCHER_ALLOW_INSTALL to use winget
or open the Microsoft Store to the requested version.
```

"맞는 Python 런타임(runtime, 실행 환경)을 찾지 못했다. `-0`으로 목록을 보라"는 뜻입니다.

이 위키에서 `python`이라고 쓴 명령은 Windows에서 모두 `py`로 바꿔 쳐도 됩니다. 예를 들어 `python hello.py`는 `py hello.py`, `python -m pip`는 `py -m pip`입니다.

| 명령 | 뜻 |
|---|---|
| `py` | 기본 버전으로 실행(REPL이 열림) |
| `py hello.py` | 기본 버전으로 `hello.py` 실행 |
| `py -0` | 설치된 버전 목록 |
| `py -0p` | 설치된 버전과 경로 |
| `py -3.13 hello.py` | 3.13으로 `hello.py` 실행 |
| `py -V:3.13` | 3.13으로 실행(Python 설치 관리자 방식의 표기, 기존 런처도 지원) |

::: info `py -0`과 `py list`
Python 설치 관리자(방법 B)를 쓰면 `py` 명령이 설치 관리자의 것으로 바뀝니다. 공식 문서에 따르면 이때도 `py -0`, `py -0p`는 예전 형식 그대로 동작하도록 남아 있고, 새로 쓸 때는 `py list`를 권합니다.
:::

### macOS에서 설치하기

macOS에는 오래된 시스템용 Python이 들어 있거나 아예 없을 수 있습니다. 시스템 Python은 운영체제가 쓰는 것이라 건드리지 않고, 새로 설치합니다. 두 가지 방법이 있습니다.

**방법 1: python.org 설치 관리자.** [python.org/downloads](https://www.python.org/downloads/)에서 macOS 64-bit universal2 installer(.pkg)를 받아 실행합니다. 설치가 끝나면 "Applications/Python 3.x" 폴더의 **Install Certificates.command**를 한 번 더블클릭해 인증서를 설치합니다(나중에 웹 요청을 보낼 때 인증서 오류를 막습니다).

**방법 2: Homebrew.** [Homebrew](https://brew.sh/)는 macOS용 패키지 관리자입니다. Homebrew가 설치되어 있다면 터미널에서 다음을 칩니다.

```bash
brew install python@3.13
python3 --version
```

macOS와 Linux에서는 명령 이름이 **`python3`** 입니다. `python`이라고 치면 "command not found"가 나오거나 다른 버전이 실행될 수 있습니다. 이 위키에서 `python`이라고 쓴 명령은 macOS · Linux에서 `python3`로 바꿔 칩니다. 이 위키는 macOS에서 위 명령을 실행해 보지 않았으므로 출력은 싣지 않습니다. 버전 숫자가 `Python 3.13.x`로 나오면 성공입니다.

### Linux에서 설치하기

대부분의 Linux 배포판에는 Python 3가 이미 들어 있습니다. 먼저 확인합니다.

```bash
python3 --version
```

버전이 너무 낮거나 없다면 배포판의 패키지 관리자로 설치합니다. 가상 환경(venv)과 pip도 함께 설치해 두면 Part 5에서 편합니다.

::: code-group

```bash [Ubuntu / Debian]
sudo apt update
sudo apt install python3 python3-venv python3-pip
```

```bash [Fedora]
sudo dnf install python3
```

:::

`sudo`는 관리자 권한으로 실행한다는 뜻이라 비밀번호를 물어봅니다. 배포판이 제공하는 Python 버전은 배포판 버전마다 다릅니다. 이 위키의 예제는 3.13 이상을 기준으로 하지만, Part 0~2의 내용은 대부분 3.10 이상이면 그대로 동작합니다. 이 위키는 Linux에서 위 명령을 실행해 보지 않았으므로 출력은 싣지 않습니다.

### PATH 직접 고치기 (Windows)

"Add python.exe to PATH"를 놓쳤고 설치 파일을 다시 실행하기도 어렵다면 직접 추가할 수 있습니다.

1. 시작 메뉴에서 **"계정의 환경 변수 편집"** 을 검색해 엽니다.
2. 위쪽 **사용자 변수** 목록에서 `Path`를 고르고 **편집**을 누릅니다.
3. **새로 만들기**를 눌러 두 줄을 추가합니다(버전 숫자는 내가 설치한 것에 맞춥니다). 탐색기 주소창에 `%LOCALAPPDATA%\Programs\Python`을 붙여 넣으면 정확한 폴더 이름을 확인할 수 있습니다.
   - `%LOCALAPPDATA%\Programs\Python\Python313\`
   - `%LOCALAPPDATA%\Programs\Python\Python313\Scripts\`
4. 두 줄을 **위로 이동** 버튼으로 `%USERPROFILE%\AppData\Local\Microsoft\WindowsApps`보다 위에 둡니다(Store 별칭에 가려지지 않게).
5. **확인**을 눌러 닫고, 터미널을 **새로 열어** `where.exe python`으로 확인합니다.

::: warning PATH를 고칠 때 주의
기존 항목을 지우거나 덮어쓰지 않습니다. 다른 프로그램이 동작하지 않을 수 있습니다. **새로 만들기**로 추가만 합니다. 회사 PC라면 환경 변수 변경이 정책으로 막혀 있을 수 있으니 IT 담당자에게 먼저 묻습니다.
:::

### 설치 확인 체크리스트

새 터미널을 열고 아래를 차례로 확인합니다.

```powershell
python --version
py -0
where.exe python
python -m pip --version
```

이 PC에서의 결과입니다.

```text
Python 3.13.3
 -V:3.13 *        Python 3.13 (64-bit)
%LOCALAPPDATA%\Programs\Python\Python313\python.exe
%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe
pip 26.0.1 from %LOCALAPPDATA%\Programs\Python\Python313\Lib\site-packages\pip (python 3.13)
```

- [ ] `python --version`이 3.13 이상을 보여 준다(macOS · Linux는 `python3 --version`).
- [ ] `where.exe python`의 **첫 줄**이 `WindowsApps`가 아니다.
- [ ] `python -m pip --version`이 pip 버전을 보여 준다. **pip**는 외부 패키지를 설치하는 도구로, [pip와 가상 환경](../part5-modules/06-pip-venv)에서 배웁니다. pip 버전 숫자는 설치 시기마다 다릅니다.

넷 다 통과하면 설치가 끝났습니다.

## 자주 하는 실수

### 실수 1: `python`을 치면 아무것도 안 나오거나 Store가 열림

```powershell
python --version
```

```text
Python
```

- **원인**: 진짜 Python이 PATH에 없어서 Microsoft Store 실행 별칭이 실행되었습니다. `where.exe python`을 치면 첫 줄이 `...\WindowsApps\python.exe`로 나옵니다.
- **해결**: (1) 그동안은 `py`를 씁니다. (2) 설치 파일의 Modify에서 PATH 추가를 체크하거나, "PATH 직접 고치기"대로 추가합니다. (3) 앱 실행 별칭을 끕니다. 고친 뒤에는 **터미널을 새로 엽니다.**

### 실수 2: 설치는 했는데 이미 열려 있던 터미널에서 확인

설치 직후 원래 열려 있던 터미널에서 `python --version`을 치면 여전히 예전 상태로 나옵니다.

- **원인**: 터미널은 **열릴 때** PATH를 한 번 읽습니다. 설치 중에 바뀐 PATH는 이미 열린 터미널에 반영되지 않습니다. VS Code 안의 터미널도 마찬가지이고, VS Code는 창 전체를 다시 시작해야 반영되는 경우가 많습니다.
- **해결**: 터미널(그리고 VS Code)을 모두 닫고 새로 엽니다. 그래도 안 되면 로그아웃했다가 다시 로그인합니다.

### 실수 3: 설치되지 않은 버전을 py로 고름

```powershell
py -3.12 --version
```

```text
No suitable Python runtime found
Pass --list (-0) to see all detected environments on your machine
or set environment variable PYLAUNCHER_ALLOW_INSTALL to use winget
or open the Microsoft Store to the requested version.
```

- **원인**: 3.12가 설치되어 있지 않습니다.
- **해결**: `py -0`으로 설치된 버전을 확인하고 그중 하나를 씁니다(`py -3.13`). 꼭 3.12가 필요하면 그 버전을 추가로 설치합니다.

### 실수 4: PowerShell에서 `where python`이 아무것도 안 보여 줌

- **원인**: PowerShell의 `where`는 `Where-Object`의 별명이라 파일을 찾는 명령이 아닙니다. 오류도 없이 빈 줄만 나와서 "Python이 없나?" 하고 착각하기 쉽습니다.
- **해결**: `where.exe python` 또는 `Get-Command python -All`을 씁니다.

### 실수 5: macOS · Linux에서 `python`을 침

```bash
python --version
```

- **원인**: macOS와 많은 Linux 배포판은 Python 3의 명령 이름이 `python3`입니다. `python`은 없거나(command not found) 다른 것을 가리킬 수 있습니다.
- **해결**: `python3 --version`처럼 `python3`를 씁니다. 나중에 가상 환경을 켜면 그 안에서는 `python`이 동작합니다.

## 직접 해 보기

### 문제 1 ⭐ 내 PC 확인하기

터미널을 열고 `python --version`과 `py --version`을 쳐서 결과를 적어 보세요(macOS · Linux는 `python3 --version`). 둘 중 무엇이 동작하나요?

::: details 정답 보기
정상 설치된 Windows에서는 둘 다 같은 버전이 나옵니다.

```text
Python 3.13.3
Python 3.13.3
```

`py`만 동작하면 PATH에 Python이 없는 것이므로 "PATH 직접 고치기"를 하거나 `py`를 쓰면 됩니다. 둘 다 안 되면 아직 설치되지 않은 것입니다. 버전 숫자는 설치한 버전에 따라 다릅니다.
:::

### 문제 2 ⭐ 어느 python이 실행되나

`where.exe python`(macOS · Linux는 `which -a python3`)을 실행하고, 실제로 실행되는 것이 몇 번째 줄인지, 그것이 Store 별칭인지 진짜 Python인지 판단해 보세요.

::: details 정답 보기
**첫 줄**이 실제로 실행되는 것입니다. 경로에 `WindowsApps`가 들어 있으면 Store 별칭, `Programs\Python\Python313` 같은 경로면 진짜 Python입니다.

```text
%LOCALAPPDATA%\Programs\Python\Python313\python.exe
%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe
```

이 결과라면 진짜 Python이 먼저 실행되므로 정상입니다.
:::

### 문제 3 ⭐⭐ py 런처로 버전 목록 보기

`py -0p`를 실행해 설치된 Python과 경로를 확인하고, `py -3.13 -c "import sys; print(sys.executable)"`의 결과가 `py -0p`에 나온 경로와 같은지 비교해 보세요(3.13이 아닌 버전을 설치했다면 숫자를 바꿉니다).

::: details 정답 보기
```powershell
py -0p
py -3.13 -c "import sys; print(sys.executable)"
```

```text
 -V:3.13 *        %LOCALAPPDATA%\Programs\Python\Python313\python.exe
%LOCALAPPDATA%\Programs\Python\Python313\python.exe
```

두 경로가 같습니다. `py -3.13`은 `py -0p`에 나온 그 `python.exe`를 실행한다는 것을 확인할 수 있습니다.
:::

### 문제 4 ⭐⭐ winget으로 설치 가능한 버전 찾기

`winget search --id Python.Python --source winget`을 실행해서 지금 winget으로 설치할 수 있는 가장 높은 Python 3 버전의 **장치 ID**를 찾아 보세요. 설치는 하지 않아도 됩니다.

::: details 정답 보기
작성 시점(2026-11-30) 결과로는 `Python.Python.3.15`(버전 3.15.2)가 가장 높습니다. 설치하려면 `winget install Python.Python.3.15`라고 칩니다. 새 버전이 나오면 결과가 달라지므로 내 결과를 기준으로 답합니다.
:::

### 문제 5 ⭐⭐⭐ 문제 상황 진단하기

동료가 "Python을 설치했는데 `python --version`을 치면 `Python`이라고만 나와요. `py --version`은 `Python 3.13.3`이 나와요"라고 합니다. 원인과 확인 방법, 해결 방법을 순서대로 설명해 보세요.

::: details 정답 보기
- **원인 가설**: Python은 설치되었지만(py가 찾음) PATH에 등록되지 않아서, `python`이라고 치면 Microsoft Store 실행 별칭(`WindowsApps\python.exe`)이 실행됩니다.
- **확인 방법**: `where.exe python`을 실행해 첫 줄이 `...\WindowsApps\python.exe`인지 봅니다. `py -0p`로 진짜 Python의 경로를 확인합니다.
- **해결**: (1) 설치 파일을 다시 실행해 Modify → "Add Python to environment variables" 체크, 또는 (2) "계정의 환경 변수 편집"에서 `py -0p`로 확인한 폴더와 그 아래 `Scripts` 폴더를 Path에 추가하고 WindowsApps보다 위로 올림, 또는 (3) 앱 실행 별칭 끄기 후 `py` 사용. 고친 뒤 터미널을 새로 열어 `where.exe python`으로 다시 확인합니다.
:::

## 확인 퀴즈

1. python.org 설치 관리자의 첫 화면에서 반드시 체크해야 하는 항목은 무엇인가요?
2. PATH에 같은 이름의 프로그램이 두 곳에 있으면 어느 것이 실행되나요?
3. `python`을 쳤는데 Microsoft Store가 열리는 이유는 무엇인가요?
4. 설치된 Python 버전 목록을 보여 주는 py 런처 명령은 무엇인가요?
5. macOS · Linux에서 Python 3를 실행하는 기본 명령 이름은 무엇인가요?

::: details 정답 보기
1. **Add python.exe to PATH**
2. PATH 목록에서 **앞에 있는** 폴더의 것이 실행됩니다.
3. 진짜 Python이 PATH에 없어서 `WindowsApps` 폴더의 **앱 실행 별칭**(Store로 안내하는 바로 가기)이 실행되기 때문입니다.
4. `py -0` (경로까지 보려면 `py -0p`)
5. `python3`
:::

## 정리

- Windows는 **python.org 설치 관리자**(Add python.exe to PATH 체크), **Python 설치 관리자**, **winget**(`winget install Python.Python.3.13`) 중 하나로 설치합니다. 설치 후에는 **터미널을 새로 엽니다.**
- **PATH**는 터미널이 프로그램을 찾는 폴더 목록이고, 앞에 있는 것이 먼저 실행됩니다.
- `where.exe python`(또는 `Get-Command python -All`)의 **첫 줄**이 실제로 실행되는 Python입니다. `WindowsApps`가 첫 줄이면 Store 별칭 함정입니다.
- **py 런처**: `py`, `py -0`, `py -0p`, `py -3.13`. `python`이 안 되면 `py`로 대신할 수 있습니다.
- macOS는 python.org 또는 Homebrew, Linux는 패키지 관리자로 설치하고 명령은 `python3`를 씁니다.

## 다음 단계

[VS Code 설치와 Python 확장](./03-vscode)에서 코드를 편하게 쓰고 실행할 편집기를 준비합니다.
