---
title: '파일 읽기 · 쓰기: open · with · 인코딩'
---

# 파일 읽기 · 쓰기: open · with · 인코딩

<LessonMeta level="초급" :minutes="50" prev="raise로 예외를 일으키고, 사용자 정의 예외 · raise from · ExceptionGroup을 배웠습니다." />

## 이번에 배울 것

- `open()`으로 파일을 열고 `read()` · `write()`로 읽고 쓰는 기본 순서
- 열기 모드: `r`(읽기) · `w`(새로 쓰기) · `a`(덧붙이기) · `x`(새 파일만) · `b`(바이너리)
- `with` 문으로 파일을 **자동으로 닫는** 법과 그래야 하는 이유
- **인코딩**이 무엇이고, 왜 `encoding="utf-8"`을 항상 적어야 하는지
- Windows의 기본 인코딩 cp949 때문에 나는 `UnicodeDecodeError` · `UnicodeEncodeError`를 직접 재현하고 고치기
- Python 3.15에서 바뀐 기본 인코딩(UTF-8 모드 기본화, PEP 686)
- 줄 단위로 읽기(`for line in f`, `readline`, `readlines`, `splitlines`)와 줄 끝 `\n` 다루기
- 줄바꿈 문자(`\n`, `\r\n`)와 `newline` 인수, BOM과 `utf-8-sig`

## 먼저 알아 둘 것

- 문자열 메서드 `strip()` · `split()` · f-string → [문자열 메서드와 f-string](../part1-basics/05-string-methods)
- 이스케이프 문자 `\n`(줄바꿈), `\t`(탭) → [문자열 기초](../part1-basics/04-strings)
- `try` / `except`와 `FileNotFoundError` → [예외 처리](./01-exceptions)

이 레슨의 예제는 모두 **스크립트 파일이 있는 폴더에서 실행**한다고 가정합니다. 예를 들어 `C:\py-practice`에서 `python write_memo.py`를 실행하면 `memo.txt`도 `C:\py-practice`에 생깁니다. 이 "현재 폴더" 개념은 [다음 레슨(pathlib)](./04-pathlib)에서 자세히 다룹니다.

## 비유로 이해하기

파일 다루기는 **도서관에서 공책을 빌려 쓰는 일**과 같습니다.

| 도서관 | 파이썬 |
|---|---|
| 사서에게 "이 공책을 **읽기용으로** 주세요"라고 신청 | `open("memo.txt", "r")` |
| "새 공책으로 주세요(기존 내용은 지워도 돼요)" | `open("memo.txt", "w")` |
| "마지막 장 뒤에 이어서 쓸게요" | `open("memo.txt", "a")` |
| 공책을 펴서 읽거나 쓴다 | `f.read()`, `f.write()` |
| 다 쓰면 **반납**한다 | `f.close()` |
| "반납은 제가 알아서 할게요"라는 자동 반납 서비스 | `with open(...) as f:` |

그리고 공책이 **어느 나라 글자로 쓰였는지**(인코딩)를 모르고 읽으면 엉뚱한 글자로 보입니다. 한국어 공책을 일본어 사전으로 읽으려는 것과 같습니다. 그래서 파일을 열 때는 "이 공책은 UTF-8이라는 글자 체계로 쓰여 있다"고 **반드시 알려 줘야** 합니다.

## 개념 설명

### 파일을 다루는 세 단계: 열기 → 읽기 · 쓰기 → 닫기

가장 기본적인 모양부터 봅니다.

```python
# write_memo.py
f = open("memo.txt", "w", encoding="utf-8")
f.write("한빛 카페 오늘의 메모\n")
f.write("원두 주문하기\n")
f.close()
print("memo.txt를 만들었습니다.")
```

```text
memo.txt를 만들었습니다.
```

- `open(파일이름, 모드, encoding=인코딩)`: 파일을 열고 **파일 객체**를 돌려줍니다. 파일 객체는 "열린 파일을 조작하는 손잡이"입니다. 관례상 이름은 `f`로 짓습니다.
- `"w"`: 쓰기(write) 모드입니다. 파일이 없으면 새로 만들고, 있으면 **내용을 비우고** 새로 씁니다.
- `encoding="utf-8"`: 글자를 UTF-8 방식으로 저장하라는 뜻입니다. 아래에서 자세히 다룹니다.
- `f.write(문자열)`: 문자열을 씁니다. `print()`와 달리 **줄바꿈을 자동으로 붙이지 않으므로** `\n`을 직접 넣습니다.
- `f.close()`: 파일을 닫습니다. 닫아야 내용이 디스크에 확실히 저장되고, 다른 프로그램도 그 파일을 쓸 수 있습니다.

이제 읽어 봅니다.

```python
# read_memo.py
f = open("memo.txt", "r", encoding="utf-8")
text = f.read()
f.close()
print(repr(text))
print(text)
```

```text
'한빛 카페 오늘의 메모\n원두 주문하기\n'
한빛 카페 오늘의 메모
원두 주문하기

```

- `"r"`: 읽기(read) 모드입니다. 모드를 생략하면 `"r"`입니다.
- `f.read()`: 파일 전체를 **문자열 하나로** 읽습니다.
- `repr(text)`로 찍으면 줄바꿈이 `\n`으로 보여서 파일에 실제로 무엇이 들어 있는지 알 수 있습니다. 마지막 `\n` 때문에 `print(text)`의 출력 끝에 빈 줄이 하나 더 생겼습니다.

```mermaid
flowchart LR
  o["open()<br/>파일 열기"] --> rw["read() / write()<br/>읽기 · 쓰기"]
  rw --> c["close()<br/>닫기"]
  c --> d[("디스크의 memo.txt")]
  w["with 문"] -.->|"블록이 끝나면 자동으로"| c
```

파일 작업은 항상 열기 → 읽기 · 쓰기 → 닫기 순서이고, 닫는 순간 내용이 디스크에 확실히 기록됩니다. `with` 문을 쓰면 마지막 닫기를 파이썬이 자동으로 해 줍니다.

### with 문: 자동으로 닫기

`close()`를 직접 부르는 방식에는 두 가지 위험이 있습니다. 깜빡하고 안 부르는 것, 그리고 그 전에 **예외가 나서 `close()`까지 도달하지 못하는 것**입니다. `with` 문은 블록이 어떤 식으로 끝나든(정상 종료든 예외든) 파일을 닫아 줍니다.

```python
# with_read.py
with open("memo.txt", encoding="utf-8") as f:
    text = f.read()
    print("with 안:", f.closed)
print("with 밖:", f.closed)
print(text, end="")
```

```text
with 안: False
with 밖: True
한빛 카페 오늘의 메모
원두 주문하기
```

