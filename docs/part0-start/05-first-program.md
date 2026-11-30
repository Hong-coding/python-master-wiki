---
title: '첫 프로그램: hello.py 만들고 실행하기'
---

# 첫 프로그램: hello.py 만들고 실행하기

<LessonMeta level="입문" :minutes="35" prev="REPL을 열고 닫으며 계산 · 변수 · 여러 줄 코드를 한 줄씩 실행해 봤습니다." />

## 이번에 배울 것

- **스크립트(script)** 파일이 무엇이고, REPL과 무엇이 다른지
- `hello.py`를 만들고 저장하는 법: 파일 이름 · 확장자 · 저장 위치 · 인코딩(UTF-8)
- 터미널의 **현재 폴더**와 `cd` · `dir`(`ls`) 명령
- `python hello.py`, `py hello.py`, `python3 hello.py`로 실행하기
- `print()`로 여러 값을 출력하고, **주석**(`#`)으로 메모 남기기
- Python이 파일을 **위에서 아래로 한 줄씩** 실행한다는 것, 그리고 에러가 나면 어디서 멈추는지
- "파일을 찾을 수 없음", "자동 출력이 안 됨", "한글 인코딩 오류" 같은 첫 실행의 함정

## 먼저 알아 둘 것

- 실습 폴더 `C:\py-practice`(macOS · Linux는 `~/py-practice`)를 VS Code로 열어 둡니다([VS Code 레슨](./03-vscode)).
- REPL의 `>>>`와 터미널 프롬프트를 구별할 수 있어야 합니다([REPL 레슨](./04-repl)).

## 비유로 이해하기

REPL이 전화 통화라면 **스크립트 파일은 편지**입니다.

- 편지지(편집기)에 할 말(코드)을 차례로 적고,
- 봉투에 이름을 써서(파일 이름 `hello.py`) 정해진 곳에 넣어 두고(저장 위치 `C:\py-practice`),
- 우체부(Python 인터프리터)에게 "이 편지를 읽어 주세요"라고 건네면(`python hello.py`),
- 우체부는 **첫 줄부터 마지막 줄까지 차례로** 읽고 시킨 일을 합니다.

우체부가 봉투를 찾지 못하면("그런 편지는 없는데요?") 일을 시작조차 못 하고, 편지 중간에 알아볼 수 없는 문장이 있으면 그 자리에서 읽기를 멈춥니다. 이 레슨의 실수 대부분은 이 두 상황입니다.

## 개념 설명

### 스크립트란

Python 코드를 적어 저장한 파일을 **스크립트(script)** 또는 **모듈(module)** 이라고 합니다. 확장자는 `.py`입니다. 스크립트는 REPL과 달리

- 저장되어 있어서 **몇 번이고 다시 실행**할 수 있고,
- 여러 줄을 **한 번에** 실행하며,
- 다른 사람에게 **파일로 줄 수** 있습니다.

```mermaid
flowchart LR
  ed["VS Code에서 코드 작성"] -->|"Ctrl + S 저장"| f["C:\py-practice\hello.py<br/>(UTF-8 글자 파일)"]
  f -->|"python hello.py"| py["Python 인터프리터"]
  py -->|"1줄 → 2줄 → 3줄 순서로 실행"| out["터미널에 출력"]
```

편집기에서 쓴 코드를 파일로 저장하고, 터미널에서 `python 파일이름`으로 인터프리터에게 넘기면, 인터프리터가 첫 줄부터 차례로 실행해 결과를 터미널에 출력합니다.

### hello.py 만들기

VS Code의 탐색기에서 새 파일을 만들고 이름을 `hello.py`로 짓습니다(이미 [VS Code 레슨](./03-vscode)에서 만들었다면 그 파일을 씁니다). 다음 내용을 칩니다.

```python
# hello.py
print("안녕하세요, Python!")
print("한빛 카페에 오신 것을 환영합니다.")
```

저장(Ctrl + S)합니다. 파일 이름과 위치에 대해 알아 둘 것이 있습니다.

