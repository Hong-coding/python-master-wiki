---
title: VS Code 설치와 Python 확장
---

# VS Code 설치와 Python 확장

<LessonMeta level="입문" :minutes="35" prev="Python을 설치하고 python --version, py -0, where.exe python으로 설치 상태와 PATH를 확인했습니다." />

## 이번에 배울 것

- **편집기**가 왜 필요한지: 메모장으로도 코드를 쓸 수 있지만 쓰지 않는 이유
- **VS Code**(Visual Studio Code) 설치와 첫 화면 둘러보기
- **Python 확장** 설치: 문법 색, 자동 완성, 실행 버튼, 디버거
- **인터프리터 선택**: VS Code가 어느 Python으로 실행할지 정하기
- 실습 폴더 `C:\py-practice`를 VS Code로 열고, 파일 만들고, 실행하기
- VS Code 안의 **통합 터미널** 쓰기
- 초보자에게 도움이 되는 설정 몇 가지(자동 저장, 글꼴 크기, 공백 보기)

## 먼저 알아 둘 것

- [설치 레슨](./02-install)을 마쳐서 새 터미널에서 `python --version`(또는 `py --version`)이 3.13 이상을 보여 줘야 합니다.
- 이 레슨은 화면을 조작하는 내용이 많습니다. 메뉴 이름은 VS Code의 한국어 언어 팩 기준으로 적고, 영어 화면의 이름을 괄호에 함께 적었습니다. VS Code는 매달 업데이트되므로 버튼 위치가 조금 다를 수 있습니다.

## 비유로 이해하기

메모장과 VS Code의 차이는 **종이 원고지**와 **맞춤법 검사기가 달린 워드 프로세서**의 차이와 비슷합니다.

- 메모장(원고지)에도 글은 쓸 수 있습니다. 하지만 오타가 있어도 아무도 알려 주지 않고, 같은 단어를 백 번 쳐야 합니다.
- VS Code(워드 프로세서)는 쓰는 동안 **틀린 곳에 밑줄**을 긋고, 단어를 몇 글자만 치면 **나머지를 채워 주고**, 버튼 하나로 **바로 실행**해 줍니다.

그리고 **Python 확장**은 워드 프로세서에 설치하는 "Python 전용 맞춤법 사전"입니다. VS Code 자체는 어떤 언어든 쓸 수 있는 범용 편집기이고, Python 확장을 깔아야 Python 코드를 이해하기 시작합니다.

## 개념 설명

### 편집기와 IDE

- **편집기(editor)**: 글자(코드)를 쓰고 고치는 프로그램입니다. 메모장, VS Code, Sublime Text 등.
- **IDE(Integrated Development Environment, 통합 개발 환경)**: 편집기에 실행 · 디버깅(버그 찾기) · 프로젝트 관리 기능까지 모두 묶은 프로그램입니다. PyCharm이 대표적인 Python IDE입니다.

VS Code는 가벼운 편집기로 시작해 확장을 깔면 IDE처럼 쓸 수 있는 프로그램입니다. 무료이고 Windows · macOS · Linux에서 모두 동작하며, Python 개발자들이 가장 많이 쓰는 도구 중 하나라서 이 위키는 VS Code를 기준으로 설명합니다. PyCharm을 이미 쓰고 있다면 그대로 써도 됩니다. 코드는 똑같이 동작합니다.

::: warning 워드 · 한글 프로그램으로 코드를 쓰지 않습니다
워드 프로세서는 따옴표를 둥근 따옴표(`“ ”`)로 바꾸고, 글자 모양 정보를 함께 저장해서 Python이 읽을 수 없는 파일을 만듭니다. 코드는 반드시 **코드 편집기**로 씁니다.
:::

### VS Code 설치

::: code-group

```powershell [Windows (winget)]
winget install Microsoft.VisualStudioCode
```

```bash [macOS (Homebrew)]
brew install --cask visual-studio-code
```

:::