- `with open(...) as f:` 아래에 들여 쓴 블록 안에서만 파일이 열려 있습니다.
- `f.closed`는 파일이 닫혔는지 알려 주는 속성입니다. 블록을 벗어나자마자 `True`가 됐습니다.
- 읽어 온 `text`는 보통의 문자열 변수이므로 블록 밖에서도 그대로 쓸 수 있습니다.

예외가 나도 닫히는지 확인해 봅니다.

```python
# with_error.py
try:
    with open("memo.txt", encoding="utf-8") as f:
        first = f.readline()
        print("읽은 줄:", first.strip())
        int(first)   # 숫자가 아니라 예외 발생
except ValueError as e:
    print("예외:", e)
print("파일이 닫혔나요?", f.closed)
```

```text
읽은 줄: 한빛 카페 오늘의 메모
예외: invalid literal for int() with base 10: '한빛 카페 오늘의 메모\n'
파일이 닫혔나요? True
```

`int(first)`에서 예외가 나서 블록을 비정상적으로 빠져나갔지만 파일은 닫혔습니다. 지난 레슨에서 배운 `try` / `finally`를 `with`가 대신 써 주는 셈입니다. 원리는 [컨텍스트 매니저와 with](../part7-intermediate/03-context-manager)에서 배웁니다.

**이 위키에서는 이제부터 파일을 항상 `with`로 엽니다.** 실무 코드에서도 `open()`을 `with` 없이 쓰는 경우는 거의 없습니다.

### 열기 모드: r · w · a · x · b

| 모드 | 뜻 | 파일이 없으면 | 파일이 있으면 |
|---|---|---|---|
| `"r"` (기본) | 읽기 | `FileNotFoundError` | 처음부터 읽음 |
| `"w"` | 쓰기 | 새로 만듦 | **내용을 모두 지우고** 처음부터 씀 |
| `"a"` | 덧붙이기(append) | 새로 만듦 | 기존 내용 **끝에** 이어서 씀 |
| `"x"` | 새 파일 만들기(exclusive) | 새로 만듦 | `FileExistsError` |
| `"b"` | 바이너리(다른 모드와 함께: `"rb"`, `"wb"`) | – | 글자가 아니라 바이트로 다룸 |
| `"+"` | 읽기와 쓰기 모두(`"r+"` 등) | – | 입문 단계에서는 거의 쓰지 않음 |

`w`와 `a`의 차이를 확인해 봅니다.

```python
# modes.py
with open("sales.txt", "w", encoding="utf-8") as f:
    f.write("월요일 120000\n")
with open("sales.txt", "w", encoding="utf-8") as f:
    f.write("화요일 98000\n")
with open("sales.txt", encoding="utf-8") as f:
    print("w 두 번 뒤:", repr(f.read()))

with open("sales.txt", "a", encoding="utf-8") as f:
    f.write("수요일 131000\n")
with open("sales.txt", encoding="utf-8") as f:
    print("a 뒤:", repr(f.read()))
```

```text
w 두 번 뒤: '화요일 98000\n'
a 뒤: '화요일 98000\n수요일 131000\n'
```

`"w"`로 두 번 열었더니 월요일 기록이 **사라졌습니다.** 두 번째 `open`이 파일을 여는 순간 내용을 비웠기 때문입니다. 반면 `"a"`는 기존 내용 뒤에 이어 썼습니다. 날마다 쌓이는 기록(로그)은 `"a"`가 맞습니다.

::: danger "w" 모드는 열자마자 기존 내용을 지웁니다
`open(파일, "w")`는 `write()`를 한 글자도 하지 않아도 **여는 순간** 파일을 비웁니다. 실수로 원본 데이터 파일을 `"w"`로 열면 되돌릴 수 없습니다. 중요한 파일에 쓸 때는 (1) 다른 이름으로 먼저 저장해 확인하거나, (2) 아래의 `"x"` 모드를 쓰거나, (3) 미리 복사본을 만들어 둡니다.
:::

기존 파일을 절대 덮어쓰면 안 될 때는 `"x"`를 씁니다.

```python
# mode_x.py
with open("report.txt", "x", encoding="utf-8") as f:
    f.write("첫 보고서\n")
print("report.txt를 새로 만들었습니다.")

try:
    with open("report.txt", "x", encoding="utf-8") as f:
        f.write("덮어쓰기 시도\n")
except FileExistsError as e:
    print("이미 있습니다:", e)
```

```text
report.txt를 새로 만들었습니다.
이미 있습니다: [Errno 17] File exists: 'report.txt'
```

이 예제를 한 번 더 실행하면 첫 번째 `open`부터 `FileExistsError`가 납니다. 다시 해 보려면 `report.txt`를 지우고 실행합니다.

### 없는 파일 열기: FileNotFoundError

```python
# not_found.py
with open("menu.txt", encoding="utf-8") as f:
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\not_found.py", line 2, in <module>
    with open("menu.txt", encoding="utf-8") as f:
         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'menu.txt'
```

`[Errno 2]`는 운영체제가 알려 준 오류 번호(2번: 파일이나 폴더가 없음)입니다. 파일 이름 오타, 다른 폴더에서 실행한 경우, 확장자가 숨겨져 있어 실제 이름이 `menu.txt.txt`인 경우가 흔한 원인입니다. 사용자에게 안내하려면 잡아서 처리합니다.

```python
# not_found_catch.py
filename = "menu.txt"
try:
    with open(filename, encoding="utf-8") as f:
        text = f.read()
except FileNotFoundError:
    print(f"{filename} 파일이 없습니다. 파일 이름과 위치를 확인해 주세요.")
else:
    print(text)
```

```text
menu.txt 파일이 없습니다. 파일 이름과 위치를 확인해 주세요.
```

### 인코딩이란? 글자와 바이트 사이의 약속

컴퓨터의 파일에는 글자가 아니라 **바이트(byte, 0~255 사이의 숫자)** 만 저장됩니다. "안"이라는 글자를 어떤 숫자들로 바꿔 저장할지 정한 약속이 **인코딩(encoding)** 입니다. 반대로 숫자들을 다시 글자로 바꾸는 것을 **디코딩(decoding)** 이라고 합니다.

한국어 환경에서 만나는 인코딩은 주로 두 가지입니다.

| 인코딩 | 설명 | "안녕"을 저장하면 |
|---|---|---|
| **UTF-8** | 전 세계 모든 글자(이모지 포함)를 표현하는 국제 표준. 웹 · 리눅스 · macOS · 최신 프로그램의 기본 | 6바이트 |
| **CP949** (EUC-KR 확장) | 옛 Windows 한국어판의 기본. 한글 · 영문 · 일부 기호만 표현 | 4바이트 |