| 항목 | 규칙 | 이유 |
|---|---|---|
| 확장자 | 반드시 `.py` | 편집기와 운영체제가 Python 파일로 알아봅니다. |
| 이름 | 영어 소문자 · 숫자 · 밑줄(`_`)만 권장(예: `hello.py`, `menu_list.py`) | 공백이나 한글이 있으면 터미널에서 따옴표로 감싸야 하고, 나중에 `import`할 수 없습니다. |
| 피할 이름 | `print.py`, `math.py`, `random.py`처럼 Python 기능과 같은 이름 | 나중에 `import math`를 하면 Python 대신 내 파일을 불러와 이상한 에러가 납니다. |
| 위치 | `C:\py-practice` | 터미널의 현재 폴더와 같아야 파일 이름만으로 실행됩니다. |
| 인코딩 | **UTF-8** | Python 3는 소스 파일을 UTF-8로 읽습니다. VS Code의 기본값이 UTF-8입니다. |

인코딩(encoding)은 글자를 컴퓨터가 저장하는 0과 1로 바꾸는 규칙입니다. 같은 "안"이라는 글자도 UTF-8과 옛날 한국어 규칙(CP949, EUC-KR)에서는 저장되는 값이 다릅니다. VS Code 상태 표시줄 오른쪽에 `UTF-8`이 보이면 됩니다.

### 터미널의 현재 폴더

터미널은 항상 **어떤 폴더 안에 서 있습니다.** 이것을 **현재 폴더(현재 작업 디렉터리, current working directory)** 라고 하고, 프롬프트에 보입니다.

```text
PS C:\py-practice>
```

`python hello.py`라고 치면 Python은 **현재 폴더에서** `hello.py`를 찾습니다. 그래서 현재 폴더가 어디인지 아는 것이 중요합니다. 자주 쓰는 명령은 다음과 같습니다.

| 하는 일 | Windows PowerShell | macOS · Linux |
|---|---|---|
| 현재 폴더 보기 | `pwd` (또는 프롬프트 확인) | `pwd` |
| 파일 목록 보기 | `dir` 또는 `ls` | `ls` |
| 폴더로 이동 | `cd C:\py-practice` | `cd ~/py-practice` |
| 한 단계 위로 | `cd ..` | `cd ..` |
| 폴더 만들기 | `mkdir 이름` | `mkdir 이름` |

`pwd`는 print working directory(현재 폴더 출력), `cd`는 change directory(폴더 바꾸기), `..`는 "한 단계 위 폴더"라는 뜻입니다.

VS Code에서 `C:\py-practice` 폴더를 열고 통합 터미널을 열면 현재 폴더가 이미 `C:\py-practice`입니다. 따로 연 터미널이라면 먼저 이동합니다.

::: code-group

```powershell [Windows PowerShell]
cd C:\py-practice
dir
```

```bash [macOS / Linux]
cd ~/py-practice
ls
```

:::

목록에 `hello.py`가 보여야 다음 단계로 넘어갑니다.

### 실행하기

::: code-group

```powershell [Windows PowerShell]
python hello.py
```

```bash [macOS / Linux]
python3 hello.py
```

:::

```text
안녕하세요, Python!
한빛 카페에 오신 것을 환영합니다.
```

축하합니다. 첫 Python 프로그램을 실행했습니다.

Windows에서는 `py hello.py`도 같은 결과를 냅니다. `python`이 동작하지 않는 PC라면 [설치 레슨](./02-install)의 py 런처 절을 참고해 `py`를 씁니다.

| 명령 | 실행되는 것 |
|---|---|
| `python hello.py` | PATH의 첫 번째 `python` |
| `py hello.py` | py 런처의 기본 버전(`py -0`에서 `*` 표시) |
| `py -3.13 hello.py` | 3.13 |
| `python3 hello.py` | macOS · Linux의 Python 3 |

다른 폴더에 있는 파일은 **경로**를 붙여서 실행합니다.

```powershell
python C:\py-practice\hello.py
```

현재 폴더의 한 단계 위에 있는 파일이라면 `python ..\hello.py`(macOS · Linux는 `python3 ../hello.py`)처럼 씁니다.

