---
title: 'Part 0. 시작하기'
---

# Part 0. 시작하기

Python을 한 번도 써 보지 않은 사람이 **내 PC에 Python을 설치하고, 첫 프로그램을 실행하고, 에러 메시지를 읽을 수 있게 되는 것**까지가 이 파트의 목표입니다. 문법은 거의 다루지 않습니다. 대신 앞으로 300번, 3000번 반복할 동작인 "코드를 쓴다 → 실행한다 → 결과(또는 에러)를 읽는다"를 처음부터 하나씩 손에 익힙니다.

이 파트에서는 프로그램이 무엇이고 Python이 어떤 언어인지 알아본 뒤, Python을 설치하고(python.org · winget · py 런처), 코드를 쓸 편집기 VS Code를 준비하고, 한 줄씩 대화하듯 실행하는 REPL과 파일로 저장해 실행하는 방법을 모두 해 봅니다. 마지막 레슨에서는 초보자를 가장 많이 겁주는 **트레이스백(에러 메시지)** 을 위에서 아래가 아니라 **아래에서 위로** 읽는 법을 배웁니다.

## 이 파트가 왜 필요한가요?

프로그래밍을 처음 배울 때 가장 많이 포기하는 지점은 어려운 문법이 아니라 **환경 문제**입니다. 책에 적힌 대로 `python`을 쳤는데 Microsoft Store가 열리거나, 아무 반응이 없거나, 빨간 글씨가 잔뜩 나오면 무엇이 잘못됐는지 알 수 없어 막힙니다.

이 파트에서 세 가지를 확실히 잡고 갑니다.

- **내 PC에서 `python`이라는 명령이 어떤 프로그램을 실행하는지 확인할 줄 아는 것.** `where python`, `py -0` 두 명령이면 대부분의 설치 문제 원인을 찾을 수 있습니다.
- **"REPL에서 친다"와 "파일로 저장해 실행한다"를 구별하는 것.** 같은 코드라도 실행하는 곳에 따라 결과가 보이는 방식이 다릅니다. 이 둘을 섞으면 `SyntaxError`를 만납니다.
- **에러 메시지를 무서워하지 않고 끝줄부터 읽는 것.** Python의 에러 메시지는 "몇 번째 줄에서, 무슨 종류의 문제가, 왜 생겼는지"를 거의 그대로 알려 줍니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 Python이란<br/>프로그램 · 언어 · 인터프리터"] --> l2["02 설치<br/>python.org · winget · py 런처 · PATH"]
  l2 --> l3["03 VS Code<br/>편집기 + Python 확장"]
  l3 --> l4["04 REPL<br/>한 줄씩 대화하며 실행"]
  l4 --> l5["05 첫 프로그램<br/>hello.py 저장하고 실행"]
  l5 --> l6["06 트레이스백 읽기<br/>에러를 아래에서 위로"]
```

01에서 개념을 잡고, 02에서 Python을 설치한 뒤, 03에서 코드를 쓸 편집기를 준비합니다. 04와 05는 Python 코드를 실행하는 두 가지 방법(REPL과 파일 실행)이고, 06은 실행하다 만난 에러를 읽는 방법입니다. 02를 마치지 않으면 나머지 실습을 할 수 없으므로 반드시 순서대로 진행합니다.

이 파트를 마쳤을 때 내 PC의 모습은 이렇습니다.

```mermaid
flowchart LR
  subgraph pc["내 PC"]
    vsc["VS Code<br/>+ Python 확장"]
    term["터미널<br/>PowerShell / bash"]
    file["C:\py-practice\hello.py"]
    py["Python 인터프리터<br/>python.exe"]
  end
  vsc -->|"코드 작성 · 저장"| file
  term -->|"python hello.py"| py
  py -->|"파일을 읽어 실행"| file
  py -->|"결과 또는 트레이스백"| term