직접 바이트를 찍어 봅니다. 먼저 UTF-8로 파일 하나를 저장해 둡니다.

```python
# save_utf8.py
with open("greeting.txt", "w", encoding="utf-8") as f:
    f.write("안녕하세요, 한빛 카페입니다.\n")
print("UTF-8로 저장했습니다.")
```

```text
UTF-8로 저장했습니다.
```

```python
# show_bytes.py
text = "안녕"
print("UTF-8:", text.encode("utf-8"))
print("CP949:", text.encode("cp949"))
with open("greeting.txt", "rb") as f:
    print("파일 앞 12바이트:", f.read(12))
```

```text
UTF-8: b'\xec\x95\x88\xeb\x85\x95'
CP949: b'\xbe\xc8\xb3\xe7'
파일 앞 12바이트: b'\xec\x95\x88\xeb\x85\x95\xed\x95\x98\xec\x84\xb8'
```

- `문자열.encode(인코딩)`은 글자를 바이트로 바꿉니다. 결과 앞의 `b'...'`는 **바이트열(bytes)** 이라는 뜻이고, `\xec`는 16진수 숫자 하나(1바이트)입니다.
- 같은 "안녕"이 UTF-8에서는 `ec 95 88 eb 85 95`, CP949에서는 `be c8 b3 e7`로 **완전히 다른 숫자**입니다.
- `"rb"` 모드로 파일을 열면 디코딩하지 않은 날것의 바이트를 볼 수 있습니다. `greeting.txt`의 앞부분이 UTF-8의 "안녕"과 똑같습니다.

```mermaid
flowchart LR
  s["문자열<br/>안녕"] -->|"encode('utf-8')"| b1["바이트<br/>ec 95 88 eb 85 95"]
  s -->|"encode('cp949')"| b2["바이트<br/>be c8 b3 e7"]
  b1 -->|"decode('utf-8')"| ok["안녕 (정상)"]
  b1 -->|"decode('cp949')"| bad["UnicodeDecodeError<br/>또는 깨진 글자"]
```

같은 글자라도 인코딩마다 저장되는 바이트가 다르기 때문에, **저장할 때 쓴 인코딩으로 읽어야** 원래 글자가 나옵니다. UTF-8로 저장한 바이트를 CP949로 읽으면 오류가 나거나 깨진 글자가 됩니다.

### encoding을 빠뜨리면: Windows의 cp949 함정

`open()`에 `encoding`을 적지 않으면 파이썬은 **운영체제의 기본 인코딩**을 씁니다. 그런데 이 기본값이 운영체제마다 다릅니다. 내 PC의 기본값을 확인해 봅니다.

```python
# enc_check.py
import locale
import sys

print("Python:", sys.version.split()[0])
print("기본 인코딩(open):", locale.getpreferredencoding(False))
print("UTF-8 모드:", sys.flags.utf8_mode)
```

한국어 Windows 11 + Python 3.13에서 실행한 결과입니다.

```text
Python: 3.13.3
기본 인코딩(open): cp949
UTF-8 모드: 0
```

macOS · 리눅스에서는 보통 `UTF-8`이 나옵니다. 즉 **같은 코드가 macOS에서는 되고 Windows에서는 깨집니다.** 직접 재현해 봅니다. 위에서 UTF-8로 저장한 `greeting.txt`를 `encoding` 없이 읽습니다.

```python
# read_default.py
with open("greeting.txt") as f:   # encoding을 빠뜨림
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\read_default.py", line 3, in <module>
    print(f.read())
          ~~~~~~^^
UnicodeDecodeError: 'cp949' codec can't decode byte 0xec in position 0: illegal multibyte sequence
```

마지막 줄을 풀어 읽으면 "**cp949** 방식으로 디코딩하려 했는데, 0번 위치의 바이트 `0xec`를 해석할 수 없다(올바르지 않은 멀티바이트 순서)"입니다. `0xec`는 바로 위에서 본 UTF-8 "안"의 첫 바이트입니다. 파일은 UTF-8인데 파이썬이 cp949로 읽으려 한 것입니다.

**쓸 때도** 문제가 납니다. cp949에는 이모지나 일부 특수 기호가 없기 때문입니다.

```python
# emoji_default.py
with open("event.txt", "w") as f:   # encoding을 빠뜨림
    f.write("오늘의 이벤트 ☕ 1+1\n")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\emoji_default.py", line 3, in <module>
    f.write("오늘의 이벤트 ☕ 1+1\n")
    ~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^
UnicodeEncodeError: 'cp949' codec can't encode character '\u2615' in position 8: illegal multibyte sequence
```

"cp949로는 `\u2615`(☕ 커피 기호) 글자를 인코딩할 수 없다"는 뜻입니다. 이때 `event.txt`는 `"w"` 모드로 열리는 순간 이미 만들어졌기 때문에 **빈 파일(0바이트)** 로 남습니다. 오류가 났다고 파일이 안 생기는 것이 아닙니다.

반대 방향도 있습니다. 옛 프로그램이나 일부 공공 데이터는 아직 **cp949로 저장된** 파일을 내놓습니다. 그것을 UTF-8로 읽으면 이렇게 됩니다.

```python
# mojibake.py
with open("cp949_memo.txt", "w", encoding="cp949") as f:
    f.write("주문 마감은 오후 9시\n")

with open("cp949_memo.txt", encoding="utf-8") as f:
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mojibake.py", line 6, in <module>
    print(f.read())
          ~~~~~~^^
  File "<frozen codecs>", line 325, in decode
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xc1 in position 0: invalid start byte
```

이번에는 오류 메시지 앞부분이 `'utf-8' codec`입니다. 파일이 실제로 cp949라면 `encoding="cp949"`로 읽으면 됩니다.

```python
# read_cp949.py
with open("cp949_memo.txt", encoding="cp949") as f:
    print(f.read(), end="")
```

```text
주문 마감은 오후 9시
```

| 오류 메시지 앞부분 | 뜻 | 해결 |
|---|---|---|
| `UnicodeDecodeError: 'cp949' codec can't decode` | UTF-8 파일을 기본값(cp949)으로 읽음 | `encoding="utf-8"` 추가 |
| `UnicodeEncodeError: 'cp949' codec can't encode` | 이모지 등을 기본값(cp949)으로 씀 | `encoding="utf-8"` 추가 |
| `UnicodeDecodeError: 'utf-8' codec can't decode` | 파일이 실제로는 cp949(또는 다른 인코딩) | 파일의 실제 인코딩으로 읽기(`encoding="cp949"`), 가능하면 UTF-8로 변환해 두기 |

