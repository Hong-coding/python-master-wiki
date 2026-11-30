---
title: 오류 메시지 사전
---

# 오류 메시지 사전

<LessonMeta level="마스터" :minutes="60" prev="측정과 프로파일링으로 느린 곳을 찾아 고쳤습니다." />

## 이번에 배울 것

- 처음 보는 오류도 해석할 수 있게 **트레이스백 마지막 줄 읽는 법**을 다시 정리합니다.
- 파이썬 예외의 **가족 관계**(예외 계층)를 알면 `except`를 어디에 걸어야 할지 보입니다.
- 실제로 재현한 오류 메시지 **60여 개**를 종류별로 모았습니다. 각 항목은 **실제 메시지 → 뜻 → 흔한 원인 → 해결** 순서입니다.
- Python 3.10~3.13이 덧붙여 주는 **"Did you mean ...?"** 제안을 읽는 법과, 그 제안이 틀릴 때도 있다는 것
- pip·가상 환경(venv)·PowerShell에서 자주 보는 오류

이 레슨은 처음부터 끝까지 외우는 페이지가 아닙니다. 한 번 훑어보고, 오류를 만날 때마다 **브라우저의 페이지 내 찾기(Ctrl+F, macOS는 Cmd+F)로 오류 이름이나 메시지 일부를 검색**해 찾아보세요.

## 먼저 알아 둘 것

- [에러 메시지(트레이스백) 읽는 법](../part0-start/06-read-traceback)
- [예외 처리: try · except · else · finally](../part4-files-errors/01-exceptions)
- [raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom)