명령 대신 [code.visualstudio.com](https://code.visualstudio.com/)에서 설치 파일을 받아도 됩니다. Windows 설치 파일을 실행하면 "추가 작업 선택" 화면이 나오는데, 다음 항목을 체크해 두면 편합니다.

- **PATH에 추가(다시 시작한 후 사용 가능)**: 터미널에서 `code` 명령을 쓸 수 있게 합니다. 기본으로 체크되어 있습니다.
- **"Code(으)로 열기" 작업을 Windows 탐색기 파일/디렉터리의 상황에 맞는 메뉴에 추가**: 폴더를 오른쪽 클릭해 바로 VS Code로 열 수 있습니다.

Linux는 배포판마다 방법이 달라서 공식 사이트의 Linux 안내를 따릅니다. 이 위키는 winget · Homebrew 설치 명령을 직접 실행해 보지 않았고(이미 설치된 PC였습니다), 설치 후 확인 명령만 실행했습니다.

설치가 끝나면 **새 터미널**에서 확인합니다.

```powershell
code --version
```

첫 줄에 `1.145.1` 같은 버전 숫자가 나오면 됩니다. 둘째 줄은 빌드 번호, 셋째 줄은 `x64` 같은 CPU 종류입니다. 버전 숫자는 설치 시기마다 다릅니다.

### 한국어 언어 팩 (선택)

VS Code는 영어 화면으로 시작합니다. 한국어가 편하면 왼쪽의 **확장(Extensions)** 아이콘(네모 네 개 모양, 단축키 Ctrl + Shift + X)을 눌러 "Korean Language Pack"을 검색해 설치하고, 오른쪽 아래에 뜨는 **Change Language and Restart** 버튼을 누릅니다.

에러 메시지를 검색할 때는 영어 메뉴 이름이 더 잘 찾아지므로, 영어 화면으로 쓰는 것도 좋은 선택입니다.

### 첫 화면 둘러보기

```mermaid
flowchart LR
  ab["활동 표시줄<br/>(왼쪽 끝 아이콘 줄)"] --> sb["사이드바<br/>탐색기 · 검색 · 확장"]
  sb --> ed["편집기 영역<br/>코드를 쓰는 곳"]
  ed --> panel["패널<br/>터미널 · 문제 · 출력"]
  panel --> st["상태 표시줄<br/>(맨 아래 줄)"]
```

VS Code 화면은 왼쪽에서부터 활동 표시줄 → 사이드바 → 편집기 영역 순으로 놓이고, 편집기 아래에 터미널이 있는 패널, 맨 아래에 상태 표시줄이 있습니다.

| 영역 | 위치 | 하는 일 |
|---|---|---|
| 활동 표시줄(Activity Bar) | 왼쪽 끝 세로 아이콘 줄 | 탐색기 · 검색 · 소스 제어 · 실행 및 디버그 · 확장 전환 |
| 사이드바(Side Bar) | 활동 표시줄 오른쪽 | 탐색기라면 폴더의 파일 목록 |
| 편집기(Editor) | 가운데 큰 영역 | 코드를 쓰는 곳, 파일마다 탭이 생김 |
| 패널(Panel) | 편집기 아래 | **터미널**, 문제(에러 목록), 출력 |
| 상태 표시줄(Status Bar) | 맨 아래 줄 | 현재 줄 번호, 인코딩(UTF-8), 줄바꿈(CRLF/LF), **선택된 Python 버전** |

가장 많이 쓸 단축키 세 개만 먼저 외워 둡니다.

| 단축키(Windows · Linux) | macOS | 하는 일 |
|---|---|---|
| Ctrl + Shift + P | ⌘ + Shift + P | **명령 팔레트**: VS Code의 모든 기능을 이름으로 검색해 실행 |
| Ctrl + 백틱(`` ` ``) | Ctrl + 백틱 | 통합 터미널 열기 · 닫기 |
| Ctrl + S | ⌘ + S | 저장 |

백틱(`` ` ``)은 키보드 왼쪽 위, 숫자 1 왼쪽에 있는 키입니다.

### Python 확장 설치

1. 활동 표시줄에서 **확장** 아이콘을 누르거나 Ctrl + Shift + X를 누릅니다.
2. 검색 칸에 `Python`을 칩니다.
3. 게시자가 **Microsoft**이고 이름이 **Python**인 확장(ID: `ms-python.python`)을 고르고 **설치(Install)** 를 누릅니다. 비슷한 이름의 다른 확장이 많으니 게시자와 ID를 확인합니다.

터미널에서 명령으로 설치할 수도 있습니다.

```powershell
code --install-extension ms-python.python
```

Python 확장을 설치하면 관련 확장 몇 개가 함께 설치됩니다. 이 PC에서 `code --list-extensions`로 확인한 Python 관련 확장은 다음과 같았습니다.

```text
ms-python.debugpy
ms-python.python
ms-python.vscode-pylance
ms-python.vscode-python-envs
```

| 확장 ID | 이름 | 하는 일 |
|---|---|---|
| `ms-python.python` | Python | 실행 버튼, 인터프리터 선택, 테스트 등 Python 지원의 중심 |
| `ms-python.vscode-pylance` | Pylance | 자동 완성, 틀린 이름에 밑줄, 함수 설명 보기 |
| `ms-python.debugpy` | Python Debugger | 한 줄씩 멈춰 가며 실행하는 디버거([디버깅 레슨](../part9-tools/04-debugging)에서 사용) |
| `ms-python.vscode-python-envs` | Python Environments | 가상 환경과 인터프리터 관리 화면 |

함께 설치되는 확장 목록은 Python 확장 버전에 따라 달라질 수 있습니다.

::: warning 출처가 불분명한 확장은 설치하지 않습니다
확장은 내 PC에서 프로그램처럼 동작하므로 파일을 읽고 쓸 수 있습니다. 게시자 옆에 인증 표시가 있는지, 설치 수가 충분히 많은지 확인합니다. 회사 PC라면 허용된 확장 목록이 있는지 먼저 확인합니다.
:::

### 실습 폴더 열기

VS Code는 **폴더 단위**로 작업합니다. 파일 하나만 열어도 되지만, 폴더를 열어야 터미널 위치 · 인터프리터 선택 · 설정이 폴더에 맞춰집니다.

먼저 실습 폴더를 만듭니다.

::: code-group

```powershell [Windows PowerShell]
mkdir C:\py-practice
cd C:\py-practice
code .
```

```bash [macOS / Linux]
mkdir -p ~/py-practice
cd ~/py-practice
code .
```

:::

- `mkdir`(make directory)는 폴더를 만드는 명령입니다. 이미 있으면 "이미 있다"는 오류가 나는데 무시해도 됩니다.
- `cd`(change directory)는 터미널의 현재 위치를 옮기는 명령입니다.
- `code .`은 "현재 폴더(`.`)를 VS Code로 열어라"라는 뜻입니다.

macOS에서 `code` 명령이 없다고 나오면 VS Code에서 명령 팔레트를 열고 **Shell Command: Install 'code' command in PATH**를 실행합니다.

처음 폴더를 열면 **"이 폴더에 있는 파일의 작성자를 신뢰합니까?"(Do you trust the authors of the files in this folder?)** 창이 뜹니다. 내가 만든 폴더이므로 **예, 작성자를 신뢰합니다**를 누릅니다. 인터넷에서 받은 모르는 프로젝트라면 "아니요"를 눌러 제한 모드로 여는 것이 안전합니다. 제한 모드에서는 코드 실행과 일부 확장 기능이 꺼집니다.

### 인터프리터 선택

PC에 Python이 여러 개 있을 수 있으므로(3.13, 3.15, 나중에 만들 가상 환경 등) VS Code에게 **어느 Python으로 실행할지** 알려 줘야 합니다.

1. Ctrl + Shift + P로 명령 팔레트를 엽니다.
2. `Python: Select Interpreter`(Python: 인터프리터 선택)를 칩니다.
3. 목록에서 설치한 Python(예: `Python 3.13.3 64-bit`, 경로 `...\Python313\python.exe`)을 고릅니다. 별표(★)나 "Recommended"가 붙은 항목이 있으면 대개 그것이 맞습니다.

고르고 나면 **상태 표시줄 오른쪽 아래**에 `3.13.3 64-bit` 같은 표시가 생깁니다. 이 표시를 눌러도 인터프리터를 바꿀 수 있습니다.

```mermaid
flowchart TD
  a["Ctrl + Shift + P"] --> b["Python: Select Interpreter"]
  b --> c{"목록에 내 Python이 있나요?"}
  c -->|"있음"| d["골라서 클릭"]
  c -->|"없음"| e["Enter interpreter path...<br/>python.exe 경로 직접 입력"]
  e --> d
  d --> f["상태 표시줄에 버전 표시 확인"]
```

명령 팔레트에서 인터프리터 선택 명령을 실행하고, 목록에 원하는 Python이 있으면 고르고, 없으면 "인터프리터 경로 입력(Enter interpreter path)"으로 `python.exe`의 위치를 직접 넣습니다. 경로는 터미널에서 `py -0p`로 확인할 수 있습니다.

::: tip 목록에 Python이 하나도 안 나와요
Python을 설치하기 **전에** VS Code를 켜 두었다면 VS Code가 새 Python을 모릅니다. VS Code를 완전히 닫았다가 다시 엽니다. 그래도 안 나오면 [설치 레슨](./02-install)의 확인 체크리스트를 다시 봅니다.
:::

### 첫 파일 만들고 실행하기

1. 사이드바의 탐색기(Ctrl + Shift + E)에서 `PY-PRACTICE` 폴더 이름 옆의 **새 파일** 아이콘을 누릅니다.
2. 파일 이름을 `hello.py`로 짓고 Enter를 누릅니다. **확장자 `.py`가 중요합니다.** VS Code는 확장자를 보고 Python 파일인지 판단합니다.
3. 편집기에 다음 두 줄을 칩니다.

```python
# hello.py
print("안녕하세요, Python!")
print("한빛 카페에 오신 것을 환영합니다.")
```

4. Ctrl + S로 저장합니다. 탭 이름 옆의 흰 동그라미(●)가 사라지면 저장된 것입니다.
5. 편집기 오른쪽 위의 **▷(Run Python File, Python 파일 실행)** 버튼을 누릅니다.

아래쪽에 터미널이 열리고, VS Code가 선택한 인터프리터로 파일을 실행하는 명령(인터프리터 경로와 파일 경로가 이어진 긴 한 줄)이 자동으로 입력된 뒤 결과가 나옵니다.

```text
안녕하세요, Python!
한빛 카페에 오신 것을 환영합니다.
```

VS Code의 ▷ 버튼은 결국 터미널에 `python hello.py`를 대신 쳐 주는 것입니다. 그래서 터미널에서 직접 실행해도 결과는 같습니다.

```powershell
python hello.py
```

```text
안녕하세요, Python!
한빛 카페에 오신 것을 환영합니다.
```

파일을 만들고 실행하는 과정은 [첫 프로그램 레슨](./05-first-program)에서 더 자세히 다룹니다.

### 통합 터미널

VS Code 안에 들어 있는 터미널을 **통합 터미널(Integrated Terminal)** 이라고 합니다. 메뉴의 **보기 → 터미널** 또는 Ctrl + 백틱으로 엽니다.

- Windows에서는 기본으로 **PowerShell**이 열립니다. 터미널 패널 오른쪽 위의 **+** 옆 화살표(∨)를 누르면 Command Prompt(cmd)나 Git Bash로 바꿀 수 있습니다.
- 통합 터미널은 **열어 둔 폴더**(`C:\py-practice`)에서 시작합니다. 그래서 `python hello.py`처럼 파일 이름만 써도 바로 찾아집니다.
- 터미널 오른쪽 위의 휴지통 아이콘은 터미널을 **닫는** 버튼입니다(파일을 지우는 것이 아닙니다).

### Python 확장이 도와주는 것들

Python 확장(정확히는 Pylance)을 설치하면 코드를 쓰는 동안 다음과 같은 도움을 받습니다. 직접 쳐 보면서 확인해 봅니다.

- **문법 색(syntax highlighting)**: `print`, 글자(문자열), 숫자, 주석이 서로 다른 색으로 보입니다. 따옴표를 닫지 않으면 뒤쪽 코드 색이 전부 문자열 색으로 바뀌어서 바로 눈에 띕니다.
- **자동 완성(IntelliSense)**: `pri`까지만 치면 `print`가 목록에 나옵니다. Tab이나 Enter로 고릅니다.
- **함수 설명 보기**: `print` 위에 마우스를 올리면 사용법 설명이 뜹니다.
- **물결 밑줄**: 정의되지 않은 이름(예: `menu_prise`)이나 문법 오류에 빨간 · 노란 물결 밑줄이 생깁니다. 마우스를 올리면 이유가 보이고, **문제(Problems)** 패널(Ctrl + Shift + M)에 목록으로 모입니다.

밑줄은 실행 전에 미리 알려 주는 "예상 에러"입니다. 밑줄이 없어도 실행해 보면 에러가 날 수 있고, 반대로 밑줄이 있어도 실제로는 문제없이 실행되는 경우도 있습니다. 최종 판단은 **실제로 실행한 결과**로 합니다.

### 초보자에게 권하는 설정

메뉴의 **파일 → 기본 설정 → 설정**(Ctrl + 쉼표)을 열고 검색 칸에 설정 이름을 쳐서 바꿉니다.

| 설정 | 권하는 값 | 이유 |
|---|---|---|
| Files: Auto Save | `afterDelay` | 저장을 깜빡해 "고쳤는데 결과가 그대로"인 일을 막습니다. |
| Editor: Font Size | 16 정도 | 오래 봐도 눈이 덜 피곤합니다. |
| Editor: Render Whitespace | `boundary` 또는 `all` | 공백이 점(·)으로 보여서 들여쓰기 실수를 찾기 쉽습니다. |
| Files: Encoding | `utf8`(기본값) | 한글이 깨지지 않습니다. 바꾸지 않습니다. |

설정은 화면 대신 JSON 파일로도 바꿀 수 있습니다. 명령 팔레트에서 **Preferences: Open User Settings (JSON)** 을 열면 됩니다. 위 표를 JSON으로 쓰면 이렇습니다.

```json
{
  "files.autoSave": "afterDelay",
  "editor.fontSize": 16,
  "editor.renderWhitespace": "boundary",
  "files.encoding": "utf8"
}
```

Python 들여쓰기는 **공백 4칸**이 표준입니다. VS Code의 Python 확장은 `.py` 파일에서 Tab 키를 누르면 공백 4칸을 넣도록 맞춰 줍니다. 상태 표시줄의 `Spaces: 4`(공백: 4) 표시로 확인할 수 있습니다.

## 자주 하는 실수

### 실수 1: 터미널에서 `code` 명령을 찾을 수 없음

```powershell
code --version
```

```text
code : The term 'code' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the
 spelling of the name, or if a path was included, verify that the path is correct and try again.
At line:1 char:1
+ code --version
+ ~~~~
    + CategoryInfo          : ObjectNotFound: (code:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException
```

(이 출력은 PATH에서 VS Code 폴더를 뺀 PowerShell 5.1에서 재현한 것입니다. 한국어 Windows에서는 메시지가 한국어로 나올 수 있습니다.)

- **원인**: "`code`라는 이름의 명령을 찾을 수 없다"는 뜻입니다. VS Code 설치 때 PATH 추가를 해제했거나, 설치 후 터미널을 새로 열지 않았습니다.
- **해결**: 터미널을 새로 엽니다. 그래도 안 되면 VS Code 설치 파일을 다시 실행해 "PATH에 추가"를 체크합니다. `code` 명령이 없어도 VS Code를 직접 실행한 뒤 **파일 → 폴더 열기**로 `C:\py-practice`를 열면 실습에는 지장이 없습니다. 같은 모양의 에러가 `python`에서 나면 [설치 레슨](./02-install)의 PATH 절을 봅니다.

### 실수 2: ▷ 실행 버튼이 보이지 않음

- **원인**: (1) Python 확장이 설치되지 않았거나, (2) 파일 확장자가 `.py`가 아니거나(`hello.txt`, `hello.py.txt`), (3) 아직 이름 없는 새 파일(Untitled-1)이라서 VS Code가 Python 파일인지 모릅니다.
- **해결**: 확장 화면에서 Python(`ms-python.python`)이 설치되어 있는지 확인하고, 파일 이름을 `hello.py`로 저장합니다. 상태 표시줄 오른쪽에 언어 모드가 `Python`으로 표시되어야 합니다.

::: tip Windows에서 확장자 보이게 하기
Windows 탐색기는 기본으로 확장자를 숨깁니다. 탐색기의 **보기 → 표시 → 파일 확장명**을 켜 두면 `hello.py.txt` 같은 실수를 바로 알아챌 수 있습니다.
:::

### 실수 3: 고쳤는데 실행 결과가 예전 그대로

- **원인**: 파일을 저장하지 않았습니다. Python은 **디스크에 저장된 파일**을 읽어서 실행합니다. 편집기 탭에 흰 동그라미(●)가 있으면 저장되지 않은 상태입니다.
- **해결**: Ctrl + S로 저장한 뒤 다시 실행합니다. 설정에서 **Files: Auto Save**를 `afterDelay`로 켜 두면 이 실수가 거의 사라집니다. (참고: ▷ 버튼은 실행 전에 자동으로 저장해 주지만, 터미널에서 직접 `python hello.py`를 칠 때는 저장해 주지 않습니다.)

### 실수 4: VS Code에서 고른 Python과 터미널의 Python이 다름

- **원인**: 상태 표시줄에서 고른 인터프리터는 ▷ 버튼에 쓰입니다. 그런데 터미널에서 직접 `python`을 치면 **PATH의 첫 번째 Python**이 실행됩니다. 둘이 다르면 "버튼으로는 되는데 터미널에서는 안 돼요" 같은 일이 생깁니다. 나중에 가상 환경과 외부 패키지를 쓸 때 `ModuleNotFoundError`의 흔한 원인입니다.
- **해결**: 상태 표시줄의 버전과 터미널의 `python -c "import sys; print(sys.executable)"` 결과를 비교합니다. 지금은 Python이 하나뿐이라 같게 나오는 것이 정상이고, 가상 환경을 쓰기 시작하면 [pip와 가상 환경](../part5-modules/06-pip-venv)에서 맞추는 법을 배웁니다.

### 실수 5: 모르는 폴더를 "신뢰함"으로 열기

- **원인**: 인터넷에서 받은 프로젝트에는 VS Code 설정 파일(`.vscode` 폴더)이나 작업 설정이 들어 있을 수 있고, 신뢰 모드로 열면 그 설정에 따라 프로그램이 실행될 수 있습니다.
- **해결**: 내가 만든 폴더만 신뢰합니다. 출처를 모르는 폴더는 "아니요"로 제한 모드에서 먼저 내용을 읽어 봅니다.

## 직접 해 보기

### 문제 1 ⭐ 설치 확인

터미널에서 `code --version`과 `code --list-extensions`를 실행해 VS Code 버전과 설치된 Python 확장을 확인해 보세요.

::: details 정답 보기
```powershell
code --version
code --list-extensions
```

`code --version`의 첫 줄이 버전 숫자이고, `code --list-extensions` 목록에 `ms-python.python`이 있으면 됩니다. 이 PC에서는 `ms-python.debugpy`, `ms-python.python`, `ms-python.vscode-pylance`, `ms-python.vscode-python-envs`가 보였습니다. 다른 확장을 설치했다면 그것도 함께 나옵니다.
:::

### 문제 2 ⭐ 인터프리터 확인

VS Code에서 `C:\py-practice`를 열고, 상태 표시줄에 표시된 Python 버전이 무엇인지 확인한 뒤, 통합 터미널에서 `python --version`을 실행해 같은 버전인지 비교해 보세요.

::: details 정답 보기
상태 표시줄 오른쪽 아래에 `3.13.3 64-bit`처럼 표시되고, 통합 터미널에서도 `Python 3.13.3`이 나오면 둘이 같습니다. 상태 표시줄에 버전이 보이지 않으면 `.py` 파일을 하나 열어 둔 상태에서 다시 봅니다(Python 파일을 열어야 표시됩니다).
:::

### 문제 3 ⭐⭐ 메뉴 파일 만들어 실행하기

`C:\py-practice`에 `menu.py`를 만들고 다음 내용을 쳐서 ▷ 버튼과 터미널(`python menu.py`) 두 가지 방법으로 실행해 보세요. 이때 `print`를 다 치지 말고 `pri`까지만 쳐서 자동 완성으로 골라 봅니다.

```python
# menu.py
print("한빛 카페 메뉴")
print("아메리카노 4500원")
print("카페라테 5000원")
```

::: details 정답 보기
두 방법 모두 결과는 같습니다.

```text
한빛 카페 메뉴
아메리카노 4500원
카페라테 5000원
```

자동 완성 목록이 나오지 않으면 Python 확장(Pylance)이 아직 준비 중일 수 있습니다. 상태 표시줄에 진행 표시가 사라질 때까지 잠시 기다립니다.
:::

### 문제 4 ⭐⭐ 물결 밑줄 관찰하기

`menu.py` 맨 아래에 `print(menu_name)`이라는 줄을 추가하고 저장해 보세요. 편집기에 어떤 표시가 생기나요? 그리고 실행하면 어떻게 되나요?

::: details 정답 보기
`menu_name` 아래에 물결 밑줄이 생기고, 마우스를 올리면 "정의되지 않았다"(`"menu_name" is not defined`)는 설명이 보입니다. 실행하면 앞의 세 줄은 출력된 뒤 마지막 줄에서 에러가 납니다.

```text
한빛 카페 메뉴
아메리카노 4500원
카페라테 5000원
Traceback (most recent call last):
  File "C:\py-practice\menu.py", line 5, in <module>
    print(menu_name)
          ^^^^^^^^^
NameError: name 'menu_name' is not defined
```

Python은 위에서부터 한 줄씩 실행하다가 문제가 생긴 줄에서 멈춥니다. 이 에러 메시지 읽는 법은 [트레이스백 레슨](./06-read-traceback)에서 배웁니다. 확인이 끝나면 추가한 줄을 지웁니다.
:::

### 문제 5 ⭐⭐⭐ 설정 바꾸고 효과 확인하기

설정에서 **Editor: Render Whitespace**를 `all`로 바꾸고 `menu.py`를 보세요. 그다음 둘째 줄 앞에 공백 두 칸을 넣고 저장해 실행해 보세요. 화면에서 무엇이 보이고, 실행하면 어떻게 되나요?

::: details 정답 보기
공백이 회색 점(·)으로 보여서 둘째 줄 앞의 공백 두 칸이 눈에 띕니다. 실행하면 줄 앞에 쓸데없는 공백이 있어서 `IndentationError: unexpected indent`가 납니다. 들여쓰기 에러는 [트레이스백 레슨](./06-read-traceback)에서 자세히 다룹니다. 확인이 끝나면 공백을 지우고, Render Whitespace는 `boundary`처럼 덜 눈에 띄는 값으로 돌려 둬도 됩니다.
:::

## 확인 퀴즈

1. VS Code에서 모든 기능을 이름으로 검색해 실행하는 창을 여는 단축키는 무엇인가요?
2. Python 확장의 확장 ID는 무엇인가요?
3. VS Code가 어느 Python으로 실행할지 고르는 명령의 이름은 무엇인가요?
4. 편집기 탭 이름 옆의 흰 동그라미(●)는 무엇을 뜻하나요?
5. VS Code의 ▷ 버튼은 실제로 어떤 일을 하나요?

::: details 정답 보기
1. Ctrl + Shift + P (macOS는 ⌘ + Shift + P)
2. `ms-python.python`
3. `Python: Select Interpreter`
4. 파일이 아직 저장되지 않았다는 뜻입니다.
5. 선택된 인터프리터로 터미널에서 `python 파일이름.py`를 대신 실행합니다.
:::

## 정리

- 코드는 메모장이나 워드가 아닌 **코드 편집기**로 씁니다. 이 위키는 **VS Code**를 씁니다.
- VS Code에 **Python 확장(`ms-python.python`)** 을 설치하면 문법 색, 자동 완성, 실행 버튼, 디버거를 쓸 수 있습니다.
- `Python: Select Interpreter`로 Python을 고르고, 상태 표시줄에서 확인합니다.
- VS Code는 **폴더 단위**로 엽니다(`code .`). 통합 터미널(Ctrl + 백틱)은 열어 둔 폴더에서 시작합니다.
- 실행 전에 **저장**합니다. 자동 저장과 공백 보기 설정이 초보자의 실수를 줄여 줍니다.

## 다음 단계

[REPL: 한 줄씩 대화하며 실행하기](./04-repl)에서 파일을 만들지 않고 Python과 한 줄씩 주고받으며 코드를 실험하는 방법을 배웁니다.