::: tip 결론: 텍스트 파일은 항상 encoding="utf-8"
`open()`으로 텍스트 파일을 열 때는 **읽기든 쓰기든 항상 `encoding="utf-8"`을 적습니다.** 그러면 Windows · macOS · 리눅스, Python 3.13 · 3.15 어디서나 똑같이 동작합니다. 예외는 상대 파일이 cp949처럼 다른 인코딩이라는 것을 **알고 있을 때**뿐이며, 그때도 그 인코딩을 명시합니다.
:::

### Python 3.15부터는 기본값이 UTF-8 (PEP 686)

이 함정은 오래전부터 문제가 되어 왔고, 결국 **Python 3.15에서 기본값이 바뀌었습니다.** 공식 문서 "What's New In Python 3.15"에 따르면, 3.15부터 파이썬은 시스템 환경과 상관없이 UTF-8을 기본 인코딩으로 씁니다(PEP 686, "UTF-8 모드"의 기본 활성화). 즉 3.15에서는 `open("greeting.txt")`처럼 `encoding`을 빠뜨려도 UTF-8로 읽고 씁니다.

그래도 이 위키가 `encoding="utf-8"`을 계속 적으라고 하는 이유는 이렇습니다.

- 3.14 이하(이 위키의 기준 3.13 포함)는 여전히 Windows에서 cp949를 씁니다. 회사 서버 · 동료 PC에 어떤 버전이 깔려 있을지 모릅니다.
- 공식 문서도 "버전 간 호환성을 위해 `encoding` 인수를 항상 명시하라"고 권합니다.
- 3.15에서 예전 동작이 필요하면 환경 변수 `PYTHONUTF8=0`이나 `python -X utf8=0`으로 UTF-8 모드를 끌 수 있습니다. 즉 실행 환경에 따라 기본값은 여전히 달라질 수 있습니다.

3.15를 직접 설치해 확인하지는 못했으므로, 이 절의 3.15 동작 설명은 공식 문서를 근거로 적었습니다.

#### 3.13에서 UTF-8 모드를 미리 켜 보기

3.7부터 있는 **UTF-8 모드**를 직접 켜면 3.13에서도 3.15와 같은 기본값을 미리 써 볼 수 있습니다.

```powershell
python -X utf8 read_default.py
```

```text
안녕하세요, 한빛 카페입니다.

```

아까 `UnicodeDecodeError`가 났던 `read_default.py`가 이번에는 읽혔습니다. 같은 옵션으로 `enc_check.py`를 실행하면 기본 인코딩이 바뀐 것도 보입니다.

```powershell
python -X utf8 enc_check.py
```

```text
Python: 3.13.3
기본 인코딩(open): utf-8
UTF-8 모드: 1
```

매번 옵션을 붙이기 번거롭다면 환경 변수로 켤 수 있습니다.

::: code-group
```powershell [Windows PowerShell]
# 지금 열린 터미널에서만 적용
$env:PYTHONUTF8 = "1"
python read_default.py
```

```bash [macOS/Linux]
# macOS·리눅스는 보통 이미 UTF-8이 기본이라 필요 없는 경우가 많습니다
export PYTHONUTF8=1
python read_default.py
```
:::

다만 이것은 **내 PC에서만** 적용되는 설정입니다. 코드를 다른 PC에서 실행할 사람을 위해 `encoding="utf-8"`을 적는 습관이 여전히 가장 확실합니다.

#### encoding을 빠뜨린 곳 찾기: EncodingWarning (3.10+)

`-X warn_default_encoding` 옵션을 주면, `encoding` 없이 `open()`한 곳마다 경고를 띄워 줍니다(Python 3.10부터, PEP 597).

```python
# warn_check.py
with open("note.txt", "w") as f:
    f.write("hello\n")
with open("note.txt", encoding="utf-8") as f:
    f.read()
print("끝")
```

```powershell
python -X warn_default_encoding warn_check.py
```

```text
C:\py-practice\warn_check.py:2: EncodingWarning: 'encoding' argument not specified
  with open("note.txt", "w") as f:
끝
```

2번 줄은 경고가 나왔고, `encoding="utf-8"`을 적은 4번 줄은 조용합니다. 오래된 코드를 3.15로 옮기기 전에 이 옵션으로 한 번 돌려 보면 고칠 곳을 빠짐없이 찾을 수 있습니다. 현재 운영체제의 기본 인코딩을 **일부러** 쓰고 싶다면 `encoding="locale"`(3.10+)이라고 명시합니다.

#### errors 인수: 깨진 글자를 어떻게 할지

`open()`에는 디코딩 · 인코딩에 실패했을 때의 동작을 정하는 `errors` 인수가 있습니다. 기본값은 `"strict"`(예외를 일으킴)입니다. `"replace"`로 바꾸면 해석할 수 없는 바이트를 `�` 같은 대체 문자로 바꾸고 계속 진행합니다.

```python
# errors_option.py
with open("greeting.txt", encoding="cp949", errors="replace") as f:
    print(f.read(), end="")
```

```text
�븞�뀞�븯�꽭�슂, �븳鍮� 移댄럹�엯�땲�떎.
```

예외는 나지 않았지만 내용이 완전히 깨졌습니다(이렇게 엉뚱한 글자로 보이는 현상을 "모지바케"라고도 부릅니다). `errors="replace"`나 `"ignore"`는 오류를 **숨길 뿐 고치지 않습니다.** 인코딩이 맞지 않으면 올바른 인코딩을 찾는 것이 해결책이고, `errors`는 "일부 글자가 깨져도 상관없는 로그 훑어보기" 정도에만 씁니다.

### 줄 단위로 읽기

텍스트 파일은 대부분 **한 줄에 하나의 기록**이 있는 모양입니다. 실습용 메뉴 파일을 만듭니다. 중간에 빈 줄을 하나 일부러 넣었습니다.

```python
# make_menu.py
lines = ["아메리카노,4500\n", "카페라떼,5000\n", "바닐라라떼,5500\n", "\n", "녹차라떼,5000\n"]
with open("menu.txt", "w", encoding="utf-8") as f:
    f.writelines(lines)
print("menu.txt를 만들었습니다.")
```

```text
menu.txt를 만들었습니다.
```

`f.writelines(리스트)`는 리스트의 문자열들을 차례로 씁니다. 이름과 달리 줄바꿈을 붙여 주지 않으므로 각 문자열에 `\n`을 넣어 두었습니다.

파일을 읽는 방법은 여러 가지입니다.