::: tip 터미널 실행 시간 단축 요령
- **↑ 키**: 방금 친 명령을 다시 불러옵니다. 코드를 고치고 다시 실행할 때 `python hello.py`를 또 칠 필요가 없습니다.
- **Tab 키**: `python he`까지 치고 Tab을 누르면 파일 이름을 자동으로 채워 줍니다(PowerShell은 `.\hello.py`처럼 앞에 `.\`를 붙여 채우는데, 그대로 실행해도 됩니다).
:::

### print 자세히 보기

`print()`는 괄호 안의 값을 화면에 출력하는 **함수**입니다. 쉼표로 여러 값을 넘기면 **사이에 공백을 하나씩** 넣어 한 줄로 출력합니다.

```python
# hello2.py
name = "김하나"
cups = 2
price = 4500
print(name, "님, 아메리카노", cups, "잔 주문 받았습니다.")
print("합계:", cups * price, "원")
```

```text
김하나 님, 아메리카노 2 잔 주문 받았습니다.
합계: 9000 원
```

- 문자열(따옴표 안의 글자)은 그대로, 변수는 그 **값**으로, 식(`cups * price`)은 **계산 결과**로 출력됩니다.
- 값 사이에 공백이 자동으로 들어가서 `2 잔`처럼 원하지 않는 곳에도 공백이 생깁니다. 이것을 원하는 모양으로 다듬는 방법(`sep`, `end`, f-string)은 [문자열 메서드와 f-string](../part1-basics/05-string-methods)과 [입력과 출력](../part1-basics/06-input-output)에서 배웁니다.
- `print()`를 한 번 부를 때마다 끝에 **줄바꿈**이 들어가서 다음 `print`는 새 줄에 출력됩니다.

### 주석: 사람을 위한 메모

`#` 뒤에 쓴 글자는 **주석(comment)** 입니다. Python은 주석을 완전히 무시하므로 무엇이든 적어도 됩니다.

```python
# order2.py
# 한빛 카페 주문서 출력 프로그램

shop = "한빛 카페"    # 가게 이름
americano = 4500
latte = 5000

print("=====", shop, "=====")
print("아메리카노 2잔:", americano * 2, "원")
print("카페라테 1잔:", latte, "원")
print("합계:", americano * 2 + latte, "원")
```

```text
===== 한빛 카페 =====
아메리카노 2잔: 9000 원
카페라테 1잔: 5000 원
합계: 14000 원
```

- 줄 맨 앞의 `#`: 그 줄 전체가 주석입니다.
- 코드 뒤의 `#`(4번째 줄): `#`부터 줄 끝까지만 주석입니다. 코드와 주석 사이에는 공백 두 칸 이상을 두는 것이 Python 스타일 지침(PEP 8)의 권장입니다.
- **빈 줄**도 Python은 무시합니다. 빈 줄로 코드를 의미 단위로 나누면 읽기 좋습니다.
- 주석에는 "무엇을 하는가"보다 **"왜 이렇게 했는가"** 를 적는 것이 좋습니다. 코드만 봐서는 알 수 없는 이유가 주석의 진짜 가치입니다.

VS Code에서 여러 줄을 선택하고 **Ctrl + /** 를 누르면 한꺼번에 주석으로 만들거나 풀 수 있습니다. 코드를 잠깐 꺼 두고 실험할 때 편하지만, 다 쓴 코드에 주석 처리된 코드를 남겨 두지는 않습니다.

### 파일에서는 자동 출력이 없습니다

REPL에서는 식만 쳐도 값이 보였습니다. 파일에서는 어떨까요?

```python
# calc.py
price = 4500
price * 2
"계산 끝"
```

```powershell
python calc.py
```

```text
```

**아무것도 출력되지 않습니다.** 에러도 없습니다. `price * 2`를 계산하고, `"계산 끝"`이라는 문자열을 만들었지만, 출력하라는 명령이 없어서 결과를 그냥 버렸습니다. 파일에서는 보고 싶은 것을 반드시 `print()`로 감쌉니다.

```python
# calc2.py
price = 4500
print(price * 2)
print("계산 끝")
```

```text
9000
계산 끝
```

### 위에서 아래로, 한 줄씩

Python은 파일을 **첫 줄부터 마지막 줄까지 차례로** 실행합니다. 중간에 에러가 나면 그 줄에서 **멈추고**, 아래 줄은 실행하지 않습니다.

```python
# stop2.py
print("1번째 줄 실행")
print("2번째 줄 실행")
print(third)
print("4번째 줄 실행")
```

```text
1번째 줄 실행
2번째 줄 실행
Traceback (most recent call last):
  File "C:\py-practice\stop2.py", line 4, in <module>
    print(third)
          ^^^^^
NameError: name 'third' is not defined
```

2번째 줄까지는 정상 실행되어 출력이 나왔고, 4번째 줄(`print(third)`, 파일 첫 줄의 주석까지 세어 4번째)에서 `third`라는 이름이 없어서 멈췄습니다. 마지막 `print("4번째 줄 실행")`은 실행되지 않았습니다.

그런데 **문법 에러**는 다릅니다.

```python
# stop.py
print("1번째 줄 실행")
print("2번째 줄 실행")
print(3번째)
print("4번째 줄 실행")
```

```text
  File "C:\py-practice\stop.py", line 4
    print(3번째)
          ^^^
SyntaxError: invalid syntax. Perhaps you forgot a comma?
```

이번에는 1 · 2번째 줄의 출력도 **하나도 나오지 않았습니다.** [첫 레슨](./01-what-is-python)에서 본 것처럼 Python은 실행하기 전에 파일 전체를 바이트코드로 바꾸는데, 이 단계에서 문법이 틀린 곳을 발견하면 **한 줄도 실행하지 않고** 멈춥니다. `3번째`는 숫자 뒤에 글자가 붙은, Python 문법에 없는 모양입니다.

```mermaid
flowchart TD
  start["python stop.py"] --> comp{"1단계: 파일 전체 문법 검사<br/>(바이트코드로 컴파일)"}
  comp -->|"문법 에러 발견"| se["SyntaxError<br/>아무 줄도 실행 안 함"]
  comp -->|"문법 정상"| run["2단계: 1줄씩 실행"]
  run --> ok{"이 줄 실행 중 에러?"}
  ok -->|"없음"| next["다음 줄로"]
  next --> ok
  ok -->|"있음"| re["NameError 등<br/>그 줄에서 멈춤"]
```

실행하면 먼저 파일 전체의 문법을 검사합니다. 문법 에러가 있으면 아무 줄도 실행하지 않고 `SyntaxError`를 내고, 문법이 맞으면 한 줄씩 실행하다가 실행 중 에러가 난 줄에서 멈춥니다.

이 차이를 알면 에러를 만났을 때 "출력이 하나도 없다 → 문법 에러를 찾자", "몇 줄 출력되다 멈췄다 → 그 다음 줄을 보자"처럼 범위를 좁힐 수 있습니다. 트레이스백을 읽는 법은 [다음 레슨](./06-read-traceback)에서 자세히 배웁니다.

### 고치고 다시 실행하는 흐름

프로그래밍의 기본 리듬은 이렇습니다.

1. 코드를 고친다.
2. **저장**한다(Ctrl + S).
3. 터미널에서 **↑ + Enter**로 다시 실행한다.
4. 결과를 읽는다. 원하는 결과가 아니면 1번으로.

이 순환을 빨리 돌릴수록 빨리 배웁니다. 한 번에 많이 고치지 말고, **조금 고치고 바로 실행**하는 습관을 들입니다. 그래야 에러가 났을 때 "방금 고친 그 부분"이 원인이라는 것을 바로 알 수 있습니다.

## 자주 하는 실수

### 실수 1: 현재 폴더에 파일이 없음

터미널이 `C:\py-practice\week1` 폴더에 있는데 `hello.py`는 `C:\py-practice`에 있는 상황입니다.

```powershell
python hello.py
```

```text
%LOCALAPPDATA%\Programs\Python\Python313\python.exe: can't open file 'C:\\py-practice\\week1\\hello.py': [Errno 2] No such file or directory
```

(맨 앞의 Python 경로는 실제로는 설치 위치가 펼쳐진 전체 경로로 나옵니다.)

- **원인**: "현재 폴더(`week1`)에서 `hello.py`를 열 수 없다. 그런 파일이나 폴더가 없다"는 뜻입니다. `[Errno 2]`는 운영체제의 "파일 없음" 에러 번호입니다. 경로 안의 역슬래시가 두 개(`\\`)로 보이는 것은 Python이 경로를 표시하는 방식이라 신경 쓰지 않아도 됩니다.
- **해결**: 메시지에 나온 경로(Python이 찾아본 곳)와 실제 파일 위치를 비교합니다. `cd C:\py-practice`로 이동하거나, `python ..\hello.py`처럼 경로를 붙입니다. `dir`(`ls`)로 파일이 보이는지 먼저 확인하는 습관을 들입니다. 파일 이름의 오타(`helo.py`)나 확장자 문제(`hello.py.txt`)도 같은 에러를 냅니다.

### 실수 2: 파일에 식만 쓰고 결과를 기다림

- **증상**: `python calc.py`를 실행했는데 아무것도 나오지 않고 에러도 없습니다(위 "파일에서는 자동 출력이 없습니다" 절의 예).
- **원인**: REPL의 자동 출력 습관이 남아 있습니다. 파일에서 식만 쓰면 계산하고 버립니다.
- **해결**: 보고 싶은 값은 `print()`로 감쌉니다.

### 실수 3: 한글이 든 파일을 UTF-8이 아닌 인코딩으로 저장

메모장이나 오래된 편집기에서 "ANSI"(한국어 Windows에서는 CP949)로 저장한 파일을 실행한 경우입니다.

```text
SyntaxError: Non-UTF-8 code starting with '\xbe' in file C:\py-practice\euckr.py on line 2, but no encoding declared; see https://peps.python.org/pep-0263/ for details
```

- **원인**: "2번째 줄에 UTF-8이 아닌 바이트(`\xbe`)로 시작하는 글자가 있는데 인코딩 선언이 없다"는 뜻입니다. 파일이 CP949로 저장되어 "안"이라는 글자가 UTF-8 규칙에 맞지 않는 값으로 들어 있습니다.
- **해결**: VS Code에서 파일을 열고 상태 표시줄의 인코딩 표시를 눌러 **인코딩하여 다시 열기(Reopen with Encoding)** → Korean(EUC-KR 또는 CP949)으로 연 뒤, 다시 인코딩 표시를 눌러 **인코딩하여 저장(Save with Encoding)** → UTF-8로 저장합니다. 앞으로는 처음부터 UTF-8로 저장합니다.

### 실수 4: 파일 첫 줄의 주석까지 줄 번호에 세는 것을 잊음

- **증상**: 에러 메시지가 `line 4`라는데 내가 센 4번째 줄에는 문제가 없어 보입니다.
- **원인**: 줄 번호는 **파일의 맨 첫 줄부터** 셉니다. 주석, 빈 줄도 모두 한 줄입니다.
- **해결**: VS Code 편집기 왼쪽의 줄 번호를 봅니다. **Ctrl + G**를 누르고 줄 번호를 입력하면 그 줄로 바로 이동합니다.

### 실수 5: Python 기능과 같은 이름으로 파일 저장

- **증상**: `random.py`라는 이름으로 연습 파일을 만든 뒤, 다른 파일에서 `import random`을 하면 `AttributeError: module 'random' has no attribute ...` 같은 이상한 에러가 납니다.
- **원인**: Python은 표준 라이브러리보다 **현재 폴더의 파일**을 먼저 찾아서 불러옵니다. 내 `random.py`가 진짜 `random` 모듈을 가립니다.
- **해결**: 파일 이름을 `random_practice.py`처럼 바꾸고, 같은 폴더에 생긴 `__pycache__` 폴더를 지워도 됩니다. 이 문제는 [import와 모듈 만들기](../part5-modules/01-import)에서 다시 다룹니다.

## 직접 해 보기

### 문제 1 ⭐ 자기소개 프로그램

`intro.py`를 만들어 다음처럼 세 줄을 출력하는 프로그램을 쓰고 실행해 보세요. 이름과 내용은 자유입니다.

```text
안녕하세요.
제 이름은 김하나입니다.
Python을 배우고 있습니다.
```

::: details 정답 보기
```python
# intro.py
print("안녕하세요.")
print("제 이름은 김하나입니다.")
print("Python을 배우고 있습니다.")
```

```powershell
python intro.py
```

```text
안녕하세요.
제 이름은 김하나입니다.
Python을 배우고 있습니다.
```
:::

### 문제 2 ⭐ 현재 폴더 확인하고 이동하기

터미널에서 `cd ..`로 한 단계 위 폴더로 이동한 뒤 `python hello.py`를 실행해 에러를 확인하고, 다시 `C:\py-practice`로 돌아와 실행해 보세요.

::: details 정답 보기
```powershell
cd ..
python hello.py
```

`C:\`에서 실행하면 `can't open file 'C:\\hello.py': [Errno 2] No such file or directory` 모양의 에러가 납니다(Python 경로 부분은 설치 위치에 따라 다릅니다).

```powershell
cd C:\py-practice
python hello.py
```

```text
안녕하세요, Python!
한빛 카페에 오신 것을 환영합니다.
```

현재 폴더를 바꾸지 않고 `python C:\py-practice\hello.py`처럼 전체 경로를 써도 실행됩니다.
:::

### 문제 3 ⭐⭐ 주문서 프로그램

`receipt2.py`를 만들어 변수 `shop`, `menu`, `price`, `cups`를 정하고, 다음 모양으로 출력해 보세요. 합계는 직접 계산하지 말고 `price * cups`로 Python이 계산하게 합니다.

```text
===== 바다 서점 카페 =====
메뉴: 카페라테
수량: 3 잔
합계: 15000 원
```

::: details 정답 보기
```python
# receipt2.py
shop = "바다 서점 카페"
menu = "카페라테"
price = 5000
cups = 3

print("=====", shop, "=====")
print("메뉴:", menu)
print("수량:", cups, "잔")
print("합계:", price * cups, "원")
```

```text
===== 바다 서점 카페 =====
메뉴: 카페라테
수량: 3 잔
합계: 15000 원
```

`price`와 `cups`만 바꾸면 합계가 저절로 바뀝니다. 값을 직접 계산해 적지 않고 변수와 식을 쓰는 이유입니다.
:::

### 문제 4 ⭐⭐ 왜 아무것도 안 나올까

동료가 다음 파일을 실행했는데 아무것도 출력되지 않는다고 합니다. 이유를 설명하고, 합계가 출력되도록 고쳐 보세요.

```python
# total.py
americano = 4500
latte = 5000
americano + latte
```

::: details 정답 보기
파일 실행에서는 REPL처럼 식의 값을 자동으로 보여 주지 않습니다. `americano + latte`는 계산된 뒤 버려집니다.

```python
# total.py
americano = 4500
latte = 5000
print(americano + latte)
```

```text
9500
```
:::

### 문제 5 ⭐⭐⭐ 어디까지 실행될까

다음 두 파일을 실행하면 각각 무엇이 출력될지 **실행 전에** 예상하고, 실제로 실행해 확인해 보세요.

```python
# a.py
print("시작")
print(menu)
print("끝")
```

```python
# b.py
print("시작")
print("메뉴"
print("끝")
```

::: details 정답 보기
`a.py`는 문법은 맞으므로 실행이 시작되어 `시작`이 출력된 뒤, 3번째 줄에서 `menu`가 정의되지 않아 멈춥니다.

```text
시작
Traceback (most recent call last):
  File "C:\py-practice\a.py", line 3, in <module>
    print(menu)
          ^^^^
NameError: name 'menu' is not defined
```

`b.py`는 3번째 줄의 괄호가 닫히지 않은 **문법 에러**라서 `시작`조차 출력되지 않습니다.

```text
  File "C:\py-practice\b.py", line 3
    print("메뉴"
         ^
SyntaxError: '(' was never closed
```

"출력이 하나라도 나왔는가"로 실행 중 에러와 문법 에러를 구별할 수 있습니다.
:::

## 확인 퀴즈

1. Python 스크립트 파일의 확장자는 무엇인가요?
2. `python hello.py`를 실행하면 Python은 `hello.py`를 어디에서 찾나요?
3. 파일에 `price * 2`만 쓰고 실행하면 무엇이 출력되나요?
4. `print("합계:", 9000, "원")`의 출력은 무엇인가요?
5. 파일 3번째 줄에 문법 에러가 있으면 1 · 2번째 줄은 실행되나요?

::: details 정답 보기
1. `.py`
2. 터미널의 현재 폴더에서 찾습니다(경로를 붙이면 그 경로에서).
3. 아무것도 출력되지 않습니다. 파일에서는 `print()`로 출력해야 합니다.
4. `합계: 9000 원` (값 사이에 공백이 하나씩 들어갑니다)
5. 실행되지 않습니다. 문법 에러는 실행 전 검사 단계에서 발견되어 한 줄도 실행되지 않습니다.
:::

## 정리

- 코드를 `.py` 파일로 저장한 것이 **스크립트**이고, `python 파일이름.py`(Windows는 `py`도 가능, macOS · Linux는 `python3`)로 실행합니다.
- Python은 **터미널의 현재 폴더**에서 파일을 찾습니다. `cd`로 이동하고 `dir`(`ls`)로 확인합니다.
- 파일은 **UTF-8**로 저장합니다. 이름은 영어 소문자 · 숫자 · 밑줄로 짓고, `math.py`처럼 Python 기능과 같은 이름은 피합니다.
- `print(값1, 값2)`는 공백으로 이어 한 줄로 출력하고, `#` 뒤는 주석입니다.
- 파일에는 REPL의 자동 출력이 없습니다. 보고 싶은 값은 `print()`로 감쌉니다.
- 위에서 아래로 실행하다 에러가 난 줄에서 멈추고, **문법 에러는 한 줄도 실행하지 않습니다.**

## 다음 단계

[에러 메시지(트레이스백) 읽는 법](./06-read-traceback)에서 이 레슨에서 만난 빨간 메시지들을 한 줄씩 뜯어 읽고, 대표적인 에러 다섯 가지를 고치는 법을 배웁니다.