::: info 이 페이지의 메시지에 대해
모든 메시지는 Windows 11 + Python 3.13.3에서 실제로 실행해 옮겼습니다. 경로는 실습 폴더 기준(`C:\py-practice\...`, 표준 라이브러리는 `C:\Python313\Lib\...`)으로 바꿨습니다. 터미널에서는 색이 들어가지만 여기에는 글자만 옮겼습니다. **다른 버전에서는 메시지 문구가 조금 다를 수 있습니다.** 3.14에서 달라진 메시지는 해당 항목에 따로 적었습니다(공식 What's New로 확인하고, uv로 설치한 3.14.10에서 실행해 봤습니다).
:::

## 비유로 이해하기

자동차 계기판에 경고등이 켜지면 겁이 납니다. 하지만 설명서를 펴서 "이 모양 경고등은 엔진 오일 부족"이라고 확인하면 무엇을 할지 알게 됩니다. 경고등은 차가 고장 났다는 신호가 아니라 **어디를 보라고 알려 주는 안내**입니다.

파이썬의 오류 메시지도 계기판 경고등입니다. 그리고 이 페이지는 그 설명서입니다. 경고등의 모양(오류 이름)과 설명(메시지)을 보고 찾아보면, 대부분 같은 원인이 반복된다는 것을 알게 됩니다.

## 개념 설명

### 트레이스백, 아래에서 위로 읽기

```python
# order_total.py
def total(prices):
    return sum(prices) / len(prices)

print(total([]))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\order_total.py", line 4, in <module>
    print(total([]))
          ~~~~~^^^^
  File "C:\py-practice\order_total.py", line 2, in total
    return sum(prices) / len(prices)
           ~~~~~~~~~~~~^~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

```mermaid
flowchart BT
  last["마지막 줄<br/>ZeroDivisionError: division by zero<br/>무슨 오류인가"] --> loc["바로 위 File 줄<br/>order_total.py line 2, in total<br/>어디서 났나"]
  loc --> caller["그 위 File 줄<br/>line 4, in module<br/>누가 불렀나"]
  caller --> top["맨 위 Traceback 줄<br/>여기서부터 기록 시작"]
```

1. **마지막 줄**을 먼저 읽습니다. `오류이름: 메시지` 형식입니다. 이 페이지는 이 줄로 찾아보는 사전입니다.
2. 바로 위의 `File "...", line N, in 함수이름`이 **오류가 실제로 난 곳**입니다. 그 아래 줄이 해당 코드이고, `~~~^^^` 표시(3.11+)가 정확한 위치를 가리킵니다. `^`가 문제가 된 부분, `~`는 그 연산의 나머지 부분입니다.
3. 위로 올라갈수록 "그 함수를 누가 불렀나"입니다. 내 코드가 아닌 라이브러리 파일(`C:\Python313\Lib\...`, `site-packages\...`)에서 오류가 났다면, 위로 올라가며 **내 파일이 마지막으로 나오는 줄**을 찾으세요. 대부분 내가 라이브러리에 잘못된 값을 넘긴 것입니다.

`SyntaxError`·`IndentationError`처럼 **실행하기 전에** 발견되는 오류는 `Traceback` 줄 없이 `File` 줄부터 바로 나옵니다. 이런 오류가 나면 파일의 **첫 줄도 실행되지 않습니다.**

### 예외의 가족 관계

```mermaid
flowchart TD
  be["BaseException"] --> ki["KeyboardInterrupt<br/>Ctrl+C"]
  be --> se["SystemExit<br/>sys.exit()"]
  be --> ex["Exception<br/>보통 잡는 오류는 모두 여기 아래"]
  ex --> ar["ArithmeticError<br/>ZeroDivisionError · OverflowError"]
  ex --> lk["LookupError<br/>IndexError · KeyError"]
  ex --> os["OSError<br/>FileNotFoundError · PermissionError"]
  ex --> va["ValueError<br/>UnicodeError · JSONDecodeError"]
  ex --> ty["TypeError"]
  ex --> nm["NameError<br/>UnboundLocalError"]
  ex --> im["ImportError<br/>ModuleNotFoundError"]
  ex --> rt["RuntimeError<br/>RecursionError · NotImplementedError"]
  ex --> sy["SyntaxError<br/>IndentationError · TabError"]
```

- `except LookupError:`는 `IndexError`와 `KeyError`를 함께 잡습니다. `except OSError:`는 파일 관련 오류를 모두 잡습니다.
- `json.JSONDecodeError`와 `UnicodeDecodeError`는 `ValueError`의 자식이라 `except ValueError:`로도 잡힙니다.
- `KeyboardInterrupt`와 `SystemExit`는 `Exception` 아래가 **아닙니다.** 그래서 `except Exception:`은 Ctrl+C를 막지 않습니다. 맨 `except:`는 이것까지 잡아 버리므로 쓰지 않습니다([파이썬다운 코드](./01-pythonic) 참고).

### "Did you mean ...?" 제안

3.10부터 파이썬은 오타로 보이는 이름에 비슷한 이름을 제안하고, 3.12·3.13에서 제안 종류가 늘었습니다.

| 메시지 꼬리 | 언제 | 버전 |
|---|---|---|
| `Did you mean: 'price'?` | 변수·속성 이름 오타 | 3.10+ |
| `Did you forget to import 'math'?` | 표준 라이브러리 모듈 이름을 import 없이 씀 | 3.12+ |
| `Did you mean 'maxsplit'?` | 키워드 인수 이름 오타 | 3.13+ |
| `consider renaming '...random.py' ...` | 내 파일 이름이 표준 라이브러리 모듈과 같음 | 3.13+ |
| `Did you mean 'while'?` | 키워드(예약어) 오타 | 3.14+ |

제안은 **비슷한 글자를 기계적으로 찾은 것**이라 틀릴 때도 있습니다. [성능 레슨](./02-performance)에서 본 것처럼 내 변수 `numbers`를 못 찾았을 때 "표준 라이브러리 `numbers`를 import하라"고 엉뚱하게 제안하기도 합니다. 힌트로만 쓰고 원인은 직접 확인하세요.

### 오류 한눈에 찾기

| 오류 이름 | 한 줄 뜻 | 가장 흔한 원인 |
|---|---|---|
| `SyntaxError` | 문법이 틀림(실행 전) | 콜론·괄호·따옴표·쉼표 빠짐 |
| `IndentationError` | 들여쓰기가 틀림 | 블록 들여쓰기 누락, 칸 수 불일치 |
| `TabError` | 탭과 스페이스 섞임 | 다른 편집기에서 복사한 코드 |
| `NameError` | 그런 이름이 없음 | 오타, import 누락, 따옴표 빠진 문자열 |
| `UnboundLocalError` | 지역 변수에 값이 아직 없음 | 함수 안에서 전역 변수를 고침 |
| `TypeError` | 그 타입으로는 그 연산을 못 함 | 문자열+숫자, 인수 개수, `None` |
| `ValueError` | 타입은 맞는데 값이 이상함 | `int("abc")`, 언패킹 개수 |
| `IndexError` | 인덱스가 범위 밖 | 길이 = 마지막 인덱스 + 1 |
| `KeyError` | 딕셔너리에 그 키가 없음 | 오타, 데이터에 키 없음 |
| `AttributeError` | 그 객체에 그 속성·메서드가 없음 | `None`, 오타, 다른 언어 메서드 이름 |
| `ZeroDivisionError` | 0으로 나눔 | 빈 목록의 평균 |
| `FileNotFoundError` | 파일이 없음 | 현재 폴더(작업 디렉터리) 착각 |
| `PermissionError` | 권한이 없음 | 엑셀에서 연 파일, 폴더를 파일로 열기 |
| `UnicodeDecodeError` | 바이트를 글자로 못 바꿈 | CP949 파일을 UTF-8로 읽음 |
| `UnicodeEncodeError` | 글자를 바이트로 못 바꿈 | CP949 콘솔·파일에 이모지 출력 |
| `ModuleNotFoundError` | 모듈을 못 찾음 | 설치 안 함, 다른 가상 환경 |
| `ImportError` | 모듈은 있는데 그 이름이 없음 | 오타, 순환 import |
| `RecursionError` | 재귀가 너무 깊음 | 종료 조건 없음 |
| `StopIteration` | 이터레이터가 끝남 | 빈 이터레이터에 `next()` |
| `AssertionError` | `assert` 조건이 거짓 | 가정이 깨짐 |
| `OverflowError` | 숫자가 너무 큼 | 실수 거듭제곱, `math.exp` |
| `KeyboardInterrupt` | Ctrl+C로 중단 | 무한 반복 |
| `JSONDecodeError` | JSON 문법이 아님 | 작은따옴표, 빈 응답 |
| `RuntimeError` | 실행 중 상태 문제 | 순회 중 딕셔너리 크기 변경 |

이제 종류별로 하나씩 봅니다.

---

### 1. SyntaxError: 문법 오류

`SyntaxError`는 파이썬이 코드를 **읽는 단계**에서 내는 오류입니다. 파일 전체를 읽은 뒤 실행하므로, 한 군데라도 문법이 틀리면 첫 줄도 실행되지 않습니다. `^` 표시는 파이썬이 "여기서 이상하다고 깨달은 곳"이라 **실제 실수는 그 앞(또는 앞줄)**에 있는 경우가 많습니다.

#### SyntaxError: expected ':'

```python
# menu.py
price = 4500
if price > 4000
    print("비쌉니다")
```

```text
  File "C:\py-practice\menu.py", line 2
    if price > 4000
                   ^
SyntaxError: expected ':'
```

- **뜻:** 여기에 콜론(`:`)이 와야 합니다.
- **흔한 원인:** `if`·`elif`·`else`·`for`·`while`·`def`·`class`·`try`·`except`·`with` 줄 끝의 콜론을 빠뜨림.
- **해결:** 줄 끝에 `:`를 붙입니다.

#### SyntaxError: '(' was never closed

```python
# order.py
total = (4500 + 5000
print(total)
```

```text
  File "C:\py-practice\order.py", line 1
    total = (4500 + 5000
            ^
SyntaxError: '(' was never closed
```

- **뜻:** 연 괄호를 닫지 않았습니다. `[`·`{`도 같은 형식으로 나옵니다.
- **흔한 원인:** 여러 줄에 걸친 함수 호출·리스트에서 닫는 괄호를 빠뜨림.
- **해결:** `^`가 가리키는 여는 괄호의 짝을 찾아 닫습니다. VS Code는 짝이 맞는 괄호를 같은 색으로 칠해 주므로 색을 따라가면 찾기 쉽습니다.

#### SyntaxError: unterminated string literal

```python
# greet.py
name = "김하나
print(name)
```

```text
  File "C:\py-practice\greet.py", line 1
    name = "김하나
           ^
SyntaxError: unterminated string literal (detected at line 1)
```

- **뜻:** 문자열 리터럴(따옴표로 쓴 글자)이 끝나지 않았습니다.
- **흔한 원인:** 닫는 따옴표 누락, 여는 따옴표와 닫는 따옴표 종류가 다름(`"...'`), 문자열 안에 같은 따옴표를 씀(`"그가 "안녕"이라고"`).
- **해결:** 따옴표 짝을 맞춥니다. 안에 따옴표가 필요하면 바깥과 다른 종류를 쓰거나(`'그가 "안녕"이라고'`) 역슬래시로 이스케이프합니다. 여러 줄 문자열은 따옴표 세 개(`"""`)를 씁니다.

#### SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?

```python
# check.py
stock = 3
if stock = 0:
    print("품절")
```

```text
  File "C:\py-practice\check.py", line 2
    if stock = 0:
       ^^^^^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

- **뜻:** 조건 자리에 대입(`=`)을 썼습니다.
- **흔한 원인:** 비교 `==`를 `=`로 씀.
- **해결:** `if stock == 0:`. 바다코끼리 연산자 `:=`는 대입과 비교를 함께 하고 싶을 때만 씁니다([버전별 새 기능](./04-version-features)).

#### SyntaxError: invalid syntax. Perhaps you forgot a comma?

```python
# list.py
menu = ["아메리카노" "라테", "모카"]
print(menu)
prices = {"아메리카노": 4500 "라테": 5000}
```

```text
  File "C:\py-practice\list.py", line 3
    prices = {"아메리카노": 4500 "라테": 5000}
                       ^^^^^^^^^
SyntaxError: invalid syntax. Perhaps you forgot a comma?
```

- **뜻:** 값과 값 사이에 쉼표가 빠진 것 같습니다.
- **흔한 원인:** 리스트·딕셔너리·함수 인수 사이 쉼표 누락.
- **주의:** 1번 줄도 쉼표가 빠졌지만 오류가 나지 않았습니다. 문자열 두 개를 나란히 쓰면 **하나로 이어 붙이는 문법**이 있어서 `["아메리카노라테", "모카"]`가 됩니다. 이런 실수는 오류 없이 데이터가 틀어지니 특히 조심합니다.
- **해결:** 빠진 쉼표를 넣습니다.

#### SyntaxError: invalid syntax (예약어를 이름으로 씀)

```python
# kw.py
class = "1반"
```

```text
  File "C:\py-practice\kw.py", line 1
    class = "1반"
          ^
SyntaxError: invalid syntax
```

- **뜻:** 문법에 맞지 않습니다. 아무 힌트가 없는 가장 막연한 메시지입니다.
- **흔한 원인:** `class`, `def`, `if`, `for`, `in`, `is`, `not`, `and`, `or`, `lambda`, `pass`, `import`, `from`, `return`, `global`, `None`, `True`, `False` 같은 **예약어**(keyword, 파이썬이 문법용으로 정해 둔 단어)를 변수 이름으로 씀. 그 밖에 키워드 오타(`whille`), 다른 언어 문법(`x++`, `&&`)도 이 메시지가 납니다.
- **해결:** `class_name`, `klass`처럼 다른 이름을 씁니다. 예약어 목록은 `import keyword; print(keyword.kwlist)`로 볼 수 있습니다.
- **3.14+:** 키워드 오타에는 `SyntaxError: invalid syntax. Did you mean 'while'?`처럼 제안이 붙습니다(3.14.10에서 `whille True:`로 확인).

#### SyntaxError: Missing parentheses in call to 'print'

```python
# p2.py
print "안녕하세요"
```

```text
  File "C:\py-practice\p2.py", line 1
    print "안녕하세요"
    ^^^^^^^^^^^^^
SyntaxError: Missing parentheses in call to 'print'. Did you mean print(...)?
```

- **뜻:** `print` 호출에 괄호가 없습니다.
- **흔한 원인:** 오래된 Python 2 예제를 복사함. Python 2는 2020년에 지원이 끝났습니다.
- **해결:** `print("안녕하세요")`. 예제가 Python 2용이라면 다른 최신 자료를 찾는 것이 좋습니다.

#### SyntaxError: invalid character '）' (U+FF09)

```python
# fw.py
print("합계"）
```

```text
  File "C:\py-practice\fw.py", line 1
    print("합계"）
              ^
SyntaxError: invalid character '）' (U+FF09)
```

- **뜻:** 파이썬 문법에 쓸 수 없는 글자가 있습니다. `U+FF09`는 **전각 닫는 괄호**입니다.
- **흔한 원인:** 한글 입력 상태에서 괄호·쉼표·따옴표를 입력함(`（`, `，`, `“`), 워드·메신저·웹 페이지에서 복사한 "둥근 따옴표"(`“ ”`, `‘ ’`).
- **해결:** 영문 입력 상태로 바꿔 다시 칩니다. 메시지의 `U+XXXX` 코드로 어떤 글자인지 검색할 수 있습니다.

#### SyntaxError: invalid syntax (else 뒤의 elif)

```python
# el.py
x = 1
if x > 0:
    print("양수")
else:
    print("0 이하")
elif x == 0:
    print("0")
```

```text
  File "C:\py-practice\el.py", line 6
    elif x == 0:
    ^^^^
SyntaxError: invalid syntax
```

- **뜻:** `else` 다음에는 `elif`가 올 수 없습니다.
- **해결:** `elif`를 `else`보다 위로 옮깁니다. 순서는 언제나 `if` → `elif`(여러 개) → `else`(마지막 하나)입니다.
- **3.14+:** `SyntaxError: 'elif' block follows an 'else' block`이라는 더 친절한 메시지가 나옵니다(3.14.10에서 확인).

#### SyntaxError: f-string: expecting '}'

```python
# fs.py
name = "김하나"
print(f"이름: {name")
```

```text
  File "C:\py-practice\fs.py", line 2
    print(f"이름: {name")
                     ^
SyntaxError: f-string: expecting '}'
```

- **뜻:** f-string 안에서 연 중괄호를 닫지 않았습니다.
- **해결:** `f"이름: {name}"`. 중괄호 글자 자체를 출력하려면 중괄호를 두 번 겹쳐 씁니다.

#### SyntaxError: expected 'except' or 'finally' block

```python
# tr.py
try:
    x = 1
print(x)
```

```text
  File "C:\py-practice\tr.py", line 3
    print(x)
    ^^^^^
SyntaxError: expected 'except' or 'finally' block
```

- **뜻:** `try` 다음에 `except`나 `finally`가 와야 합니다.
- **흔한 원인:** `except`를 깜빡함, 또는 `except`의 들여쓰기가 `try`와 맞지 않음.
- **해결:** `try`와 같은 들여쓰기로 `except 예외이름:` 블록을 씁니다.

#### SyntaxError: parameter without a default follows parameter with a default

```python
# do.py
def order(size="M", menu):
    pass
```

```text
  File "C:\py-practice\do.py", line 1
    def order(size="M", menu):
                        ^^^^
SyntaxError: parameter without a default follows parameter with a default
```

- **뜻:** 기본값 없는 매개변수가 기본값 있는 매개변수 뒤에 올 수 없습니다(예전 버전에서는 `non-default argument follows default argument`라는 문구였습니다).
- **해결:** 기본값 없는 것을 앞으로: `def order(menu, size="M"):`.

#### SyntaxError: positional argument follows keyword argument

```python
# pk.py
print(sep="-", "a", "b")
```

```text
  File "C:\py-practice\pk.py", line 1
    print(sep="-", "a", "b")
                           ^
SyntaxError: positional argument follows keyword argument
```

- **뜻:** 함수를 **부를 때** 키워드 인수(`이름=값`) 뒤에 위치 인수가 올 수 없습니다.
- **해결:** `print("a", "b", sep="-")`.

#### SyntaxError: multiple exception types must be parenthesized

```python
# exc_multi.py
try:
    pass
except ValueError, TypeError:
    pass
```

```text
  File "C:\py-practice\exc_multi.py", line 3
    except ValueError, TypeError:
           ^^^^^^^^^^^^^^^^^^^^^
SyntaxError: multiple exception types must be parenthesized
```

- **뜻:** 예외 여러 개는 괄호로 묶어야 합니다.
- **해결:** `except (ValueError, TypeError):`.
- **3.14+:** PEP 758로 `as` 없이 쓸 때는 괄호 없이 `except ValueError, TypeError:`도 허용됩니다. 3.13 이하와 함께 쓸 코드라면 괄호를 씁니다.

---

### 2. IndentationError · TabError: 들여쓰기 오류

파이썬은 들여쓰기로 블록을 구분합니다. 한 단계는 **스페이스 4칸**이 표준입니다(PEP 8).

#### IndentationError: expected an indented block after 'for' statement

```python
# ind1.py
for i in range(3):
print(i)
```

```text
  File "C:\py-practice\ind1.py", line 2
    print(i)
    ^^^^^
IndentationError: expected an indented block after 'for' statement on line 1
```

- **뜻:** 1번 줄 `for` 다음에 들여쓴 블록이 와야 합니다.
- **해결:** 블록을 4칸 들여씁니다. 아직 내용을 정하지 않았다면 `pass`를 씁니다.

#### IndentationError: unexpected indent

```python
# ind2.py
price = 4500
    print(price)
```

```text
  File "C:\py-practice\ind2.py", line 2
    print(price)
IndentationError: unexpected indent
```

- **뜻:** 들여쓸 이유가 없는 곳이 들여써졌습니다.
- **흔한 원인:** 코드를 복사해 붙여 넣으며 앞에 공백이 딸려 옴. REPL에 여러 줄을 붙여 넣을 때 자주 납니다.
- **해결:** 앞 공백을 지웁니다. VS Code에서 여러 줄을 선택하고 Shift+Tab을 누르면 한 단계씩 내어쓰기 됩니다.

#### IndentationError: unindent does not match any outer indentation level

```python
# ind3.py
def total():
        a = 1
    return a
```

```text
  File "C:\py-practice\ind3.py", line 3
    return a
            ^
IndentationError: unindent does not match any outer indentation level
```

- **뜻:** 내어쓴 위치가 바깥 어느 블록과도 맞지 않습니다. 2번 줄은 8칸, 3번 줄은 4칸이라 짝이 없습니다.
- **해결:** 같은 블록의 줄은 같은 칸 수로 맞춥니다. VS Code 오른쪽 아래 상태 표시줄의 "공백: 4"를 확인하세요.

#### TabError: inconsistent use of tabs and spaces in indentation

```python
# tab.py
if True:
    print("스페이스")
	print("탭")
```

```text
  File "C:\py-practice\tab.py", line 3
    	print("탭")
    ^
TabError: inconsistent use of tabs and spaces in indentation
```

- **뜻:** 한 블록 안에서 탭과 스페이스를 섞었습니다. 화면에서는 똑같아 보여 찾기 어렵습니다.
- **흔한 원인:** 다른 편집기·웹 페이지에서 복사한 코드.
- **해결:** VS Code에서 명령 팔레트(Ctrl+Shift+P) → "Convert Indentation to Spaces"를 실행합니다. 공백 문자를 보이게 하려면 "View: Toggle Render Whitespace"를 켭니다.

---

### 3. NameError · UnboundLocalError: 이름 오류

#### NameError: name 'prcie' is not defined. Did you mean: 'price'?

```python
# name1.py
price = 4500
print(prcie)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\name1.py", line 2, in <module>
    print(prcie)
          ^^^^^
NameError: name 'prcie' is not defined. Did you mean: 'price'?
```

- **뜻:** `prcie`라는 이름이 정의되지 않았습니다. 비슷한 `price`가 있다고 제안합니다.
- **흔한 원인:** 오타, 대소문자 차이(`Price`와 `price`는 다른 이름), 변수를 만들기 **전에** 사용, 다른 함수 안에서 만든 지역 변수를 바깥에서 사용.
- **해결:** 이름을 맞춥니다. 변수를 쓰는 줄이 만드는 줄보다 아래인지 확인합니다.

#### NameError: name 'math' is not defined. Did you forget to import 'math'?

```python
# name2.py
print(math.sqrt(16))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\name2.py", line 1, in <module>
    print(math.sqrt(16))
          ^^^^
NameError: name 'math' is not defined. Did you forget to import 'math'?
```

- **뜻:** `math`를 import하지 않았습니다(3.12+ 제안).
- **해결:** 파일 맨 위에 `import math`. REPL에서 실행하던 코드를 파일로 옮길 때 import를 빠뜨리기 쉽습니다.

#### NameError: name '김하나' is not defined

```python
# name3.py
print(김하나)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\name3.py", line 1, in <module>
    print(김하나)
          ^^^^^^
NameError: name '김하나' is not defined
```

- **뜻:** `김하나`라는 **변수**를 찾았지만 없습니다.
- **흔한 원인:** 문자열에 따옴표를 빠뜨림. 파이썬은 한글도 변수 이름으로 쓸 수 있어서 따옴표 없는 한글을 변수로 읽습니다.
- **해결:** `print("김하나")`.

#### UnboundLocalError: cannot access local variable 'count' where it is not associated with a value

```python
# ub.py
count = 0

def add_one():
    count += 1

add_one()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\ub.py", line 6, in <module>
    add_one()
    ~~~~~~~^^
  File "C:\py-practice\ub.py", line 4, in add_one
    count += 1
    ^^^^^
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

- **뜻:** 지역 변수 `count`에 아직 값이 없는데 읽으려 했습니다. (3.11 이전에는 `local variable 'count' referenced before assignment`라는 문구였습니다.)
- **원인:** 함수 안에서 어떤 이름에 **대입**(`=`, `+=`)하면 파이썬은 그 이름을 함수 전체에서 지역 변수로 봅니다. `count += 1`은 "지역 `count`를 읽어서 1을 더해라"인데 지역 `count`는 아직 없습니다.
- **해결:** 값을 인수로 받고 반환하는 방식이 가장 좋습니다(`def add_one(count): return count + 1`). 꼭 전역 변수를 고쳐야 한다면 함수 첫 줄에 `global count`. 자세한 내용은 [스코프](../part2-flow/07-scope)를 보세요.

---

### 4. TypeError: 타입 오류

"이 타입의 값으로는 이 일을 할 수 없다"는 뜻입니다. 메시지에 **어떤 타입**이 문제인지 따옴표로 적혀 있으니 그 부분을 먼저 봅니다.

#### TypeError: can only concatenate str (not "int") to str

```python
# t1.py
age = 20
print("나이: " + age)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t1.py", line 2, in <module>
    print("나이: " + age)
          ~~~~~~~~~^~~~~
TypeError: can only concatenate str (not "int") to str
```

- **뜻:** 문자열에는 문자열만 이어 붙일 수 있는데 `int`가 왔습니다.
- **해결:** f-string으로 `print(f"나이: {age}")`, 또는 `str(age)`로 바꿔 붙입니다.

#### TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'

```python
# t10.py
print(None + 1)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t10.py", line 1, in <module>
    print(None + 1)
          ~~~~~^~~
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

- **뜻:** 두 값의 타입 조합으로는 `+`를 할 수 없습니다.
- **흔한 원인:** `None`이 섞임. 대부분 **`return`을 빠뜨린 함수**의 결과를 계산에 썼거나, `dict.get()`이 `None`을 돌려준 경우입니다. 문자열 숫자(`"5" + 1`)도 비슷한 메시지가 납니다.
- **해결:** 값이 어디서 왔는지 거슬러 올라가 `None`이 된 이유를 찾습니다. `print(repr(값))`로 확인하면 빠릅니다.

#### TypeError: add() missing 1 required positional argument: 'b'

```python
# t2.py
def add(a, b):
    return a + b

print(add(1))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t2.py", line 4, in <module>
    print(add(1))
          ~~~^^^
TypeError: add() missing 1 required positional argument: 'b'
```

- **뜻:** 꼭 필요한 인수 `b`를 넘기지 않았습니다.
- **해결:** 인수를 모두 넘기거나, 생략 가능하게 하려면 기본값을 줍니다(`def add(a, b=0):`).

#### TypeError: add() takes 2 positional arguments but 3 were given

```python
# t3.py
def add(a, b):
    return a + b

print(add(1, 2, 3))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t3.py", line 4, in <module>
    print(add(1, 2, 3))
          ~~~^^^^^^^^^
TypeError: add() takes 2 positional arguments but 3 were given
```

- **뜻:** 2개를 받는 함수에 3개를 넘겼습니다.
- **해결:** 인수 개수를 맞춥니다. 개수가 정해지지 않았다면 `*args`([인수 심화](../part2-flow/06-arguments)).

#### TypeError: Cafe.open() takes 0 positional arguments but 1 was given

```python
# ns.py
class Cafe:
    def open():
        print("영업 시작")

Cafe().open()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\ns.py", line 5, in <module>
    Cafe().open()
    ~~~~~~~~~~~^^
TypeError: Cafe.open() takes 0 positional arguments but 1 was given
```

- **뜻:** 인수를 하나도 넘기지 않았는데 "1개를 받았다"고 합니다.
- **원인:** 메서드에 `self`를 빠뜨렸습니다. `객체.메서드()`로 부르면 파이썬이 객체 자신을 첫 인수로 **자동으로** 넘깁니다.
- **해결:** `def open(self):`. [클래스와 인스턴스](../part6-oop/01-class-basics) 참고.

#### TypeError: split() got an unexpected keyword argument 'max_split'. Did you mean 'maxsplit'?

```python
# t9.py
print("a b c".split(max_split=1))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t9.py", line 1, in <module>
    print("a b c".split(max_split=1))
          ~~~~~~~~~~~~~^^^^^^^^^^^^^
TypeError: split() got an unexpected keyword argument 'max_split'. Did you mean 'maxsplit'?
```

- **뜻:** 그런 이름의 키워드 인수는 없습니다. 3.13부터 비슷한 이름을 제안합니다.
- **해결:** 정확한 이름을 씁니다. `help(str.split)`로 매개변수 이름을 확인할 수 있습니다.

#### TypeError: 'int' object is not callable

```python
# t4.py
sum = 0
for n in [1, 2, 3]:
    sum += n
print(sum([4, 5]))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t4.py", line 4, in <module>
    print(sum([4, 5]))
          ~~~^^^^^^^^
TypeError: 'int' object is not callable
```

- **뜻:** 정수는 함수처럼 부를 수(call) 없습니다.
- **흔한 원인:** 내장 함수 이름(`sum`, `list`, `str`, `max`, `input`)에 값을 넣어 덮어씀. 또는 곱셈 기호를 빠뜨림(`2(3 + 4)`는 `2 * (3 + 4)`가 아님).
- **해결:** 변수 이름을 바꿉니다(`total`). 같은 패턴으로 `'str' object is not callable`, `'list' object is not callable`도 납니다.

#### TypeError: 'int' object is not subscriptable

```python
# t5.py
count = 10
print(count[0])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t5.py", line 2, in <module>
    print(count[0])
          ~~~~~^^^
TypeError: 'int' object is not subscriptable
```

- **뜻:** 정수에는 대괄호 인덱싱(`[0]`)을 쓸 수 없습니다.
- **흔한 원인:** 리스트라고 생각한 변수가 사실은 숫자(또는 `None`)임. 함수 이름 뒤에 괄호 대신 대괄호를 씀(`len[x]`).
- **해결:** `print(type(count))`로 실제 타입을 확인합니다. 숫자의 첫 자리가 필요하면 `str(count)[0]`.

#### TypeError: 'NoneType' object is not subscriptable

```python
# sort_menu.py
menu = ["모카", "아메리카노", "라테"]
menu = menu.sort()
print(menu[0])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\sort_menu.py", line 3, in <module>
    print(menu[0])
          ~~~~^^^
TypeError: 'NoneType' object is not subscriptable
```

- **뜻:** `None`에 인덱싱을 했습니다.
- **원인:** `list.sort()`, `list.append()`, `list.reverse()`, `dict.update()`처럼 **원본을 고치는 메서드는 `None`을 돌려줍니다.** 그 결과를 다시 변수에 넣어 원래 리스트를 잃어버렸습니다.
- **해결:** `menu.sort()`만 쓰거나, 새 리스트가 필요하면 `menu = sorted(menu)`.

#### TypeError: 'NoneType' object is not iterable

```python
# t7.py
def load():
    items = ["a", "b"]

for x in load():
    print(x)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t7.py", line 4, in <module>
    for x in load():
             ~~~~^^
TypeError: 'NoneType' object is not iterable
```

- **뜻:** `None`은 반복할 수 없습니다.
- **원인:** 함수에 `return`이 없으면 `None`을 돌려줍니다.
- **해결:** `return items`를 추가합니다. 같은 원인으로 `cannot unpack non-iterable NoneType object`(언패킹할 때)도 납니다.

#### TypeError: unhashable type: 'list'

```python
# t6.py
seen = {}
key = ["김하나", "이두리"]
seen[key] = 1
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t6.py", line 3, in <module>
    seen[key] = 1
    ~~~~^^^^^
TypeError: unhashable type: 'list'
```

- **뜻:** 리스트는 해시할 수 없어 딕셔너리 키나 집합 원소가 될 수 없습니다.
- **해결:** 튜플로 바꿉니다(`seen[tuple(key)] = 1`). 딕셔너리를 집합에 넣으려 할 때도 같은 오류가 납니다.
- **3.14+:** `TypeError: cannot use 'list' as a dict key (unhashable type: 'list')`처럼 어디에 쓰려 했는지까지 알려 줍니다(3.14.10에서 확인).

#### TypeError: 'str' object does not support item assignment

```python
# t8.py
word = "hello"
word[0] = "H"
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t8.py", line 2, in <module>
    word[0] = "H"
    ~~~~^^^
TypeError: 'str' object does not support item assignment
```

- **뜻:** 문자열은 바꿀 수 없는(immutable) 값이라 한 글자만 고칠 수 없습니다. 튜플도 같습니다.
- **해결:** 새 문자열을 만듭니다: `word = "H" + word[1:]` 또는 `word.capitalize()`, `word.replace(...)`.

#### `TypeError: '<' not supported between instances of 'str' and 'int'`

```python
# t11.py
print(sorted([3, "1", 2]))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\t11.py", line 1, in <module>
    print(sorted([3, "1", 2]))
          ~~~~~~^^^^^^^^^^^^^
TypeError: '<' not supported between instances of 'str' and 'int'
```

- **뜻:** 문자열과 정수는 크기를 비교할 수 없습니다. 정렬·`max`·`min`은 내부에서 비교를 합니다.
- **흔한 원인:** CSV·`input()`에서 읽은 숫자가 문자열인 채로 섞임. 값 중 일부가 `None`.
- **해결:** 타입을 통일합니다(`sorted(int(x) for x in data)`) 또는 `key=int`.

#### TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'

```python
# int_none.py
qty = None
print(int(qty))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\int_none.py", line 2, in <module>
    print(int(qty))
          ~~~^^^^^
TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'
```

- **뜻:** `int()`에 `None`을 넘겼습니다. (문자열 `"abc"`를 넘기면 `TypeError`가 아니라 `ValueError`입니다. 아래 참고.)
- **해결:** 값이 없을 때를 먼저 처리합니다(`int(qty) if qty is not None else 0`).

---

### 5. ValueError: 값 오류

타입은 맞지만 **값이 그 일에 알맞지 않을 때** 납니다.

#### ValueError: invalid literal for int() with base 10

```python
# v1.py
qty = int("세 개")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\v1.py", line 1, in <module>
    qty = int("세 개")
          ~~~^^^^^^^^^
ValueError: invalid literal for int() with base 10: '세 개'
```

```python
# v1b.py
print(int("3.5"))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\v1b.py", line 1, in <module>
    print(int("3.5"))
          ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: '3.5'
```

- **뜻:** 이 문자열은 10진 정수로 읽을 수 없습니다.
- **흔한 원인:** 사용자가 숫자가 아닌 것을 입력, 소수점 있는 문자열(`"3.5"`), 쉼표 있는 숫자(`"1,000"`), 빈 문자열(`""`).
- **해결:** 사용자 입력은 `try`/`except ValueError`로 감쌉니다. 소수는 `float("3.5")`, 쉼표는 `"1,000".replace(",", "")`. 앞뒤 공백은 `int()`가 알아서 무시합니다.

#### ValueError: too many values to unpack (expected 2)

```python
# v2.py
name, price = ("아메리카노", 4500, "HOT")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\v2.py", line 1, in <module>
    name, price = ("아메리카노", 4500, "HOT")
    ^^^^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

- **뜻:** 변수는 2개인데 값이 더 많습니다.
- **흔한 원인:** CSV 한 줄의 칸 수가 예상과 다름, 딕셔너리를 `for k, v in d:`로 돎(`.items()` 누락).
- **해결:** 변수 개수를 맞추거나 `name, price, *rest = ...`로 나머지를 받습니다.

#### ValueError: not enough values to unpack (expected 3, got 2)

```python
# v3.py
a, b, c = [1, 2]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\v3.py", line 1, in <module>
    a, b, c = [1, 2]
    ^^^^^^^
ValueError: not enough values to unpack (expected 3, got 2)
```

- **뜻:** 변수는 3개인데 값이 2개뿐입니다.
- **흔한 원인:** `line.split(",")` 결과의 칸이 부족한 줄(빈 줄, 마지막 줄).
- **해결:** 빈 줄을 건너뛰고(`if not line.strip(): continue`), 칸 수를 검사합니다.

#### ValueError: '모카' is not in list

```python
# v4.py
menu = ["아메리카노", "라테"]
print(menu.index("모카"))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\v4.py", line 2, in <module>
    print(menu.index("모카"))
          ~~~~~~~~~~^^^^^^^^
ValueError: '모카' is not in list
```

- **뜻:** 리스트에 그 값이 없어서 위치를 찾을 수 없습니다. `list.remove(값)`도 같은 오류를 냅니다.
- **해결:** `if "모카" in menu:`로 먼저 확인하거나 `try`/`except ValueError`.

#### ValueError: Exceeds the limit (4300 digits) for integer string conversion

```python
# o3.py
n = 10 ** 5000
print(str(n)[:10])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\o3.py", line 2, in <module>
    print(str(n)[:10])
          ~~~^^^
ValueError: Exceeds the limit (4300 digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit
```

- **뜻:** 4300자리가 넘는 정수를 문자열로 바꾸려 했습니다. 아주 큰 숫자 변환으로 서버를 느리게 만드는 공격을 막기 위해 3.11(및 일부 이전 버전의 보안 업데이트)부터 생긴 제한입니다.
- **해결:** 정말 필요하면 `sys.set_int_max_str_digits(0)`(제한 없음) 또는 원하는 자릿수로 늘립니다. 외부에서 받은 값을 다루는 프로그램이라면 제한을 풀지 않는 편이 안전합니다.

---

### 6. IndexError · KeyError: 찾기 오류

둘 다 `LookupError`의 자식입니다.

#### IndexError: list index out of range

```python
# i1.py
menu = ["아메리카노", "라테", "모카"]
print(menu[3])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\i1.py", line 2, in <module>
    print(menu[3])
          ~~~~^^^
IndexError: list index out of range
```

- **뜻:** 인덱스가 범위를 벗어났습니다. 원소가 3개면 인덱스는 0, 1, 2까지입니다.
- **흔한 원인:** 길이를 인덱스로 씀(`menu[len(menu)]`), `range(1, len(menu) + 1)`처럼 1부터 셈, 빈 리스트에 `[0]`.
- **해결:** 마지막 원소는 `menu[-1]`. 인덱스 대신 `for item in menu:`나 `enumerate`를 씁니다. 문자열·튜플은 `string index out of range`, `tuple index out of range`가 납니다.

#### IndexError: pop from empty list

```python
# i2.py
cart = []
cart.pop()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\i2.py", line 2, in <module>
    cart.pop()
    ~~~~~~~~^^
IndexError: pop from empty list
```

- **뜻:** 빈 리스트에서 꺼내려 했습니다.
- **해결:** `if cart:`로 비었는지 먼저 확인합니다.

#### KeyError: '모카'

```python
# k1.py
prices = {"아메리카노": 4500, "라테": 5000}
print(prices["모카"])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\k1.py", line 2, in <module>
    print(prices["모카"])
          ~~~~~~^^^^^^^^
KeyError: '모카'
```

- **뜻:** 딕셔너리에 `'모카'` 키가 없습니다. 메시지는 **없는 키 자체**만 보여 줍니다.
- **흔한 원인:** 오타, 대소문자·공백 차이(`"라테 "`), 숫자 키와 문자열 키 혼동(`1`과 `"1"`), JSON·API 응답에 그 필드가 없음.
- **해결:** `prices.get("모카")`(없으면 `None`), `prices.get("모카", 0)`(없으면 기본값), `if "모카" in prices:`. 키 목록은 `print(prices.keys())`로 확인합니다.

---

### 7. AttributeError: 속성 오류

#### AttributeError: 'NoneType' object has no attribute 'append'

```python
# a1.py
cart = ["라테"]
cart = cart.append("모카")
cart.append("아메리카노")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\a1.py", line 3, in <module>
    cart.append("아메리카노")
    ^^^^^^^^^^^
AttributeError: 'NoneType' object has no attribute 'append'
```

- **뜻:** `None`에는 `append`가 없습니다. 실무에서 **가장 자주 보는 오류 중 하나**입니다.
- **원인:** 변수가 `None`이 되었습니다. 대표적인 경우:
  - `cart = cart.append(...)`처럼 `None`을 돌려주는 메서드 결과를 대입(위 예).
  - `return`을 빠뜨린 함수의 결과.
  - `re.match()`가 일치하는 것을 못 찾아 `None`을 돌려줬는데 `.group()`을 부름.
  - `dict.get()`이 `None`을 돌려줌.
- **해결:** 메시지의 줄이 아니라 **그 변수에 마지막으로 값을 넣은 곳**을 찾아갑니다. `None`일 수 있는 값은 `if result is None:`으로 먼저 처리합니다.

#### AttributeError: 'str' object has no attribute 'uper'. Did you mean: 'upper'?

```python
# a2.py
name = "kim hana"
print(name.uper())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\a2.py", line 2, in <module>
    print(name.uper())
          ^^^^^^^^^
AttributeError: 'str' object has no attribute 'uper'. Did you mean: 'upper'?
```

- **뜻:** 문자열에 `uper`라는 메서드가 없습니다. 비슷한 `upper`를 제안합니다.
- **해결:** 이름을 고칩니다. 어떤 메서드가 있는지는 `dir("")`이나 `help(str)`로 봅니다.

#### AttributeError: 'list' object has no attribute 'push'

```python
# a3.py
cart = []
cart.push("라테")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\a3.py", line 2, in <module>
    cart.push("라테")
    ^^^^^^^^^
AttributeError: 'list' object has no attribute 'push'
```

- **뜻:** 리스트에 `push`가 없습니다. 글자가 많이 달라 3.13은 제안을 하지 못했습니다.
- **원인:** 다른 언어(JavaScript의 `push`, Java의 `add`, `length`)의 이름을 씀.
- **해결:** 파이썬 리스트는 `append`. 길이는 `len(cart)`. 3.14.10에서도 제안이 붙지 않았고, 3.15에서는 이런 다른 언어 메서드 이름에 `Did you mean '.append'?` 같은 제안이 붙도록 개선되었습니다(공식 What's New 기준).

#### AttributeError: module 'math' has no attribute 'squrt'. Did you mean: 'sqrt'?

```python
# a4.py
import math
print(math.squrt(16))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\a4.py", line 2, in <module>
    print(math.squrt(16))
          ^^^^^^^^^^
AttributeError: module 'math' has no attribute 'squrt'. Did you mean: 'sqrt'?
```

- **뜻:** `math` 모듈에 그런 이름이 없습니다.
- **해결:** 이름을 고칩니다. 철자가 맞는데도 이 오류가 나면 **다음 항목**(파일 이름 충돌)을 의심하세요.

#### AttributeError: module 'random' has no attribute 'randint' (consider renaming ...)

```python
# random.py
import random
print(random.randint(1, 6))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\random.py", line 1, in <module>
    import random
  File "C:\py-practice\random.py", line 2, in <module>
    print(random.randint(1, 6))
          ^^^^^^^^^^^^^^
AttributeError: module 'random' has no attribute 'randint' (consider renaming 'C:\py-practice\random.py' since it has the same name as the standard library module named 'random' and prevents importing that standard library module)
```

- **뜻:** 내 파일 이름이 `random.py`라서 `import random`이 표준 라이브러리 대신 **내 파일 자신**을 불러왔습니다. 3.13부터 이름을 바꾸라고 알려 줍니다.
- **흔한 원인:** 연습 파일 이름을 배우는 모듈 이름으로 지음(`random.py`, `json.py`, `csv.py`, `math.py`, `email.py`, `requests.py`, `pandas.py`).
- **해결:** 파일 이름을 `random_practice.py`처럼 바꾸고, 같은 폴더의 `__pycache__` 폴더에 남은 `random.*.pyc`도 지웁니다.

---

### 8. ZeroDivisionError · OverflowError: 계산 오류

#### ZeroDivisionError: division by zero

```python
# z1.py
total = 0
count = 0
print(total / count)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\z1.py", line 3, in <module>
    print(total / count)
          ~~~~~~^~~~~~~
ZeroDivisionError: division by zero
```

- **뜻:** 0으로 나눴습니다.
- **흔한 원인:** 빈 목록의 평균(`sum(xs) / len(xs)`), 주문이 0건인 날의 객단가.
- **해결:** `if count == 0:`이면 0이나 `None`을 돌려주는 등 업무 규칙을 정해 처리합니다. 나머지(`%`)와 몫(`//`)은 `integer modulo by zero`, `integer division or modulo by zero`처럼 문구가 조금 다릅니다.

```python
# z2.py
print(10 % 0)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\z2.py", line 1, in <module>
    print(10 % 0)
          ~~~^~~
ZeroDivisionError: integer modulo by zero
```

#### OverflowError: (34, 'Result too large')

```python
# o1.py
print(2.0 ** 10000)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\o1.py", line 1, in <module>
    print(2.0 ** 10000)
          ~~~~^^~~~~~~
OverflowError: (34, 'Result too large')
```

```python
# o2.py
import math
print(math.exp(1000))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\o2.py", line 2, in <module>
    print(math.exp(1000))
          ~~~~~~~~^^^^^^
OverflowError: math range error
```

- **뜻:** 실수(`float`)로 표현할 수 있는 범위(약 1.8 × 10의 308제곱)를 넘었습니다.
- **참고:** 정수(`int`)는 크기 제한이 없어서 `2 ** 10000`은 오류 없이 계산됩니다. 실수가 섞일 때만 납니다.
- **해결:** 정수로 계산하거나, 로그 스케일로 계산하거나, 아주 큰 정밀 계산이 필요하면 `decimal` 모듈을 씁니다.

---

### 9. 파일 · 인코딩 오류

#### FileNotFoundError: [Errno 2] No such file or directory

```python
# f1.py
with open("sales.csv", encoding="utf-8") as f:
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\f1.py", line 1, in <module>
    with open("sales.csv", encoding="utf-8") as f:
         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'sales.csv'
```

- **뜻:** 그 경로에 파일이 없습니다.
- **흔한 원인:** 상대 경로는 **스크립트가 있는 폴더가 아니라 현재 작업 폴더**(터미널의 현재 위치) 기준입니다. VS Code에서 실행 버튼을 누르면 작업 폴더가 프로젝트 폴더가 되어 차이가 생기기도 합니다. 그 밖에 확장자 숨김(`sales.csv.txt`), 오타.
- **해결:** `import os; print(os.getcwd())`로 현재 폴더를 확인합니다. 스크립트 기준 경로가 필요하면 `Path(__file__).parent / "sales.csv"`([pathlib](../part4-files-errors/04-pathlib)).

#### PermissionError: [Errno 13] Permission denied

```python
# pe.py
import os, stat
open("locked.txt", "w").close()
os.chmod("locked.txt", stat.S_IREAD)
try:
    open("locked.txt", "w")
finally:
    os.chmod("locked.txt", stat.S_IWRITE)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\pe.py", line 5, in <module>
    open("locked.txt", "w")
    ~~~~^^^^^^^^^^^^^^^^^^^
PermissionError: [Errno 13] Permission denied: 'locked.txt'
```

- **뜻:** 파일에 접근할 권한이 없습니다(이 예는 읽기 전용 파일에 쓰려 함).
- **흔한 원인(Windows):** **엑셀에서 열어 둔 파일**에 쓰려 함(가장 흔함), 읽기 전용 파일, `C:\Program Files` 같은 보호된 폴더에 쓰기, 백신이 파일을 잡고 있음.
- **해결:** 엑셀 등에서 파일을 닫습니다. 내 사용자 폴더 안에서 작업합니다. 관리자 권한으로 실행하는 것은 마지막 수단이고, 원인을 먼저 찾습니다.

폴더를 파일처럼 열어도 Windows에서는 같은 오류가 납니다.

```python
# f2.py
import os
os.makedirs("data", exist_ok=True)
open("data")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\f2.py", line 3, in <module>
    open("data")
    ~~~~^^^^^^^^
PermissionError: [Errno 13] Permission denied: 'data'
```

macOS·Linux에서는 이 경우 `IsADirectoryError`가 납니다(이 위키에서는 Windows에서만 실행해 확인했습니다). 경로가 파일인지 `Path("data").is_file()`로 확인하세요.

#### UnicodeDecodeError: 'utf-8' codec can't decode byte 0xbe

```python
# u1.py
with open("menu_cp949.txt", "w", encoding="cp949") as f:
    f.write("아메리카노,4500\n")

with open("menu_cp949.txt", encoding="utf-8") as f:
    print(f.read())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\u1.py", line 5, in <module>
    print(f.read())
          ~~~~~~^^
  File "<frozen codecs>", line 325, in decode
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xbe in position 0: invalid start byte
```

- **뜻:** 파일의 바이트를 UTF-8 규칙으로 글자로 바꿀 수 없습니다.
- **원인:** 파일이 **CP949(EUC-KR 확장)**로 저장되어 있는데 UTF-8로 읽었습니다. 한국어 Windows의 오래된 프로그램, 엑셀의 "CSV(쉼표로 분리)" 저장, 공공 데이터 파일에서 흔합니다. 반대로 `encoding`을 생략해 CP949로 UTF-8 파일을 읽으면 `'cp949' codec can't decode byte ...: illegal multibyte sequence`가 납니다.
- **해결:** 파일의 실제 인코딩으로 읽습니다(`encoding="cp949"`). 엑셀이 저장한 UTF-8 CSV는 앞에 BOM이 붙으니 `encoding="utf-8-sig"`. 인코딩을 모르면 VS Code 오른쪽 아래의 인코딩 표시를 보거나 "Reopen with Encoding"으로 확인합니다. [파일 읽기 · 쓰기](../part4-files-errors/03-file-io)와 [CSV](../part4-files-errors/05-csv) 참고.

#### UnicodeEncodeError: 'cp949' codec can't encode character

```python
# emoji.py
print("주문 완료 \u2615")
```

```powershell
python emoji.py > out.txt
```

```text
Traceback (most recent call last):
  File "C:\py-practice\emoji.py", line 1, in <module>
    print("주문 완료 \u2615")
    ~~~~~^^^^^^^^^^^^^^^^^^^^
UnicodeEncodeError: 'cp949' codec can't encode character '\u2615' in position 6: illegal multibyte sequence
```

- **뜻:** 글자를 CP949 바이트로 바꿀 수 없습니다. `\u2615`는 커피잔 이모지입니다. CP949에는 이모지가 없습니다.
- **원인:** 한국어 Windows에서 Python 3.13 이하는 출력을 **파일로 돌리거나(`>`) 다른 프로그램으로 넘길 때** 시스템 인코딩(CP949)을 씁니다. `open()`에 `encoding`을 생략하고 파일에 쓸 때도 같습니다.
- **해결:**
  - 파일에 쓸 때는 언제나 `encoding="utf-8"`을 적습니다.
  - 출력 리디렉션은 UTF-8 모드로 실행합니다: `python -X utf8 emoji.py > out.txt`, 또는 환경 변수 `PYTHONUTF8=1`.
  - **3.15부터는 UTF-8 모드가 기본**입니다(PEP 686). 예전 동작이 필요하면 `PYTHONUTF8=0`으로 끕니다.

```python
# u2.py
print("한빛 카페".encode("ascii"))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\u2.py", line 1, in <module>
    print("한빛 카페".encode("ascii"))
          ~~~~~~~~~~~~~~~~~~^^^^^^^^^
UnicodeEncodeError: 'ascii' codec can't encode characters in position 0-1: ordinal not in range(128)
```

ASCII(영문·숫자·기호 128자)로 한글을 바꾸려 해도 같은 종류의 오류가 납니다. 오래된 라이브러리나 이메일 헤더를 다룰 때 볼 수 있습니다. UTF-8을 쓰세요.

---

### 10. import 오류

#### ModuleNotFoundError: No module named 'pandass'

```python
# m1.py
import pandass
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m1.py", line 1, in <module>
    import pandass
ModuleNotFoundError: No module named 'pandass'
```

- **뜻:** 그 이름의 모듈을 찾지 못했습니다.
- **흔한 원인:**
  1. 이름 오타(위 예).
  2. **설치하지 않음.** 외부 패키지는 `pip install`로 설치해야 합니다.
  3. **설치한 파이썬과 실행한 파이썬이 다름.** 가상 환경을 활성화하지 않고 실행했거나, VS Code가 다른 인터프리터를 고름. 가장 헷갈리는 원인입니다.
  4. 설치 이름과 import 이름이 다름: `pip install beautifulsoup4` → `import bs4`, `pip install pillow` → `import PIL`, `pip install python-dotenv` → `import dotenv`, `pip install scikit-learn` → `import sklearn`.
- **해결:** `python -m pip install 패키지`처럼 **실행할 파이썬으로 pip를 부르면** 3번 문제를 피할 수 있습니다. 어떤 파이썬인지는 `python -c "import sys; print(sys.executable)"`로 확인합니다. [pip와 가상 환경](../part5-modules/06-pip-venv) 참고.

#### ImportError: cannot import name 'sqroot' from 'math'

```python
# m3.py
from math import sqroot
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m3.py", line 1, in <module>
    from math import sqroot
ImportError: cannot import name 'sqroot' from 'math' (unknown location). Did you mean: 'sqrt'?
```

- **뜻:** 모듈은 찾았지만 그 안에 그 이름이 없습니다.
- **흔한 원인:** 오타, 라이브러리 버전에 따라 없어지거나 옮겨진 이름, 그리고 다음 항목인 **순환 import**.
- **해결:** 이름과 라이브러리 버전(`pip show 패키지`)을 확인합니다.

#### ImportError: cannot import name 'hello' from partially initialized module (순환 import)

```python
# shop/a.py
from shop import b

def hello():
    return "안녕하세요"
```

```python
# shop/b.py
from shop.a import hello
```

```python
# main.py
import shop.a
```

```text
Traceback (most recent call last):
  File "C:\py-practice\main.py", line 1, in <module>
    import shop.a
  File "C:\py-practice\shop\a.py", line 1, in <module>
    from shop import b
  File "C:\py-practice\shop\b.py", line 1, in <module>
    from shop.a import hello
ImportError: cannot import name 'hello' from partially initialized module 'shop.a' (most likely due to a circular import) (C:\py-practice\shop\a.py)
```

(`shop` 폴더에는 빈 `__init__.py`가 있습니다.)

```mermaid
flowchart LR
  m["main.py"] -->|"import"| a["shop/a.py<br/>1번 줄 실행 중<br/>hello는 아직 없음"]
  a -->|"from shop import b"| b["shop/b.py"]
  b -->|"from shop.a import hello"| a
```

- **뜻:** `a`가 다 읽히기 전(partially initialized, 초기화 중)에 `b`가 `a`의 `hello`를 가져가려 했습니다. **순환 import**(circular import, 두 모듈이 서로를 import)입니다.
- **원인:** `a`의 1번 줄이 `b`를 import하고, `b`가 다시 `a`를 import합니다. 이때 `a`는 아직 1번 줄에 멈춰 있어서 그 아래의 `hello`가 정의되지 않았습니다.
- **해결:**
  1. 두 모듈이 함께 쓰는 코드를 세 번째 모듈(`shop/common.py`)로 옮깁니다(가장 좋은 방법).
  2. import를 그 이름이 필요한 함수 안으로 옮깁니다.
  3. `from shop.a import hello` 대신 `from shop import a`로 모듈을 가져오고 `a.hello()`처럼 쓸 때 참조합니다.

같은 순환을 패키지 없이 같은 폴더의 `a.py`, `b.py`로 만들면 3.13에서는 메시지가 조금 다르게 나옵니다.

```text
ImportError: cannot import name 'hello' from 'a' (consider renaming 'C:\\py-practice\\a.py' if it has the same name as a library you intended to import)
```

3.13이 "파일 이름이 다른 라이브러리와 같지 않은지" 의심하는 문구를 붙인 것인데, 이 경우의 진짜 원인은 순환 import입니다. **메시지가 제안하는 원인이 틀릴 수 있다**는 또 하나의 예입니다. 트레이스백에서 `a.py → b.py → a`처럼 같은 파일이 다시 나오는지 보세요.

---

### 11. 반복 · 재귀 · 검사 오류

#### RecursionError: maximum recursion depth exceeded

```python
# r1.py
def countdown(n):
    print(n) if n % 500 == 0 else None
    return countdown(n - 1)

countdown(1)
```

```text
0
-500
Traceback (most recent call last):
  File "C:\py-practice\r1.py", line 5, in <module>
    countdown(1)
    ~~~~~~~~~^^^
  File "C:\py-practice\r1.py", line 3, in countdown
    return countdown(n - 1)
  File "C:\py-practice\r1.py", line 3, in countdown
    return countdown(n - 1)
  File "C:\py-practice\r1.py", line 3, in countdown
    return countdown(n - 1)
  [Previous line repeated 996 more times]
RecursionError: maximum recursion depth exceeded
```

- **뜻:** 함수가 자기 자신을 부르는 깊이가 한도(기본 약 1000)를 넘었습니다. 트레이스백이 같은 줄을 반복하다 `[Previous line repeated 996 more times]`로 줄여 보여 줍니다.
- **흔한 원인:** 종료 조건(`if n == 0: return`)이 없거나 절대 도달하지 않음(위 예는 0을 지나 음수로 계속 내려감). 클래스의 `property`가 자기 자신을 다시 읽음(`return self.price` 안에서 `self.price`).
- **해결:** 종료 조건을 확인합니다. 데이터가 깊어서 정말 깊은 재귀가 필요하다면 반복문으로 바꾸는 것이 좋습니다. `sys.setrecursionlimit()`으로 한도를 올릴 수 있지만 너무 올리면 파이썬 자체가 멈출 수 있습니다.

#### StopIteration

```python
# s1.py
it = iter(["라테"])
print(next(it))
print(next(it))
```

```text
라테
Traceback (most recent call last):
  File "C:\py-practice\s1.py", line 3, in <module>
    print(next(it))
          ~~~~^^^^
StopIteration
```

- **뜻:** 이터레이터에서 더 꺼낼 값이 없습니다. `for` 문은 이 예외를 받아 반복을 끝내므로 평소에는 보이지 않습니다.
- **해결:** `next(it, 기본값)`처럼 두 번째 인수를 주면 예외 대신 기본값을 돌려줍니다. "조건에 맞는 첫 번째 항목"을 찾을 때 `next((x for x in xs if 조건), None)`이 관용구입니다.

#### RuntimeError: dictionary changed size during iteration

```python
# ds.py
stock = {"라테": 0, "모카": 3}
for name in stock:
    if stock[name] == 0:
        del stock[name]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\ds.py", line 2, in <module>
    for name in stock:
                ^^^^^
RuntimeError: dictionary changed size during iteration
```

- **뜻:** 딕셔너리를 순회하는 도중에 항목을 추가·삭제했습니다.
- **해결:** 복사본을 순회하거나(`for name in list(stock):`), 새 딕셔너리를 만듭니다(`stock = {k: v for k, v in stock.items() if v != 0}`). 집합도 같은 오류가 납니다. 리스트는 오류 없이 **원소를 건너뛰는** 버그가 생기니 더 조심합니다.

#### AssertionError

```python
# as1.py
def apply_discount(price, rate):
    assert 0 <= rate <= 1, f"할인율은 0~1 사이여야 합니다: {rate}"
    return int(price * (1 - rate))

print(apply_discount(5000, 0.1))
print(apply_discount(5000, 10))
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\as1.py", line 6, in <module>
    print(apply_discount(5000, 10))
          ~~~~~~~~~~~~~~^^^^^^^^^^
  File "C:\py-practice\as1.py", line 2, in apply_discount
    assert 0 <= rate <= 1, f"할인율은 0~1 사이여야 합니다: {rate}"
           ^^^^^^^^^^^^^^
AssertionError: 할인율은 0~1 사이여야 합니다: 10
```

- **뜻:** `assert 조건, 메시지`의 조건이 거짓입니다. pytest 테스트가 실패할 때도 이 예외를 씁니다.
- **흔한 원인:** 10%를 `0.1`이 아닌 `10`으로 넘김처럼 함수가 가정한 조건이 깨짐.
- **주의:** `python -O`(최적화 모드)로 실행하면 `assert` 문은 **통째로 무시됩니다.** 사용자 입력 검증에는 `assert` 대신 `if ...: raise ValueError(...)`를 씁니다. `assert`는 "절대 일어나면 안 되는 상황"을 개발 중에 잡는 용도입니다.

#### NotImplementedError

```python
# ni.py
class Shape:
    def area(self):
        raise NotImplementedError("하위 클래스에서 area()를 구현하세요")

Shape().area()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\ni.py", line 5, in <module>
    Shape().area()
    ~~~~~~~~~~~~^^
  File "C:\py-practice\ni.py", line 3, in area
    raise NotImplementedError("하위 클래스에서 area()를 구현하세요")
NotImplementedError: 하위 클래스에서 area()를 구현하세요
```

- **뜻:** "아직 구현하지 않았다"는 표시입니다. 부모 클래스가 자식에게 구현을 맡길 때 씁니다.
- **해결:** 자식 클래스에서 그 메서드를 구현합니다. 구현을 강제하고 싶다면 [추상 클래스](../part6-oop/07-abc-protocol)(`abc.abstractmethod`)가 더 좋습니다.

#### KeyboardInterrupt

```python
# kb.py
import _thread, threading, time
threading.Timer(0.5, _thread.interrupt_main).start()
while True:
    time.sleep(0.1)
```

2번 줄은 0.5초 뒤에 Ctrl+C를 누른 것과 같은 신호를 보내는 재현용 코드입니다. 2번 줄 없이 실행하고 직접 Ctrl+C를 눌러도 같은 결과가 나옵니다.

```text
Traceback (most recent call last):
  File "C:\py-practice\kb.py", line 4, in <module>
    time.sleep(0.1)
    ~~~~~~~~~~^^^^^
KeyboardInterrupt
```

- **뜻:** 사용자가 Ctrl+C로 실행을 중단했습니다. 오류라기보다 **정상적인 중단 요청**입니다.
- **언제 문제인가:** 무한 반복에 빠져 멈추려고 누른 경우라면 반복 조건을 고칩니다. Ctrl+C를 눌러도 안 멈춘다면 맨 `except:`가 `KeyboardInterrupt`를 삼키고 있지 않은지 확인합니다.
- **정리 작업이 필요하면:** `try`/`finally`로 감싸면 Ctrl+C에도 `finally`가 실행됩니다.

---

### 12. JSON 오류

#### json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes

```python
# j1.py
import json
text = "{'name': '김하나'}"
print(json.loads(text))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\j1.py", line 3, in <module>
    print(json.loads(text))
          ~~~~~~~~~~^^^^^^
  File "C:\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\decoder.py", line 361, in raw_decode
    obj, end = self.scan_once(s, idx)
               ~~~~~~~~~~~~~~^^^^^^^^
json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)
```

- **뜻:** JSON의 키는 **큰따옴표**로 감싸야 합니다. 1번째 줄 2번째 칸(0부터 세면 1번 글자)에서 작은따옴표를 만났습니다.
- **흔한 원인:** 파이썬 딕셔너리를 `str()`로 바꾼 것(작은따옴표)을 JSON으로 읽으려 함. 마지막 항목 뒤 쉼표(`{"a": 1,}`)도 JSON에서는 오류입니다.
- **해결:** JSON 문자열은 `json.dumps()`로 만듭니다. 트레이스백에서 라이브러리 줄은 건너뛰고 **내 파일 줄(3번 줄)**을 봅니다.

#### json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)

```python
# j2.py
import json
print(json.loads(""))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\j2.py", line 2, in <module>
    print(json.loads(""))
          ~~~~~~~~~~^^^^
  File "C:\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\decoder.py", line 363, in raw_decode
    raise JSONDecodeError("Expecting value", s, err.value) from None
json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```

- **뜻:** 맨 처음 글자부터 JSON 값이 아닙니다.
- **흔한 원인:** **빈 문자열**(빈 파일, 빈 응답), 웹 API가 JSON 대신 **HTML 오류 페이지**(`<html>...`)를 돌려줌(서버 오류·로그인 필요·주소 오타), 파일 맨 앞의 BOM.
- **해결:** 먼저 원본을 출력해 봅니다(`print(repr(text[:200]))`). requests라면 `response.status_code`와 `response.text`를 확인한 뒤 `response.json()`을 부릅니다. BOM이 있는 파일은 `encoding="utf-8-sig"`로 엽니다.

---

### 13. pip · 가상 환경 · 터미널 오류

여기부터는 파이썬 코드가 아니라 **터미널에서 명령을 칠 때** 보는 메시지입니다.

#### ERROR: Could not find a version that satisfies the requirement

```powershell
python -m pip install pandass
```

```text
ERROR: Could not find a version that satisfies the requirement pandass (from versions: none)
ERROR: No matching distribution found for pandass
```

- **뜻:** PyPI(파이썬 패키지 저장소)에서 조건에 맞는 버전을 찾지 못했습니다. `(from versions: none)`은 **그 이름의 패키지가 아예 없다**는 뜻입니다.
- **흔한 원인:** 패키지 이름 오타, 회사 네트워크에서 PyPI 접속이 막힘(프록시), 내 Python 버전용 배포 파일이 없는 패키지(아주 새 버전의 Python에서 자주 생김).
- **해결:** [pypi.org](https://pypi.org)에서 정확한 이름을 검색합니다. 비슷한 이름의 가짜 패키지(타이포스쿼팅, typosquatting)가 악성 코드를 담고 있는 사례가 있으니, 이름을 대충 고쳐 아무거나 설치하지 마세요.

버전을 잘못 지정한 경우는 있는 버전 목록을 보여 줍니다.

```powershell
python -m pip install "requests==99.0"
```

```text
ERROR: Ignored the following yanked versions: 2.32.0, 2.32.1
ERROR: Could not find a version that satisfies the requirement requests==99.0 (from versions: 0.2.0, 0.2.1, 0.2.2, ..., 2.33.0, 2.33.1, 2.34.0.dev1, 2.34.0, 2.34.1, 2.34.2)
ERROR: No matching distribution found for requests==99.0
```

(버전 목록이 매우 길어 가운데를 `...`로 줄였습니다. 목록은 실행 시점에 따라 달라집니다.) `yanked`는 배포자가 문제가 있어 철회한 버전입니다.

#### 'pip' is not recognized ... (PowerShell)

```powershell
pip install requests
```

```text
pip : The term 'pip' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.
At line:1 char:1
+ pip install requests
+ ~~~
    + CategoryInfo          : ObjectNotFound: (pip:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException
```

(영문 Windows PowerShell 5.1의 메시지입니다. 한국어 Windows에서는 "'pip' 용어가 cmdlet, 함수, 스크립트 파일 또는 실행할 수 있는 프로그램 이름으로 인식되지 않습니다"처럼 한국어로 나옵니다.)

- **뜻:** PowerShell이 `pip`라는 명령을 찾지 못했습니다.
- **원인:** Python 설치 때 PATH(명령을 찾는 폴더 목록)에 추가하지 않았거나, 설치 후 터미널을 다시 열지 않음. `python`도 같은 오류가 나면 PATH 문제입니다.
- **해결:** `py -m pip install requests` 또는 `python -m pip install requests`처럼 **파이썬을 통해 pip를 부릅니다**. 가상 환경을 활성화하면 `pip`가 바로 동작합니다. PATH 설정은 [설치 레슨](../part0-start/02-install)을 보세요. `python`을 쳤는데 Microsoft Store가 열리면 Windows의 "앱 실행 별칭"이 가로챈 것이니 설정에서 꺼 주세요.

#### Activate.ps1 cannot be loaded because running scripts is disabled on this system

```powershell
.\.venv\Scripts\Activate.ps1
```

```text
.\.venv\Scripts\Activate.ps1 : File C:\py-practice\.venv\Scripts\Activate.ps1 cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
At line:1 char:1
+ .\.venv\Scripts\Activate.ps1
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : SecurityError: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess
```

(실행 정책이 `Restricted`인 PowerShell에서 재현했습니다. 한국어 Windows에서는 "이 시스템에서 스크립트를 실행할 수 없으므로 ... 파일을 로드할 수 없습니다"로 나옵니다.)

- **뜻:** PowerShell의 **실행 정책**(execution policy, 스크립트 실행을 허용할지 정하는 보안 설정)이 스크립트 실행을 막고 있습니다. Windows의 기본값입니다.
- **해결(셋 중 하나):**
  - 지금 창에서만 허용: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned` (창을 닫으면 원래대로).
  - 내 계정에서 계속 허용: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`. 인터넷에서 받은 서명 없는 스크립트는 여전히 막고, 내가 만든 스크립트는 허용하는 설정입니다.
  - 활성화하지 않고 가상 환경의 파이썬을 직접 부르기: `.\.venv\Scripts\python.exe main.py`.
- **주의:** 회사 PC는 관리자가 정책을 정해 두었을 수 있습니다. 바꾸기 전에 사내 보안 담당자에게 확인하고, 정책을 `Unrestricted`나 `Bypass`로 영구히 바꾸지는 마세요.

#### error: externally-managed-environment (macOS · Linux)

macOS(Homebrew)나 최신 Linux 배포판에서 시스템 파이썬에 `pip install`을 하면 `error: externally-managed-environment`로 시작하는 메시지와 함께 설치가 거부됩니다(PEP 668). 이 위키는 Windows에서 실행했으므로 실제 메시지를 옮기지 못했습니다.

- **뜻:** 운영체제가 관리하는 파이썬이니 직접 패키지를 설치하지 말라는 보호 장치입니다.
- **해결:** 가상 환경을 만들어 그 안에 설치합니다(`python3 -m venv .venv` → `source .venv/bin/activate` → `pip install ...`). 또는 [uv](../part5-modules/07-uv)를 씁니다. `--break-system-packages` 옵션으로 억지로 설치하는 것은 시스템 도구를 망가뜨릴 수 있어 권하지 않습니다.

## 자주 하는 실수

오류 메시지를 **읽는 방법**에서 자주 하는 실수를 모았습니다.

### 실수 1: 마지막 줄의 줄 번호만 보고 그 줄을 고침

```python
# total.py
total = 14500
print("합계: " + total + "원")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\total.py", line 2, in <module>
    print("합계: " + total + "원")
          ~~~~~~~~~^~~~~~~
TypeError: can only concatenate str (not "int") to str
```

**원인:** 이 경우는 2번 줄이 맞지만, `None` 관련 오류(`'NoneType' object has no attribute ...`)는 **값이 `None`이 된 곳**이 진짜 원인이고 그곳은 다른 줄입니다. 오류가 난 줄은 "증상이 나타난 곳"일 뿐입니다.

**해결:** 오류 줄에 쓰인 변수가 어디서 그 값을 받았는지 거슬러 올라갑니다. 이 예는 `f"합계: {total}원"`으로 고칩니다.

### 실수 2: 트레이스백 맨 위나 라이브러리 줄만 봄

**원인:** JSON 예제처럼 라이브러리 내부 줄(`C:\Python313\Lib\json\decoder.py`)이 여러 줄 나오면 라이브러리가 고장 났다고 착각하기 쉽습니다. 표준 라이브러리에 버그가 있을 가능성은 매우 낮습니다.

**해결:** 라이브러리 줄은 건너뛰고 **내 파일 이름이 나오는 가장 아래 줄**을 찾습니다. 그 줄에서 라이브러리에 무엇을 넘겼는지 확인합니다.

### 실수 3: "Did you mean" 제안을 그대로 따름

**원인:** 제안은 글자가 비슷한 이름을 기계적으로 찾은 것입니다. 성능 레슨의 `timeit` 예처럼 `numbers` 변수를 못 찾았을 때 "표준 라이브러리 `numbers`를 import하라"고 하거나, 순환 import에 "파일 이름을 바꾸라"고 하기도 합니다.

**해결:** 제안이 말이 되는지 생각해 봅니다. 맞으면 따르고, 아니면 메시지 앞부분(`name 'numbers' is not defined`)에 집중합니다.

### 실수 4: 오류를 except로 덮어 버림

```python
# menu_price.py
prices = {"아메리카노": 4500, "라테": 5000}
for name in ["라테", "모카"]:
    print(name, prices[name])
```

```text
라테 5000
Traceback (most recent call last):
  File "C:\py-practice\menu_price.py", line 3, in <module>
    print(name, prices[name])
                ~~~~~~^^^^^^
KeyError: '모카'
```

**원인:** 오류가 귀찮다고 `try: ... except: pass`로 감싸면 모카가 메뉴에 없다는 **데이터 문제**를 영영 모르게 됩니다.

**해결:** 오류가 알려 주는 상황을 업무 규칙으로 처리합니다(아래 문제 2). 정말 무시해도 되는 오류만, 이름을 적어서, 이유를 주석으로 남기고 무시합니다.

## 직접 해 보기

각 문제의 트레이스백을 읽고 원인을 말한 뒤 코드를 고쳐 보세요.

### 문제 1 ⭐ 문자열과 숫자

위 "실수 1"의 `total.py`를 두 가지 방법으로 고쳐 `합계: 14500원`을 출력하세요.

::: details 정답 보기
```python
# total_fixed.py
total = 14500
print(f"합계: {total}원")
print("합계: " + str(total) + "원")
```

```text
합계: 14500원
합계: 14500원
```

f-string 쪽이 읽기 좋습니다.
:::

### 문제 2 ⭐ 없는 키

"실수 4"의 `menu_price.py`를, 메뉴에 없으면 "판매하지 않는 메뉴입니다"라고 출력하도록 고치세요.

::: details 정답 보기
```python
# menu_price_fixed.py
prices = {"아메리카노": 4500, "라테": 5000}
for name in ["라테", "모카"]:
    price = prices.get(name)
    if price is None:
        print(f"{name}: 판매하지 않는 메뉴입니다")
    else:
        print(f"{name}: {price}원")
```

```text
라테: 5000원
모카: 판매하지 않는 메뉴입니다
```
:::

### 문제 3 ⭐⭐ UnboundLocalError

사전의 `ub.py`(함수 안에서 `count += 1`)를 `global` 없이 고쳐, 두 번 부른 뒤 `count`가 2가 되게 하세요.

::: details 정답 보기
```python
# ub_fixed.py
def add_one(count):
    return count + 1

count = 0
count = add_one(count)
count = add_one(count)
print(count)
```

```text
2
```

값을 인수로 받고 결과를 돌려주면 함수가 전역 변수에 의존하지 않아 테스트하기도 쉽습니다.
:::

### 문제 4 ⭐⭐ NoneType

사전의 `sort_menu.py`에서 `TypeError: 'NoneType' object is not subscriptable`이 나는 이유를 설명하고, 원본을 정렬하는 방법과 새 리스트를 만드는 방법 두 가지로 고치세요.

::: details 정답 보기
`list.sort()`는 원본을 정렬하고 `None`을 돌려줍니다. `menu = menu.sort()`로 그 `None`을 `menu`에 넣어서 리스트를 잃었습니다.

```python
# sort_fixed.py
menu = ["모카", "아메리카노", "라테"]
menu.sort()
print(menu)

menu2 = sorted(["모카", "아메리카노", "라테"])
print(menu2)
```

```text
['라테', '모카', '아메리카노']
['라테', '모카', '아메리카노']
```
:::

### 문제 5 ⭐⭐⭐ 안전한 정수 변환 함수

엑셀에서 읽은 수량 칸에는 `"12"`, `" 7 "`, `"세 개"`, `None`, `"3.5"`, `4.9` 같은 값이 섞여 있습니다. 정수로 바꿀 수 있으면 바꾸고, 못 하면 기본값 0을 돌려주는 `safe_int(value, default=0)`을 만드세요. 이 레슨의 사전에서 어떤 오류 두 가지를 잡아야 하는지 찾아보세요.

::: details 정답 보기
`int("세 개")`, `int("3.5")`는 `ValueError`, `int(None)`은 `TypeError`입니다.

```python
# safe_int.py
def safe_int(value, default=0):
    try:
        return int(value)
    except (ValueError, TypeError):
        return default

for v in ["12", " 7 ", "세 개", None, "3.5", 4.9]:
    print(repr(v), "→", safe_int(v))
```

```text
'12' → 12
' 7 ' → 7
'세 개' → 0
None → 0
'3.5' → 0
4.9 → 4
```

`int(4.9)`는 반올림이 아니라 **버림**이라 4가 됩니다. `"3.5"`를 3으로 받아야 하는 업무라면 `int(float(value))`처럼 규칙을 정해야 합니다. 이런 함수는 잘못된 데이터를 조용히 0으로 바꾸므로, 실무에서는 몇 건이 기본값으로 바뀌었는지 로그로 남기는 것이 좋습니다.
:::

## 확인 퀴즈

1. 트레이스백에서 가장 먼저 읽어야 할 줄은 어디이고, 그다음은 어디인가요?
2. `SyntaxError`가 나면 파일의 첫 줄 `print("시작")`은 실행되나요? 이유는 무엇인가요?
3. `except LookupError:`는 어떤 오류들을 잡나요?
4. `AttributeError: 'NoneType' object has no attribute 'append'`가 났을 때 오류가 난 줄 말고 어디를 봐야 하나요?
5. `ModuleNotFoundError`가 나는데 분명히 `pip install`을 했습니다. 가장 먼저 의심할 것은 무엇이고, 어떻게 확인하나요?

::: details 정답 보기
1. 마지막 줄(오류 이름과 메시지)을 먼저, 그다음 그 바로 위의 `File ... line N` 줄(오류가 난 곳)을 봅니다.
2. 실행되지 않습니다. 파이썬은 파일 전체의 문법을 먼저 검사한 뒤 실행하므로, 문법 오류가 있으면 한 줄도 실행하지 않습니다.
3. `IndexError`와 `KeyError`(그리고 그 자식들)를 잡습니다.
4. 그 변수에 마지막으로 값을 넣은 곳을 봅니다. `None`을 돌려주는 메서드 결과를 대입했거나, `return`이 없는 함수 결과를 받았을 가능성이 큽니다.
5. 설치한 파이썬과 실행한 파이썬이 다른지 의심합니다. `python -c "import sys; print(sys.executable)"`로 실행 중인 파이썬 경로를 확인하고, `python -m pip install 패키지`로 그 파이썬에 설치합니다.
:::

## 정리

- 트레이스백은 **마지막 줄(무엇) → 바로 위 File 줄(어디) → 위로(누가 불렀나)** 순서로 읽습니다.
- `SyntaxError`·`IndentationError`는 실행 전에 나고, `^`보다 **앞쪽**에 실수가 있는 경우가 많습니다.
- `None` 관련 오류는 오류 줄이 아니라 **값이 `None`이 된 곳**을 찾아야 합니다.
- 인코딩 오류는 대부분 CP949와 UTF-8의 충돌입니다. 파일은 언제나 `encoding`을 적고, 3.15부터는 UTF-8 모드가 기본입니다.
- "Did you mean" 제안은 힌트일 뿐, 틀릴 수 있습니다.
- `ModuleNotFoundError`는 "어떤 파이썬에 설치했나"부터 확인하고, pip는 `python -m pip`로 부릅니다.

## 다음 단계

[버전별 새 기능 정리 (3.8 ~ 3.15)](./04-version-features)에서 내가 쓰는 파이썬 버전에서 어떤 문법을 쓸 수 있는지 정리합니다.