```python
# read_ways.py
with open("menu.txt", encoding="utf-8") as f:
    print("readline():", repr(f.readline()))
    print("readline():", repr(f.readline()))
    print("read() 나머지:", repr(f.read()))
    print("다 읽은 뒤 read():", repr(f.read()))

with open("menu.txt", encoding="utf-8") as f:
    print("readlines():", f.readlines())
```

```text
readline(): '아메리카노,4500\n'
readline(): '카페라떼,5000\n'
read() 나머지: '바닐라라떼,5500\n\n녹차라떼,5000\n'
다 읽은 뒤 read(): ''
readlines(): ['아메리카노,4500\n', '카페라떼,5000\n', '바닐라라떼,5500\n', '\n', '녹차라떼,5000\n']
```

| 메서드 | 돌려주는 것 | 특징 |
|---|---|---|
| `f.read()` | 파일 전체(또는 남은 부분)를 문자열 하나로 | 작은 파일에 적합 |
| `f.readline()` | 한 줄(끝의 `\n` 포함) | 파일 끝이면 빈 문자열 `''` |
| `f.readlines()` | 모든 줄의 리스트(각 줄에 `\n` 포함) | 파일 전체를 메모리에 올림 |
| `for line in f:` | 한 줄씩 차례로 | **가장 많이 쓰는 방법.** 큰 파일도 메모리를 적게 씀 |

파일 객체는 **어디까지 읽었는지(읽기 위치)** 를 기억합니다. 그래서 `readline()`을 두 번 부르면 첫째 · 둘째 줄이 차례로 나오고, 그 뒤의 `read()`는 **남은 부분**만 돌려줍니다. 끝까지 읽은 뒤에는 `read()`가 빈 문자열을 돌려줍니다. 처음부터 다시 읽으려면 파일을 다시 열거나 `f.seek(0)`으로 위치를 맨 앞으로 옮깁니다.

#### for 문으로 한 줄씩: 가장 기본이 되는 모양

```python
# for_lines.py
total = 0
with open("menu.txt", encoding="utf-8") as f:
    for line_no, line in enumerate(f, start=1):
        line = line.strip()
        if not line:
            print(f"{line_no}번째 줄: 빈 줄이라 건너뜀")
            continue
        name, price = line.split(",")
        total += int(price)
        print(f"{line_no}번째 줄: {name} {price}원")
print("가격 합계:", total)
```

```text
1번째 줄: 아메리카노 4500원
2번째 줄: 카페라떼 5000원
3번째 줄: 바닐라라떼 5500원
4번째 줄: 빈 줄이라 건너뜀
5번째 줄: 녹차라떼 5000원
가격 합계: 20000
```

텍스트 파일을 처리하는 코드의 거의 모든 것이 이 모양입니다.

1. `for line in f`로 한 줄씩 꺼냅니다. `enumerate(f, start=1)`로 줄 번호도 함께 받으면 오류 메시지에 "몇 번째 줄"을 넣을 수 있습니다.
2. `line.strip()`으로 앞뒤 공백과 **끝의 `\n`** 을 지웁니다.
3. 빈 줄은 `continue`로 건너뜁니다.
4. `split(",")`으로 나눠 필요한 값을 꺼냅니다.

쉼표로 나뉜 파일은 사실 **CSV**라는 형식이고, 따옴표 · 쉼표가 섞인 값까지 제대로 다루려면 [CSV 레슨](./05-csv)의 `csv` 모듈을 씁니다.

#### strip을 빠뜨리면 빈 줄이 하나씩 더 생깁니다

```python
# no_strip.py
with open("menu.txt", encoding="utf-8") as f:
    for line in f:
        print(line)
        if line.startswith("카페라떼"):
            break
```

```text
아메리카노,4500

카페라떼,5000

```

각 줄이 이미 `\n`으로 끝나는데 `print()`가 줄바꿈을 또 붙여서 줄 사이에 빈 줄이 생겼습니다. `print(line, end="")`로 쓰거나, 처리할 때는 `line.strip()`(또는 끝의 줄바꿈만 지우는 `line.rstrip("\n")`)을 씁니다.

#### splitlines: 줄바꿈 없이 줄 리스트 얻기

파일이 크지 않다면 `read().splitlines()`가 편합니다. 각 줄에서 줄바꿈 문자를 빼고 리스트로 줍니다.

```python
# read_splitlines.py
with open("menu.txt", encoding="utf-8") as f:
    names = [line.split(",")[0] for line in f.read().splitlines() if line]
print(names)
```

```text
['아메리카노', '카페라떼', '바닐라라떼', '녹차라떼']
```

`if line`은 빈 문자열(빈 줄)을 걸러 냅니다. [컴프리헨션](../part3-collections/05-comprehension)과 함께 쓰면 짧게 정리됩니다.

### 쓰기: write와 print(file=)

`f.write()`는 **문자열만** 받고, 쓴 글자 수를 돌려줍니다. 여러 값을 보기 좋게 쓰려면 `print()`에 `file=f`를 주는 방법도 있습니다. `print`는 값 사이 공백과 끝 줄바꿈을 알아서 넣어 줍니다.

```python
# write_print.py
menu = {"아메리카노": 4500, "카페라떼": 5000}
with open("price_list.txt", "w", encoding="utf-8") as f:
    f.write("== 가격표 ==\n")
    for name, price in menu.items():
        print(f"{name}: {price}원", file=f)
    n = f.write("끝\n")
print("마지막 write가 쓴 글자 수:", n)
with open("price_list.txt", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
마지막 write가 쓴 글자 수: 2
== 가격표 ==
아메리카노: 4500원
카페라떼: 5000원
끝
```

`"끝\n"`은 "끝"과 줄바꿈 두 글자이므로 2가 돌아왔습니다(바이트 수가 아니라 **글자 수**입니다).

### 바이너리 모드: rb · wb

이미지 · 엑셀 · PDF · 압축 파일처럼 글자가 아닌 파일은 **바이너리 모드**(`"rb"`, `"wb"`)로 엽니다. 이때는 디코딩을 하지 않으므로 `encoding`을 주지 않고, 읽은 값은 `str`이 아니라 `bytes`입니다.

```python
# copy_binary.py
with open("logo.bin", "wb") as f:
    f.write(bytes([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))

with open("logo.bin", "rb") as src, open("logo_copy.bin", "wb") as dst:
    data = src.read()
    dst.write(data)
print(type(data), len(data), "바이트")
print(data)
```

```text
<class 'bytes'> 8 바이트
b'\x89PNG\r\n\x1a\n'
```