```

VS Code에서 코드를 써서 `C:\py-practice` 폴더에 저장하고, 터미널에서 `python hello.py` 명령으로 Python 인터프리터에게 파일을 실행하라고 시킵니다. 인터프리터는 실행 결과나 에러 메시지(트레이스백)를 터미널에 보여 줍니다. VS Code 안에도 터미널이 있어서 실제로는 이 모든 일을 VS Code 창 하나에서 합니다.

## 레슨 목록

<PartLessons dir="part0-start" />

## 이 파트를 마치면 할 수 있는 것

- 프로그램 · 프로그래밍 언어 · 인터프리터가 무엇인지, Python으로 어떤 일을 할 수 있는지 설명할 수 있습니다.
- Windows에서 python.org 설치 관리자, Python 설치 관리자(Python install manager), winget 중 하나로 Python을 설치하고, macOS · Linux에서 설치하는 방법을 알 수 있습니다.
- `python --version`, `py -0`, `where python`(`Get-Command python`)으로 설치 상태와 PATH를 확인하고, Microsoft Store 실행 별칭 함정을 피할 수 있습니다.
- VS Code에 Python 확장을 설치하고 인터프리터를 고른 뒤, 편집기에서 바로 파일을 실행할 수 있습니다.
- REPL을 열고 닫고, 계산 · 변수 · 여러 줄 코드를 실행하고, Python 3.13의 새 REPL 기능(색, 여러 줄 편집, `exit`만 쳐서 종료)을 쓸 수 있습니다.
- `hello.py`를 만들어 터미널에서 실행하고, "파일을 찾을 수 없다"는 오류를 고칠 수 있습니다.
- 트레이스백을 아래에서 위로 읽고, `SyntaxError` · `NameError` · `TypeError` · `IndentationError` · `ZeroDivisionError`의 원인을 찾아 고칠 수 있습니다.

## 시작하기 전에

- **운영체제**: Windows 10 이상, macOS, Linux 어느 것이든 됩니다. 이 위키의 명령은 Windows PowerShell 기준으로 쓰고, macOS · Linux 명령이 다르면 나란히 적습니다.
- **권한**: Python과 VS Code는 내 사용자 계정에만 설치할 수 있어서 관리자 권한이 없어도 대부분 설치됩니다. 회사 PC라면 소프트웨어 설치 정책을 먼저 확인합니다.
- **실습 폴더**: 이 위키는 실습 폴더를 `C:\py-practice`(macOS · Linux는 `~/py-practice`)로 씁니다. 다른 위치를 써도 되지만 예제의 경로는 이 폴더를 기준으로 적었습니다.
- **버전**: 이 위키의 예제는 **Python 3.13**에서 실행해 확인했습니다. 작성 시점(2026-11-30)의 최신 안정판은 Python 3.15이고, 3.14와 3.13도 지원 중입니다. python.org의 최신 안정판을 설치하면 되고, 이 위키의 예제는 3.13 이상에서 똑같이 동작합니다.
- **필요한 지식**: 파일을 만들고 폴더를 옮길 줄 알면 충분합니다. 영어를 몰라도 됩니다. 에러 메시지에 나오는 영어 단어는 그때마다 풀어 드립니다.

::: tip 터미널이 처음이라면
터미널(terminal)은 마우스 대신 **글자로 명령을 쳐서** 컴퓨터를 다루는 창입니다. Windows에서는 시작 메뉴에서 "터미널" 또는 "PowerShell"을 검색해 엽니다. macOS는 Spotlight(⌘ + Space)에서 "터미널"을 검색합니다. 02 레슨에서 처음 쓸 때 자세히 안내합니다.
:::

## 막힐 때 팁

- **`python`을 쳤더니 Microsoft Store가 열려요.** Windows의 "앱 실행 별칭" 때문입니다. [설치 레슨](./02-install)의 "Microsoft Store 실행 별칭 함정" 절을 봅니다.
- **`python`은 안 되는데 `py`는 돼요.** 설치 때 PATH에 추가하지 않은 것입니다. `py`를 써도 되고, PATH를 고쳐도 됩니다. 설치 레슨의 PATH 절을 봅니다.
- **VS Code에서 실행 버튼(▷)이 안 보여요.** Python 확장이 설치되지 않았거나 파일 확장자가 `.py`가 아닙니다. [VS Code 레슨](./03-vscode)을 봅니다.
- **`>>>`가 보이는 곳에서 `python hello.py`를 쳤더니 `SyntaxError`가 나요.** REPL 안에서 터미널 명령을 친 것입니다. `exit`로 REPL을 나간 뒤 다시 칩니다. [REPL 레슨](./04-repl)을 봅니다.
- **빨간 글씨가 잔뜩 나와서 무섭습니다.** 맨 **아래 줄**만 먼저 읽습니다. [트레이스백 읽는 법](./06-read-traceback)에서 한 줄씩 뜯어봅니다.
- 에러 메시지를 검색할 때는 맨 아래 줄(예: `NameError: name 'pirnt' is not defined`)에서 내가 지은 이름만 빼고 검색하면 같은 문제를 겪은 사람의 글을 찾기 쉽습니다.

## 다음 단계

[Python이란: 프로그램과 프로그래밍 언어](./01-what-is-python)부터 시작합니다.