- `bytes([숫자들])`는 0~255 숫자 리스트로 바이트열을 만듭니다. 여기서는 PNG 이미지 파일이 항상 시작하는 8바이트를 흉내 냈습니다.
- `with` 문 하나에 쉼표로 파일 두 개를 함께 열 수 있습니다. 원본은 `"rb"`, 사본은 `"wb"`입니다.
- 출력의 `PNG`처럼 바이트 값이 영문자 범위에 있으면 글자로 보여 주고, 나머지는 `\x89`처럼 보여 줍니다.

실무에서 파일 복사는 `shutil.copy()`가 더 편합니다([표준 라이브러리 투어](../part5-modules/03-stdlib-tour)에서 소개합니다).

### 줄바꿈 문자와 newline 인수

줄바꿈을 나타내는 바이트도 운영체제마다 다릅니다.

| 운영체제 | 줄바꿈 바이트 | 이름 |
|---|---|---|
| Windows | `\r\n` (0x0D 0x0A) | CRLF |
| macOS · 리눅스 | `\n` (0x0A) | LF |

파이썬은 텍스트 모드에서 이 차이를 **자동으로 맞춰 줍니다.** 코드에서는 항상 `\n`만 쓰면 되고, Windows에서 쓸 때는 `\r\n`으로 바꿔 저장하고, 읽을 때는 `\r\n`이든 `\n`이든 모두 `\n`으로 바꿔 줍니다. `newline` 인수로 이 동작을 바꿀 수 있습니다.

```python
# newline_demo.py
with open("nl_default.txt", "w", encoding="utf-8") as f:
    f.write("첫째 줄\n둘째 줄\n")
with open("nl_lf.txt", "w", encoding="utf-8", newline="\n") as f:
    f.write("첫째 줄\n둘째 줄\n")

for name in ["nl_default.txt", "nl_lf.txt"]:
    with open(name, "rb") as f:
        print(name, f.read())

with open("nl_default.txt", encoding="utf-8") as f:
    print("텍스트로 읽으면:", repr(f.read()))
with open("nl_default.txt", encoding="utf-8", newline="") as f:
    print("newline=''로 읽으면:", repr(f.read()))
```

Windows에서 실행한 결과입니다.

```text
nl_default.txt b'\xec\xb2\xab\xec\xa7\xb8 \xec\xa4\x84\r\n\xeb\x91\x98\xec\xa7\xb8 \xec\xa4\x84\r\n'
nl_lf.txt b'\xec\xb2\xab\xec\xa7\xb8 \xec\xa4\x84\n\xeb\x91\x98\xec\xa7\xb8 \xec\xa4\x84\n'
텍스트로 읽으면: '첫째 줄\n둘째 줄\n'
newline=''로 읽으면: '첫째 줄\r\n둘째 줄\r\n'
```

- 기본값으로 쓴 파일은 `\r\n`(Windows 방식)으로 저장됐습니다. macOS · 리눅스에서 실행하면 `\n`으로 저장됩니다.
- `newline="\n"`을 주면 운영체제와 상관없이 `\n`으로 저장됩니다. 리눅스 서버로 보낼 설정 파일 · 스크립트를 Windows에서 만들 때 씁니다.
- 읽을 때 기본값은 `\r\n`을 `\n`으로 바꿔 주고, `newline=""`을 주면 **바꾸지 않고 그대로** 줍니다.

평소에는 `newline`을 신경 쓰지 않아도 됩니다. 단 하나의 예외가 **CSV 파일**인데, `csv` 모듈이 줄바꿈을 직접 처리하기 때문에 `newline=""`을 반드시 줘야 합니다. 이유는 [CSV 레슨](./05-csv)에서 실제로 보여 줍니다.

### BOM과 utf-8-sig

Windows 메모장(옛 버전)이나 엑셀이 "UTF-8"로 저장한 파일 맨 앞에는 **BOM(Byte Order Mark)** 이라는 3바이트 표식 `ef bb bf`가 붙는 경우가 있습니다. "이 파일은 UTF-8입니다"라는 표시입니다.

```python
# bom_demo.py
with open("bom.txt", "w", encoding="utf-8-sig") as f:
    f.write("이름,가격\n")
with open("bom.txt", "rb") as f:
    print(f.read())
with open("bom.txt", encoding="utf-8") as f:
    print(repr(f.read()))
with open("bom.txt", encoding="utf-8-sig") as f:
    print(repr(f.read()))
```

```text
b'\xef\xbb\xbf\xec\x9d\xb4\xeb\xa6\x84,\xea\xb0\x80\xea\xb2\xa9\r\n'
'\ufeff이름,가격\n'
'이름,가격\n'
```

- `encoding="utf-8-sig"`로 쓰면 맨 앞에 BOM이 붙습니다.
- BOM이 있는 파일을 `"utf-8"`로 읽으면 첫 글자 앞에 보이지 않는 문자 `\ufeff`가 붙습니다. 화면에는 안 보이지만 `"이름" == 첫칸`이 `False`가 되는 등 이상한 버그를 만듭니다.
- `"utf-8-sig"`로 읽으면 BOM이 있으면 떼고, 없으면 그냥 읽습니다.

정리하면 **읽을 때 BOM이 있을지 모르면 `utf-8-sig`**, 쓸 때는 보통 `utf-8`(BOM 없음)을 쓰되 **엑셀에서 열 CSV만** `utf-8-sig`로 씁니다. 엑셀 이야기는 [CSV 레슨](./05-csv)에서 이어집니다.

## 자주 하는 실수

### 실수 1: encoding을 빠뜨려 UnicodeDecodeError

```text
UnicodeDecodeError: 'cp949' codec can't decode byte 0xec in position 0: illegal multibyte sequence
```

- **원인**: Python 3.14 이하의 Windows는 `encoding`을 생략하면 cp949로 읽습니다. UTF-8 파일의 첫 바이트를 cp949로 해석하지 못했습니다.
- **해결**: `open(파일, encoding="utf-8")`처럼 항상 인코딩을 적습니다. `-X warn_default_encoding`으로 빠뜨린 곳을 찾을 수 있습니다.

### 실수 2: 숫자를 바로 write하기

```python
# write_int.py
with open("total.txt", "w", encoding="utf-8") as f:
    f.write(15000)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\write_int.py", line 3, in <module>
    f.write(15000)
    ~~~~~~~^^^^^^^
TypeError: write() argument must be str, not int
```

- **원인**: 텍스트 모드의 `write()`는 문자열만 받습니다. `print()`처럼 아무 값이나 알아서 바꿔 주지 않습니다.
- **해결**: `f.write(str(15000))`, `f.write(f"{total}\n")`처럼 문자열로 바꾸거나, `print(total, file=f)`를 씁니다.

### 실수 3: with 블록 밖에서 읽기

```python
# read_closed.py
with open("memo.txt", encoding="utf-8") as f:
    pass
print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\read_closed.py", line 4, in <module>
    print(f.read())
          ~~~~~~^^
ValueError: I/O operation on closed file.
```

- **원인**: `with` 블록이 끝나면 파일이 닫힙니다. 닫힌 파일에 읽기 · 쓰기를 하면 "닫힌 파일에 입출력 작업"이라는 `ValueError`가 납니다. 들여쓰기를 실수로 한 칸 덜 했을 때 자주 생깁니다.
- **해결**: 파일을 다루는 코드는 모두 `with` 블록 안에 들여 씁니다. 블록 밖에서 내용이 필요하면 블록 안에서 변수에 읽어 둡니다(`text = f.read()`).

### 실수 4: 쓰기 모드로 연 파일을 읽기

```python
# write_mode_read.py
with open("memo.txt", "w", encoding="utf-8") as f:
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\write_mode_read.py", line 3, in <module>
    print(f.read())
          ~~~~~~^^
io.UnsupportedOperation: not readable
```

- **원인**: `"w"` 모드는 쓰기 전용입니다. 게다가 여는 순간 `memo.txt`의 내용은 **이미 지워졌습니다.** 읽으려고 했던 내용도 사라진 것입니다.
- **해결**: 읽을 때는 `"r"`(또는 생략)로 엽니다. 읽고 고쳐서 다시 쓰려면 "읽기로 열어 내용을 변수에 담기 → 닫기 → 쓰기로 열어 저장" 순서로 나눕니다.

### 실수 5: 닫지 않은 파일의 내용이 아직 저장 안 됨

```python
# forget_close.py
f = open("unsaved.txt", "w", encoding="utf-8")
f.write("저장될까요?")
with open("unsaved.txt", encoding="utf-8") as g:
    print("닫기 전에 다시 읽기:", repr(g.read()))
f.close()
with open("unsaved.txt", encoding="utf-8") as g:
    print("닫은 뒤 다시 읽기:", repr(g.read()))
```

```text
닫기 전에 다시 읽기: ''
닫은 뒤 다시 읽기: '저장될까요?'
```

- **원인**: `write()`한 내용은 곧바로 디스크에 가지 않고 메모리의 **버퍼(buffer, 임시 저장 공간)** 에 모였다가 닫을 때(또는 버퍼가 찰 때) 한꺼번에 기록됩니다. 닫기 전에는 다른 코드나 프로그램이 파일을 열어도 비어 있을 수 있습니다. 프로그램이 도중에 강제 종료되면 내용이 사라질 수도 있습니다.
- **해결**: `with`를 써서 블록이 끝날 때 확실히 닫히게 합니다. 열어 둔 채로 즉시 기록해야 한다면 `f.flush()`를 부릅니다.

### 실수 6: Windows 경로의 역슬래시

```python
# path_escape.py
path = "C:\new_folder\table.txt"
print(path)
print(repr(path))
```

```text
C:
ew_folder	able.txt
'C:\new_folder\table.txt'
```

- **원인**: 문자열 안의 `\n`은 줄바꿈, `\t`는 탭으로 해석됩니다. Windows 경로의 `\new_folder`, `\table`이 엉뚱한 글자로 바뀌었습니다.
- **해결**: 앞에 `r`을 붙인 **raw 문자열** `r"C:\new_folder\table.txt"`를 쓰거나, 슬래시 `"C:/new_folder/table.txt"`를 씁니다(Windows도 슬래시를 이해합니다). 가장 좋은 방법은 [다음 레슨](./04-pathlib)의 `pathlib`입니다.

## 직접 해 보기

### 문제 1 ⭐ 업무 일지 쓰기

`["원두 20kg 입고", "오후 3시 우유 배송", "마감 정산 완료"]`를 `diary.txt`에 "1. 원두 20kg 입고"처럼 번호를 붙여 한 줄씩 쓰고, 다시 읽어서 출력하세요.

::: details 정답 보기
```python
# ex1_diary.py
entries = ["원두 20kg 입고", "오후 3시 우유 배송", "마감 정산 완료"]
with open("diary.txt", "w", encoding="utf-8") as f:
    for i, entry in enumerate(entries, start=1):
        f.write(f"{i}. {entry}\n")

with open("diary.txt", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
1. 원두 20kg 입고
2. 오후 3시 우유 배송
3. 마감 정산 완료
```
:::

### 문제 2 ⭐⭐ 방문 기록 덧붙이기

`add_log(message)` 함수를 만들어 호출할 때마다 `visit_log.txt` 끝에 한 줄씩 덧붙이세요. 세 번 호출한 뒤 파일을 읽어 기록 개수와 목록을 출력합니다.

::: details 정답 보기
```python
# ex2_log_append.py
def add_log(message):
    with open("visit_log.txt", "a", encoding="utf-8") as f:
        f.write(message + "\n")

add_log("김하나 방문")
add_log("이두리 방문")
add_log("박세찬 방문")

with open("visit_log.txt", encoding="utf-8") as f:
    lines = f.read().splitlines()
print(f"방문 기록 {len(lines)}건:", lines)
```

처음 실행했을 때의 결과입니다.

```text
방문 기록 3건: ['김하나 방문', '이두리 방문', '박세찬 방문']
```

`"a"` 모드이므로 **다시 실행하면 6건, 9건으로 계속 늘어납니다.** 처음부터 하려면 `visit_log.txt`를 지우고 실행합니다.
:::

### 문제 3 ⭐⭐ 줄 · 단어 · 글자 세기

아래 내용으로 `review.txt`를 만든 뒤, 빈 줄을 뺀 줄 수, 단어 수(공백으로 나눈 개수), 글자 수(줄바꿈 제외, 공백 포함)를 세세요.

```text
라떼가 정말 맛있어요

직원분이 친절해요 라떼 추천
가격이 조금 비싸요
```

::: details 정답 보기
```python
# ex3_word_count.py
with open("review.txt", "w", encoding="utf-8") as f:
    f.write("라떼가 정말 맛있어요\n\n직원분이 친절해요 라떼 추천\n가격이 조금 비싸요\n")

line_count = 0
word_count = 0
char_count = 0
with open("review.txt", encoding="utf-8") as f:
    for line in f:
        line = line.rstrip("\n")
        if not line.strip():
            continue
        line_count += 1
        word_count += len(line.split())
        char_count += len(line)
print(f"줄 {line_count}개, 단어 {word_count}개, 글자 {char_count}개")
```

```text
줄 3개, 단어 10개, 글자 36개
```

`rstrip("\n")`으로 줄바꿈만 지우고 공백은 남겨서 글자 수에 포함했습니다.
:::

### 문제 4 ⭐⭐⭐ 인코딩을 모르는 파일 읽기

`read_text(filename)`을 만드세요. 먼저 UTF-8로 읽고, `UnicodeDecodeError`가 나면 cp949로 다시 읽습니다. 파일이 없으면 안내하고 `None`을 돌려줍니다. 이 레슨에서 만든 `greeting.txt`(UTF-8), `cp949_memo.txt`(cp949)와 없는 파일 `nothing.txt`로 확인하세요.

::: details 정답 보기
```python
# ex4_safe_read.py
def read_text(filename):
    try:
        with open(filename, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        print(f"[없음] {filename}")
    except UnicodeDecodeError:
        print(f"[UTF-8 아님] {filename} → cp949로 다시 시도")
        with open(filename, encoding="cp949") as f:
            return f.read()
    return None

for name in ["greeting.txt", "cp949_memo.txt", "nothing.txt"]:
    text = read_text(name)
    if text is not None:
        print(f"{name}: {text.strip()}")
```

```text
greeting.txt: 안녕하세요, 한빛 카페입니다.
[UTF-8 아님] cp949_memo.txt → cp949로 다시 시도
cp949_memo.txt: 주문 마감은 오후 9시
[없음] nothing.txt
```

UTF-8을 먼저 시도하는 이유가 있습니다. cp949 파일을 UTF-8로 읽으면 대부분 바로 오류가 나서 구별되지만, 반대로 UTF-8 파일을 cp949로 읽으면 운이 나쁠 때 오류 없이 **깨진 글자로 읽혀 버릴** 수 있기 때문입니다.
:::

### 문제 5 ⭐⭐⭐ cp949 파일을 UTF-8로 변환하기

`cp949_memo.txt`를 cp949로 읽어 `cp949_memo_utf8.txt`에 UTF-8로 저장하세요. 저장된 파일의 바이트와 내용을 출력해 UTF-8이 됐는지 확인합니다.

::: details 정답 보기
```python
# ex5_convert.py
src_name = "cp949_memo.txt"
dst_name = "cp949_memo_utf8.txt"

with open(src_name, encoding="cp949") as src, \
     open(dst_name, "w", encoding="utf-8") as dst:
    for line in src:
        dst.write(line)

with open(dst_name, "rb") as f:
    print(f.read())
with open(dst_name, encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
b'\xec\xa3\xbc\xeb\xac\xb8 \xeb\xa7\x88\xea\xb0\x90\xec\x9d\x80 \xec\x98\xa4\xed\x9b\x84 9\xec\x8b\x9c\r\n'
주문 마감은 오후 9시
```

바이트가 `\xec...`로 시작하는 UTF-8 모양으로 바뀌었습니다. 줄 끝 `\r\n`은 Windows에서 텍스트 모드로 썼기 때문입니다. 원본은 지우지 않고 새 파일로 저장해서, 변환이 잘못돼도 원본이 남게 했습니다. 줄 끝의 역슬래시(`\`)는 긴 `with` 줄을 다음 줄로 이어 쓴다는 표시입니다.
:::

## 확인 퀴즈

**1.** 이미 내용이 있는 파일을 `"w"`와 `"a"` 모드로 열면 각각 어떻게 되나요?

::: details 정답
`"w"`는 여는 순간 기존 내용을 모두 지우고 처음부터 씁니다. `"a"`는 기존 내용을 그대로 두고 끝에 이어서 씁니다.
:::

**2.** `with open(...) as f:`를 쓰는 가장 큰 이유는 무엇인가요?

::: details 정답
블록이 정상적으로 끝나든 예외로 끝나든 파일을 자동으로 닫아 주기 때문입니다. 닫는 것을 잊거나 예외 때문에 `close()`에 도달하지 못하는 문제를 막습니다.
:::

**3.** Windows + Python 3.13에서 `UnicodeDecodeError: 'cp949' codec can't decode byte 0xec`가 났습니다. 가장 가능성 높은 원인과 해결책은 무엇인가요?

::: details 정답
UTF-8로 저장된 파일을 `encoding` 없이 열어서 기본값 cp949로 읽으려 했기 때문입니다. `open(파일, encoding="utf-8")`로 인코딩을 명시합니다.
:::

**4.** Python 3.15부터 `encoding`을 빠뜨리면 어떻게 동작하나요? 그래도 `encoding="utf-8"`을 적는 이유는?

::: details 정답
3.15부터는 UTF-8 모드가 기본이 되어 운영체제와 관계없이 UTF-8을 씁니다(PEP 686). 하지만 3.14 이하 버전에서는 여전히 운영체제 기본값을 쓰고, 3.15에서도 `PYTHONUTF8=0`으로 바꿀 수 있으므로 어느 환경에서나 같은 결과를 얻으려면 명시하는 것이 안전합니다.
:::

**5.** `for line in f:`로 읽은 `line`을 그대로 `print(line)`하면 줄 사이에 빈 줄이 생깁니다. 이유와 해결책은?

::: details 정답
각 줄 끝에 이미 `\n`이 들어 있는데 `print()`가 줄바꿈을 한 번 더 붙이기 때문입니다. `line.strip()` / `line.rstrip("\n")`으로 지우거나 `print(line, end="")`를 씁니다.
:::

## 정리

- 파일은 `with open(파일, 모드, encoding="utf-8") as f:`로 열고, 블록 안에서 읽고 씁니다. 블록이 끝나면 자동으로 닫힙니다.
- 모드: `r` 읽기, `w` 지우고 새로 쓰기, `a` 끝에 덧붙이기, `x` 새 파일만, `b` 바이너리(인코딩 없음, `bytes`).
- 인코딩은 글자와 바이트 사이의 약속입니다. Python 3.14 이하의 Windows는 기본값이 cp949라서 `encoding`을 빠뜨리면 `UnicodeDecodeError` · `UnicodeEncodeError`가 납니다. 3.15부터 기본값이 UTF-8이 됐지만 항상 명시합니다.
- 줄 단위 처리는 `for line in f:` + `strip()`이 기본입니다. 작은 파일은 `read().splitlines()`도 편합니다.
- 줄바꿈은 파이썬이 자동으로 맞춰 주며, CSV를 다룰 때만 `newline=""`이 필요합니다. BOM이 있을지 모르는 파일은 `utf-8-sig`로 읽습니다.

## 다음 단계

파일 이름을 문자열로 다루다 보면 역슬래시 문제, "현재 폴더가 어디냐" 문제, 폴더 만들기 · 파일 찾기 같은 일이 계속 생깁니다. 이 모두를 객체 하나로 해결하는 `pathlib`을 배웁니다. → [pathlib로 경로 다루기](./04-pathlib)
