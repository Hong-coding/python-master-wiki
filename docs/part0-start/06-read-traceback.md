---
title: 에러 메시지(트레이스백) 읽는 법
---

# 에러 메시지(트레이스백) 읽는 법

<LessonMeta level="입문" :minutes="40" prev="hello.py를 만들어 터미널에서 실행하고, 문법 에러와 실행 중 에러가 멈추는 위치가 다르다는 것을 확인했습니다." />

## 이번에 배울 것

- **트레이스백(traceback)** 이 무엇이고 왜 무서워할 필요가 없는지
- 트레이스백의 구조: 머리글, 파일 · 줄 번호 · 함수 이름, 코드 줄, 위치 표시(`^^^^`, `~~~^~~~`), 에러 종류와 메시지
- **아래에서 위로** 읽는 법: 맨 아래 줄 → 바로 위 코드 → 위쪽의 호출 경로
- 함수를 여러 번 거친 긴 트레이스백 읽기
- 대표 에러 다섯 가지의 실제 예와 고치는 법: **`SyntaxError`**, **`IndentationError`**, **`NameError`**, **`TypeError`**, **`ZeroDivisionError`**
- 덤으로 `ValueError`, `TabError`
- 에러를 만났을 때의 순서: 읽기 → 가설 → 확인 → 고치기 → 다시 실행

## 먼저 알아 둘 것

- 파일을 만들어 `python 파일이름.py`로 실행할 수 있어야 합니다([첫 프로그램 레슨](./05-first-program)).
- 이 레슨의 예제는 일부러 에러를 내는 코드입니다. 직접 쳐서 실행해 보고, 같은 에러가 나는지 확인한 뒤 고쳐 봅니다.
- 이 레슨에는 함수(`def`)가 나오는 예제가 하나 있습니다. 함수는 [Part 2](../part2-flow/05-functions)에서 배우므로 지금은 "이름을 붙여 둔 코드 묶음을 부른다" 정도로만 이해하면 됩니다.
- 트레이스백의 파일 경로는 실습 폴더 `C:\py-practice` 기준으로 바꿔 적었습니다. Python 3.13은 터미널에서 트레이스백에 색을 입혀 보여 주지만, 문서에는 글자만 옮겼습니다.

## 비유로 이해하기

트레이스백은 **택배 배송 조회 기록**과 같습니다.

```text
[출발] 서울 물류센터에서 접수
[이동] 대전 허브 통과
[이동] 부산 지점 도착
[실패] 부산 해운대 배송 실패: 주소지에 해당 건물이 없음
```

택배가 오지 않았을 때 우리는 **맨 아래 줄**부터 봅니다. "주소지에 해당 건물이 없음"이 실패 원인이고, "부산 해운대"가 실패한 장소입니다. 위쪽 기록(서울 → 대전 → 부산)은 "어떤 경로로 거기까지 갔는가"를 알려 줍니다. 원인이 주소 오타라면 고칠 곳은 맨 처음 접수한 송장(맨 위)일 수도 있습니다.

트레이스백도 똑같습니다. **맨 아래가 무엇이 잘못됐는지**, 바로 위가 **어디서 일어났는지**, 더 위쪽이 **어떤 경로로 거기까지 왔는지**입니다. Python이 "추적(trace)해서 거꾸로(back) 보여 주는 기록"이라서 트레이스백이라고 부릅니다.

## 개념 설명

### 트레이스백 한 개 뜯어보기

[첫 프로그램 레슨](./05-first-program)에서 본 것과 비슷한 에러를 하나 냅니다. 변수 이름을 잘못 쳤습니다.

```python
# name1.py
menu_price = 4500
print("가격:", menu_prise)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\name1.py", line 3, in <module>
    print("가격:", menu_prise)
                   ^^^^^^^^^^
NameError: name 'menu_prise' is not defined. Did you mean: 'menu_price'?
```

한 줄씩 읽어 봅니다.

| 줄 | 내용 | 뜻 |
|---|---|---|
| ① | `Traceback (most recent call last):` | "트레이스백입니다. **가장 최근 호출이 마지막(맨 아래)** 에 있습니다." 머리글입니다. |
| ② | `File "C:\py-practice\name1.py", line 3, in <module>` | **어느 파일의 몇 번째 줄**에서, **어느 함수 안**에서 일어났는지. `<module>`은 "함수 밖, 파일의 맨 바깥 부분"이라는 뜻입니다. |
| ③ | `print("가격:", menu_prise)` | 그 줄의 **실제 코드**입니다. |
| ④ | `^^^^^^^^^^` | 그 줄에서 **문제가 된 정확한 부분**을 가리키는 표시입니다(3.11부터). |
| ⑤ | `NameError: name 'menu_prise' is not defined. Did you mean: 'menu_price'?` | **에러 종류**(콜론 앞)와 **설명**(콜론 뒤). 가장 중요한 줄입니다. |

⑤를 우리말로 옮기면 "이름 에러: `menu_prise`라는 이름은 정의되지 않았습니다. 혹시 `menu_price`를 말한 건가요?"입니다. 원인과 해결책이 모두 들어 있습니다.

```mermaid
flowchart BT
  e["⑤ 에러 종류: 설명<br/>무엇이 잘못됐나 (먼저 읽기)"] --> c["③ ④ 코드 줄과 위치 표시<br/>그 줄의 어느 부분인가"]
  c --> f["② File, line, in<br/>어느 파일 몇 번째 줄인가"]
  f --> h["① Traceback 머리글<br/>최근 호출이 맨 아래"]
```

트레이스백은 아래에서 위로 읽습니다. 먼저 맨 아래 ⑤에서 무엇이 잘못됐는지 보고, ③④에서 그 줄의 어느 부분인지, ②에서 어느 파일 몇 번째 줄인지 확인합니다. ①은 "트레이스백이 시작된다"는 표시일 뿐입니다.

### 위치 표시 `^^^^`와 `~~~^~~~`

Python 3.11부터 트레이스백이 문제가 된 부분을 정확히 가리킵니다.

- `^^^^^`: 문제가 된 **부분 전체**를 가리킵니다.
- `~~~~~~^~~~~~`: 계산식에서 `^`는 **문제를 일으킨 연산자**, `~`는 그 연산자의 **양쪽 피연산자(계산 대상)** 입니다.

```text
    message = "주문 수량: " + cups + "잔"
              ~~~~~~~~~~~~~~^~~~~~
```

이 표시는 "`"주문 수량: "`과 `cups`를 `+`로 더하는 부분이 문제"라고 말합니다. 같은 줄에 `+`가 두 개 있어도 어느 쪽인지 바로 알 수 있습니다.

::: info 한글이 섞인 줄에서 위치 표시가 어긋나 보일 때
한글은 영문보다 화면에서 두 배 넓게 표시됩니다. Python 3.13은 이 폭을 계산해서 표시를 맞추지만, 글꼴이나 터미널에 따라 `^`가 한두 칸 어긋나 보일 수 있습니다. 위치 표시는 "대략 이 근처"로 읽고, 정확한 판단은 에러 설명으로 합니다.
:::

### 위치 표시가 없는 트레이스백

[첫 프로그램 레슨](./05-first-program)에서 본 것처럼 에러는 두 갈래입니다.

| 구분 | 언제 발견되나 | 트레이스백 모양 |
|---|---|---|
| 문법 에러(`SyntaxError`, `IndentationError`, `TabError`) | 실행 **전**, 파일 전체를 검사할 때 | `Traceback (most recent call last):` 머리글이 **없고** `File ..., line N`부터 시작. 한 줄도 실행되지 않음 |
| 실행 중 에러(`NameError`, `TypeError`, `ZeroDivisionError`, `ValueError` 등) | 실행하다가 그 줄에 도착했을 때 | `Traceback` 머리글이 있고 `in <module>`, `in 함수이름`이 붙음. 그 전 줄은 실행됨 |

실행 중에 생기는 에러를 정식으로는 **예외(exception)** 라고 부릅니다. 예외를 미리 대비해서 프로그램이 멈추지 않게 하는 방법은 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.

### 아래에서 위로: 함수를 거친 긴 트레이스백

함수가 다른 함수를 부르는 프로그램에서는 트레이스백이 길어집니다. 계산서를 사람 수로 나누는 프로그램입니다. 함수 문법은 몰라도 됩니다. "`main`이 `make_receipt`를 부르고, `make_receipt`가 `per_person`을 부른다"는 관계만 봅니다.

```python
# chain.py
def per_person(total, people):
    return total / people


def make_receipt(total, people):
    share = per_person(total, people)
    return f"1인당 {share}원"


def main():
    print(make_receipt(18000, 3))
    print(make_receipt(18000, 0))


main()
```

```text
1인당 6000.0원
Traceback (most recent call last):
  File "C:\py-practice\chain.py", line 16, in <module>
    main()
    ~~~~^^
  File "C:\py-practice\chain.py", line 13, in main
    print(make_receipt(18000, 0))
          ~~~~~~~~~~~~^^^^^^^^^^
  File "C:\py-practice\chain.py", line 7, in make_receipt
    share = per_person(total, people)
  File "C:\py-practice\chain.py", line 3, in per_person
    return total / people
           ~~~~~~^~~~~~~~
ZeroDivisionError: division by zero
```

첫 줄 `1인당 6000.0원`은 3명으로 나눈 첫 번째 호출이 성공한 결과입니다. 두 번째 호출에서 0명으로 나누다 에러가 났습니다. **아래에서 위로** 읽어 봅니다.

1. **맨 아래** `ZeroDivisionError: division by zero` → "0으로 나누기 에러: 0으로 나눴습니다." 무엇이 잘못됐는지 알았습니다.
2. **바로 위** `line 3, in per_person` / `return total / people` → `per_person` 함수의 3번째 줄, `total / people`에서 일어났습니다. `people`이 0이었다는 뜻입니다.
3. **그 위** `line 7, in make_receipt` → `per_person`을 부른 곳은 `make_receipt`의 7번째 줄입니다.
4. **그 위** `line 13, in main` / `print(make_receipt(18000, 0))` → `make_receipt`를 `0`과 함께 부른 곳이 `main`의 13번째 줄입니다. **0이 들어온 출발점**이 여기입니다.
5. **맨 위** `line 16, in <module>` → 파일 맨 바깥에서 `main()`을 불렀습니다.

```mermaid
flowchart TD
  m0["line 16, in #lt;module#gt;<br/>main() 호출"] --> m1["line 13, in main<br/>make_receipt(18000, 0) 호출"]
  m1 --> m2["line 7, in make_receipt<br/>per_person(total, people) 호출"]
  m2 --> m3["line 3, in per_person<br/>total / people 계산"]
  m3 --> err["ZeroDivisionError<br/>people이 0"]
```

트레이스백의 순서는 **호출된 순서**입니다. 위에서부터 `<module>` → `main` → `make_receipt` → `per_person` 순으로 불렸고, 가장 마지막에 불린 `per_person` 안에서 에러가 났습니다. 그래서 "most recent call last(가장 최근 호출이 마지막)"입니다.

여기서 중요한 점은 **에러가 난 곳과 고칠 곳이 다를 수 있다**는 것입니다. `per_person`의 나눗셈 자체는 틀리지 않았습니다. 진짜 문제는 13번째 줄에서 사람 수로 0을 넘긴 것(또는 0이 들어올 수 있는데 확인하지 않은 것)입니다. 아래에서 위로 올라가며 **내가 쓴 코드 중 처음으로 의심스러운 줄**을 찾는 것이 요령입니다.

::: tip 남이 만든 코드 줄은 건너뜁니다
나중에 외부 패키지를 쓰면 트레이스백 중간에 `...\site-packages\...` 같은 경로가 잔뜩 나옵니다. 이것은 내가 쓴 코드가 아니라 설치한 패키지의 코드입니다. 대부분 원인은 내 코드에 있으므로, 내 파일 경로(`C:\py-practice\...`)가 나오는 줄 중 **가장 아래쪽 것**부터 봅니다.
:::

### 대표 에러 1: SyntaxError (문법 에러)

**Python 문법에 맞지 않는 코드**입니다. 실행 전에 발견되므로 한 줄도 실행되지 않습니다.

**괄호를 닫지 않음**

```python
# syn1.py
print("주문을 시작합니다.")
print("아메리카노 4500원"
print("주문을 마칩니다.")
```

```text
  File "C:\py-practice\syn1.py", line 3
    print("아메리카노 4500원"
         ^
SyntaxError: '(' was never closed
```

"여는 괄호 `(`가 끝내 닫히지 않았다." `^`가 닫히지 않은 여는 괄호를 가리킵니다. 첫 줄 `print("주문을 시작합니다.")`도 출력되지 않았다는 점에 주의합니다. 해결: 3번째 줄 끝에 `)`를 붙입니다.

**콜론을 빠뜨림**

```python
# syn2.py
price = 4500
if price > 4000
    print("비싼 메뉴입니다.")
```

```text
  File "C:\py-practice\syn2.py", line 3
    if price > 4000
                   ^
SyntaxError: expected ':'
```

"콜론(`:`)이 와야 한다." `^`가 콜론이 들어갈 자리를 가리킵니다. `if`, `for`, `while`, `def` 같은 줄은 끝에 콜론이 필요합니다. 해결: `if price > 4000:`

**따옴표를 닫지 않음**

```python
# syn3.py
print("주문을 시작합니다.)
```

```text
  File "C:\py-practice\syn3.py", line 2
    print("주문을 시작합니다.)
          ^
SyntaxError: unterminated string literal (detected at line 2)
```

"끝나지 않은 문자열(2번째 줄에서 발견)." 여는 따옴표만 있고 닫는 따옴표가 없습니다. 해결: `print("주문을 시작합니다.")`

**한글 · 전각 기호를 씀**

```python
# fullwidth.py
print("안녕하세요"）
```

```text
  File "C:\py-practice\fullwidth.py", line 2
    print("안녕하세요"）
                 ^
SyntaxError: invalid character '）' (U+FF09)
```

"잘못된 글자 `）`(유니코드 U+FF09)." 한글 입력 상태에서 친 **전각 괄호**입니다. 눈으로는 `)`와 거의 같아 보입니다. 해결: 영문 입력 상태에서 `)`를 다시 칩니다.

::: warning SyntaxError는 표시된 줄보다 위에 원인이 있을 때가 있습니다
Python은 "더 이상 말이 안 되는 지점"에서 에러를 냅니다. 괄호나 따옴표를 앞줄에서 열어 놓고 안 닫으면, 에러가 그 **다음 줄**이나 한참 아래에서 보고될 수 있습니다. 표시된 줄에 문제가 없어 보이면 **바로 위 줄들**의 괄호 · 따옴표 짝을 확인합니다. VS Code는 괄호 짝을 같은 색으로 칠해 주므로 찾는 데 도움이 됩니다.
:::

### 대표 에러 2: IndentationError (들여쓰기 에러)

Python은 들여쓰기(줄 앞의 공백)로 코드 덩어리를 구분합니다. 들여쓰기가 맞지 않으면 문법 에러의 한 종류인 `IndentationError`가 납니다.

**필요 없는 곳에 들여쓰기**

```python
# indent1.py
price = 4500
    print(price)
```

```text
  File "C:\py-practice\indent1.py", line 3
    print(price)
IndentationError: unexpected indent
```

"예상치 못한 들여쓰기." 블록이 시작되지 않았는데 줄 앞에 공백이 있습니다. 해결: 3번째 줄 앞의 공백을 지웁니다.

**들여쓰기가 필요한 곳에 없음**

```python
# indent2.py
price = 4500
if price > 4000:
print("비싼 메뉴입니다.")
```

```text
  File "C:\py-practice\indent2.py", line 4
    print("비싼 메뉴입니다.")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 3
```

"3번째 줄의 `if` 문 다음에 들여쓴 블록이 와야 한다." 콜론으로 끝난 줄 다음에는 반드시 들여쓴 줄이 하나 이상 있어야 합니다. 해결: 4번째 줄 앞에 공백 4칸을 넣습니다.

**탭과 공백을 섞음**

```python
# tab.py
price = 4500
if price > 4000:
    print("비싼 메뉴")
	print("추천 메뉴")
```

(5번째 줄은 공백이 아니라 **탭** 문자로 들여썼습니다.)

```text
  File "C:\py-practice\tab.py", line 5
    	print("추천 메뉴")
    ^
TabError: inconsistent use of tabs and spaces in indentation
```

"들여쓰기에 탭과 공백을 일관성 없이 섞었다." `TabError`는 `IndentationError`의 한 종류입니다. 눈으로는 똑같아 보여서 찾기 어렵습니다. 해결: VS Code에서 공백 보기(Render Whitespace)를 켜면 공백은 점(·), 탭은 화살표(→)로 보입니다. 들여쓰기는 **공백 4칸**으로 통일합니다. 상태 표시줄의 `Spaces: 4`를 누르고 **들여쓰기를 공백으로 변환(Convert Indentation to Spaces)** 을 고르면 한 번에 고쳐집니다.

### 대표 에러 3: NameError (이름 에러)

**정의되지 않은 이름**을 썼습니다. 가장 흔한 원인은 오타, 대소문자 차이, 값을 넣기 전에 쓰기, 문자열에 따옴표를 빠뜨리기입니다.

```python
# typo.py
pirnt("주문 완료")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\typo.py", line 2, in <module>
    pirnt("주문 완료")
    ^^^^^
NameError: name 'pirnt' is not defined. Did you mean: 'print'?
```

"`pirnt`라는 이름은 정의되지 않았다. 혹시 `print`?" Python 3.10부터 비슷한 이름을 찾아 `Did you mean`으로 추천해 줍니다. 대소문자 차이(`Print`)도 같은 에러입니다.

| 원인 | 예 | 해결 |
|---|---|---|
| 오타 | `menu_prise` | `Did you mean`을 보고 고침 |
| 대소문자 | `Print`, `True`를 `true`로 | Python은 대소문자를 구별함 |
| 만들기 전에 사용 | `print(total)`이 `total = ...`보다 위에 있음 | 대입을 먼저 |
| 따옴표 빠뜨림 | `print(안녕)` | `print("안녕")` |

### 대표 에러 4: TypeError (자료형 에러)

**값의 종류(자료형, type)가 그 연산에 맞지 않을 때** 납니다. 초보자가 가장 많이 만나는 것은 문자열과 숫자를 `+`로 이어 붙이는 경우입니다.

```python
# type1.py
cups = 2
message = "주문 수량: " + cups + "잔"
print(message)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\type1.py", line 3, in <module>
    message = "주문 수량: " + cups + "잔"
              ~~~~~~~~~~~~~~^~~~~~
TypeError: can only concatenate str (not "int") to str
```

"`str`(문자열)에는 `str`만 이어 붙일 수 있다(`int`, 정수는 안 된다)." 문자열 `"주문 수량: "`에 정수 `2`를 `+`하려 했습니다. Python은 "글자 더하기 숫자"를 어떻게 해야 할지 모르므로 멈춥니다(다른 언어 중에는 알아서 바꿔 주는 것도 있지만, Python은 실수를 숨기지 않으려고 에러를 냅니다).

해결 방법은 세 가지입니다. 자세한 내용은 Part 1에서 배웁니다.

```python
# type1_fixed.py
cups = 2
print("주문 수량:", cups, "잔")             # 1) print에 쉼표로 따로 넘기기
print("주문 수량: " + str(cups) + "잔")     # 2) str()로 숫자를 문자열로 바꾸기
print(f"주문 수량: {cups}잔")               # 3) f-string 쓰기
```

```text
주문 수량: 2 잔
주문 수량: 2잔
주문 수량: 2잔
```

`str()`로 바꾸는 법은 [자료형 레슨](../part1-basics/02-types), f-string은 [문자열 메서드와 f-string](../part1-basics/05-string-methods)에서 배웁니다.

### 대표 에러 5: ZeroDivisionError (0으로 나누기)

수학에서처럼 Python에서도 **0으로 나눌 수 없습니다.**

```python
# zero1.py
total = 18000
people = 0
print("1인당:", total / people)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\zero1.py", line 4, in <module>
    print("1인당:", total / people)
                    ~~~~~~^~~~~~~~
ZeroDivisionError: division by zero
```

"0으로 나누기." `~~~~~~^~~~~~~~`가 `total / people`의 `/`를 가리킵니다. 코드에 `0`이 직접 보이지 않아도 **변수의 값이 0**이면 납니다. 실제 프로그램에서는 사용자가 0을 입력하거나 데이터가 비어 있을 때 자주 생깁니다. 해결: 나누기 전에 0인지 확인합니다. 조건문(`if people == 0:`)은 [조건문 레슨](../part2-flow/01-if)에서 배웁니다.

### 덤: ValueError (값 에러)

자료형은 맞는데 **값이 그 일에 맞지 않을 때** 납니다. 대표적인 예가 숫자로 바꿀 수 없는 글자를 `int()`로 바꾸는 경우입니다.

```python
# value1.py
cups = int("두 잔")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\value1.py", line 2, in <module>
    cups = int("두 잔")
           ~~~^^^^^^^^^
ValueError: invalid literal for int() with base 10: '두 잔'
```

"10진수 `int()`에 쓸 수 없는 글자: `'두 잔'`." `int()`는 `"2"` 같은 숫자 모양의 문자열만 정수로 바꿀 수 있습니다. 사용자 입력을 받을 때 자주 만나는 에러로, [입력과 출력 레슨](../part1-basics/06-input-output)에서 다시 다룹니다.

### 에러 종류 한눈에 보기

| 에러 | 한 줄 뜻 | 대표 원인 | 실행되나 |
|---|---|---|---|
| `SyntaxError` | 문법이 틀림 | 괄호 · 따옴표 · 콜론 빠뜨림, 전각 기호 | 한 줄도 안 됨 |
| `IndentationError` | 들여쓰기가 틀림 | 쓸데없는 공백, 블록 들여쓰기 빠뜨림 | 한 줄도 안 됨 |
| `TabError` | 탭과 공백 섞음 | 다른 곳에서 복사한 코드 | 한 줄도 안 됨 |
| `NameError` | 없는 이름 | 오타, 대소문자, 따옴표 빠뜨림 | 그 줄 전까지 실행 |
| `TypeError` | 자료형이 맞지 않음 | 문자열 + 숫자 | 그 줄 전까지 실행 |
| `ValueError` | 값이 맞지 않음 | `int("두 잔")` | 그 줄 전까지 실행 |
| `ZeroDivisionError` | 0으로 나눔 | 나누는 수가 0 | 그 줄 전까지 실행 |

더 많은 에러는 [오류 메시지 사전](../part11-master/03-error-dictionary)에 모아 두었습니다.

### 에러를 만났을 때의 순서

```mermaid
flowchart TD
  a["1 맨 아래 줄 읽기<br/>에러 종류 + 설명"] --> b["2 바로 위 File · line 확인<br/>Ctrl + G로 그 줄로 이동"]
  b --> c["3 원인 가설 세우기<br/>오타? 괄호? 값이 0?"]
  c --> d["4 확인하기<br/>print로 값 찍어 보기 · 위쪽 줄 보기"]
  d --> e["5 한 곳만 고치고 다시 실행"]
  e --> f{"해결됐나?"}
  f -->|"아니요, 다른 에러"| a
  f -->|"예"| g["완료"]
```

1. **맨 아래 줄**을 읽고 에러 종류와 설명을 우리말로 옮겨 봅니다.
2. **바로 위**의 `File ..., line N`으로 가서 그 줄을 봅니다. VS Code에서는 터미널의 경로를 Ctrl + 클릭하면 그 줄로 바로 이동합니다.
3. "변수 이름 오타인가?", "괄호를 안 닫았나?", "값이 0인가?"처럼 **원인 가설**을 세웁니다.
4. 가설을 **확인**합니다. 값이 의심스러우면 에러 난 줄 바로 위에 `print(people)`처럼 값을 찍어 봅니다.
5. **한 곳만 고치고** 다시 실행합니다. 에러가 바뀌었다면 앞으로 나아간 것입니다. 새 에러를 처음부터 다시 읽습니다.

::: tip 에러가 바뀌면 진전입니다
`NameError`를 고쳤더니 그 아래 줄에서 `TypeError`가 났다면 실패가 아니라 **한 단계 나아간 것**입니다. Python은 첫 번째 에러에서 멈추므로, 에러는 한 번에 하나씩만 보입니다.

```python
# multi.py
price = 4500
print(prise)
print("가격" + 1)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\multi.py", line 3, in <module>
    print(prise)
          ^^^^^
NameError: name 'prise' is not defined. Did you mean: 'price'?
```

4번째 줄에도 문제가 있지만 3번째 줄에서 먼저 멈췄으므로 보이지 않습니다. 3번째 줄을 고치고 다시 실행해야 4번째 줄의 `TypeError`가 보입니다.
:::

### 에러 메시지로 검색하는 법

모르는 에러가 나오면 **맨 아래 줄**로 검색합니다. 이때 내가 지은 이름(변수 이름, 파일 경로)은 빼면 같은 문제를 겪은 사람의 글이 잘 찾아집니다.

- 그대로: `NameError: name 'menu_prise' is not defined` → 결과가 적음
- 다듬어서: `python NameError name is not defined` → 결과가 많음

검색 결과나 AI 도구에 트레이스백을 붙여 넣을 때는 경로에 들어 있는 **사용자 이름, 회사 · 고객사 이름, 비밀번호 · API 키 같은 값을 지우고** 붙여 넣습니다.

## 자주 하는 실수

### 실수 1: 트레이스백의 맨 위만 읽음

```text
Traceback (most recent call last):
  File "C:\py-practice\chain.py", line 16, in <module>
    main()
    ~~~~^^
```

- **증상**: 맨 위 `line 16`의 `main()`을 아무리 봐도 문제가 없어 보입니다.
- **원인**: 위쪽은 호출 경로일 뿐입니다. 에러의 종류와 실제 발생 위치는 **맨 아래**에 있습니다.
- **해결**: 항상 맨 아래 줄(`ZeroDivisionError: division by zero`)부터, 그다음 바로 위의 `File ..., line 3, in per_person`을 봅니다.

### 실수 2: SyntaxError 줄 번호만 믿고 그 줄만 봄

```python
# ex1.py
menu = "아메리카노"
price = 4500
print(menu, price, "원"
```

```text
  File "C:\py-practice\ex1.py", line 4
    print(menu, price, "원"
         ^
SyntaxError: '(' was never closed
```

- **원인**: 이 예에서는 4번째 줄이 맞지만, 괄호를 열어 둔 줄 **아래에** 다른 줄이 더 있으면 Python이 그 아래 줄까지 읽어 본 뒤 다른 메시지(`invalid syntax` 등)로 엉뚱한 줄을 가리킬 수 있습니다.
- **해결**: 표시된 줄에 문제가 없으면 위쪽 줄의 괄호 · 따옴표 짝을 차례로 확인합니다.

### 실수 3: 들여쓰기를 눈으로만 맞춤

```python
# ex5.py
stock = 0
if stock == 0:
print("품절입니다.")
  print("다음에 또 오세요.")
```

```text
  File "C:\py-practice\ex5.py", line 4
    print("품절입니다.")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 3
```

- **원인**: `if` 다음 줄(4번째 줄)이 들여쓰기되지 않았습니다. 5번째 줄은 공백 2칸으로 들여써서, 4번째 줄을 고친 뒤에도 또 문제가 됩니다.
- **해결**: `if` 블록 안의 줄은 공백 4칸, 블록 밖의 줄은 0칸으로 맞춥니다. "품절일 때만 두 줄 모두 출력"하려면 두 줄 모두 4칸, "작별 인사는 항상 출력"하려면 5번째 줄을 0칸으로 둡니다.

```python
# ex5.py
stock = 0
if stock == 0:
    print("품절입니다.")
print("다음에 또 오세요.")
```

```text
품절입니다.
다음에 또 오세요.
```

### 실수 4: 에러 메시지를 읽지 않고 코드를 여기저기 고침

- **증상**: 에러가 나자마자 의심 가는 곳을 한꺼번에 여러 군데 고쳤더니 에러가 더 늘어났습니다.
- **원인**: 원인을 확인하지 않고 고치면 멀쩡한 코드까지 망가뜨립니다.
- **해결**: 에러 메시지가 가리키는 **한 곳**만 고치고 다시 실행합니다. 고칠 때마다 실행해서 결과를 확인합니다.

### 실수 5: `Did you mean` 추천을 무조건 받아들임

```python
# dym.py
tool = "망치"
total = 0
print(totl)
```

```text
NameError: name 'totl' is not defined. Did you mean: 'tool'?
```

(트레이스백의 윗부분은 줄였습니다.)

- **증상**: `total`을 쓰려다 `totl`로 잘못 쳤는데, `total`이 아니라 `tool`을 추천받았습니다.
- **원인**: `Did you mean`은 철자가 비슷한 이름을 정해진 규칙으로 찾아 줄 뿐, 내 의도를 아는 것이 아닙니다.
- **해결**: 추천은 힌트로만 쓰고, 내가 원래 쓰려던 이름이 무엇인지 확인한 뒤 고칩니다.

## 직접 해 보기

각 문제의 코드를 파일로 저장해 실행하고, 트레이스백을 읽은 뒤 고쳐 보세요.

### 문제 1 ⭐ 맨 아래 줄 번역하기

다음 에러 메시지의 맨 아래 줄을 우리말로 옮기고, 몇 번째 줄을 고쳐야 하는지 답해 보세요.

```text
Traceback (most recent call last):
  File "C:\py-practice\ex2.py", line 3, in <module>
    print("어서 오세요,", shopname)
                          ^^^^^^^^
NameError: name 'shopname' is not defined. Did you mean: 'shop_name'?
```

::: details 정답 보기
"이름 에러: `shopname`이라는 이름은 정의되지 않았습니다. 혹시 `shop_name`을 말한 건가요?"

3번째 줄의 `shopname`을 `shop_name`으로 고칩니다. 원래 코드는 다음과 같았습니다.

```python
# ex2.py
shop_name = "한빛 마켓"
print("어서 오세요,", shop_name)
```

```text
어서 오세요, 한빛 마켓
```
:::

### 문제 2 ⭐ 괄호 찾기

다음 코드를 실행하면 어떤 에러가 날지 예상하고, 실행해 확인한 뒤 고쳐 보세요.

```python
# ex1.py
menu = "아메리카노"
price = 4500
print(menu, price, "원"
```

::: details 정답 보기
```text
  File "C:\py-practice\ex1.py", line 4
    print(menu, price, "원"
         ^
SyntaxError: '(' was never closed
```

4번째 줄 끝에 `)`를 붙입니다.

```python
# ex1.py
menu = "아메리카노"
price = 4500
print(menu, price, "원")
```

```text
아메리카노 4500 원
```
:::

### 문제 3 ⭐⭐ 문자열과 숫자

다음 코드의 에러를 읽고, 두 가지 방법으로 고쳐 보세요.

```python
# ex3.py
count = 3
print("남은 수량: " + count + "개")
```

::: details 정답 보기
```text
Traceback (most recent call last):
  File "C:\py-practice\ex3.py", line 3, in <module>
    print("남은 수량: " + count + "개")
          ~~~~~~~~~~~~~~^~~~~~~
TypeError: can only concatenate str (not "int") to str
```

문자열에 정수를 `+`로 이어 붙일 수 없습니다.

```python
# ex3.py
count = 3
print("남은 수량:", count, "개")
print("남은 수량: " + str(count) + "개")
```

```text
남은 수량: 3 개
남은 수량: 3개
```

첫 번째 방법은 `print`가 공백을 넣어 주고, 두 번째 방법은 `str()`로 숫자를 문자열로 바꿔 직접 이어 붙입니다.
:::

### 문제 4 ⭐⭐ 들여쓰기 고치기

"품절일 때 두 줄을 모두 출력"하도록 다음 코드를 고쳐 보세요.

```python
# ex5.py
stock = 0
if stock == 0:
print("품절입니다.")
  print("다음에 또 오세요.")
```

::: details 정답 보기
두 줄 모두 `if` 블록 안에 들어가야 하므로 공백 4칸씩 들여씁니다.

```python
# ex5.py
stock = 0
if stock == 0:
    print("품절입니다.")
    print("다음에 또 오세요.")
```

```text
품절입니다.
다음에 또 오세요.
```

`stock = 0`을 `stock = 5`로 바꾸면 조건이 맞지 않아 아무것도 출력되지 않습니다. 이 동작은 [조건문 레슨](../part2-flow/01-if)에서 자세히 배웁니다.
:::

### 문제 5 ⭐⭐⭐ 긴 트레이스백 추적하기

다음 프로그램을 실행하면 첫 줄은 정상 출력되고 그다음에 에러가 납니다. 트레이스백을 아래에서 위로 읽어서 (1) 에러 종류, (2) 에러가 실제로 난 함수와 줄, (3) 문제가 된 값이 들어온 출발점(줄 번호)을 답해 보세요.

```python
# ex4.py
def average(total, count):
    return total / count


def report(scores_total, students):
    avg = average(scores_total, students)
    print("평균:", avg)


report(270, 3)
report(0, 0)
```

::: details 정답 보기
```text
평균: 90.0
Traceback (most recent call last):
  File "C:\py-practice\ex4.py", line 12, in <module>
    report(0, 0)
    ~~~~~~^^^^^^
  File "C:\py-practice\ex4.py", line 7, in report
    avg = average(scores_total, students)
  File "C:\py-practice\ex4.py", line 3, in average
    return total / count
           ~~~~~~^~~~~~~
ZeroDivisionError: division by zero
```

1. `ZeroDivisionError`(0으로 나누기)
2. `average` 함수의 3번째 줄 `return total / count`
3. 12번째 줄 `report(0, 0)`에서 학생 수로 0을 넘긴 것이 출발점입니다. `report`(7번째 줄)가 그 값을 그대로 `average`에 넘겼고, `average`에서 0으로 나누다 멈췄습니다.

고치는 방법은 상황에 따라 다릅니다. 학생 수가 0일 리 없다면 12번째 줄을 고치고, 0이 들어올 수 있다면 나누기 전에 확인하는 코드를 넣습니다(Part 2의 조건문, Part 4의 예외 처리).
:::

### 문제 6 ⭐⭐⭐ 에러를 일부러 만들어 보기

이 레슨에 나온 에러 다섯 가지(`SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ZeroDivisionError`)를 각각 **한 줄 또는 두 줄짜리 코드**로 일부러 만들어 REPL에서 실행해 보세요.

::: details 정답 보기
예시입니다(REPL에서 실행한 결과, 3.13 새 REPL 기준으로 `<python-input-N>`의 번호는 입력 순서에 따라 달라집니다).

```python
>>> 1/0
Traceback (most recent call last):
  File "<python-input-0>", line 1, in <module>
    1/0
    ~^~
ZeroDivisionError: division by zero
>>> x = 3
>>> x * 2
6
>>> print(y)
Traceback (most recent call last):
  File "<python-input-3>", line 1, in <module>
    print(y)
          ^
NameError: name 'y' is not defined
>>> "a" + 1
Traceback (most recent call last):
  File "<python-input-4>", line 1, in <module>
    "a" + 1
    ~~~~^~~
TypeError: can only concatenate str (not "int") to str
```

`SyntaxError`는 `if price > 4000`(콜론 빠뜨림), `IndentationError`는 앞에 공백을 넣은 `  price * 2`로 만들 수 있습니다([REPL 레슨](./04-repl)의 "자주 하는 실수" 참고). 에러를 일부러 내 보면 실제로 만났을 때 당황하지 않습니다.
:::

## 확인 퀴즈

1. 트레이스백은 어느 쪽부터 읽어야 하나요?
2. `Traceback (most recent call last):`의 뜻은 무엇인가요?
3. `File "C:\py-practice\a.py", line 5, in <module>`에서 `<module>`은 무엇을 뜻하나요?
4. `SyntaxError`가 난 파일에서는 에러 줄보다 위의 `print`가 출력되나요?
5. `TypeError: can only concatenate str (not "int") to str`의 원인과 해결 방법 하나를 말해 보세요.

::: details 정답 보기
1. 맨 아래부터(아래에서 위로) 읽습니다.
2. "트레이스백입니다. 가장 최근 호출이 마지막(맨 아래)에 있습니다."
3. 함수 밖, 파일의 맨 바깥 부분에서 실행된 코드라는 뜻입니다.
4. 출력되지 않습니다. 문법 에러는 실행 전에 발견되어 한 줄도 실행되지 않습니다.
5. 문자열에 정수를 `+`로 이어 붙이려 했기 때문입니다. `str(숫자)`로 바꾸거나, `print`에 쉼표로 따로 넘기거나, f-string을 씁니다.
:::

## 정리

- 트레이스백은 **아래에서 위로** 읽습니다. 맨 아래 = 에러 종류와 설명, 바로 위 = 발생 위치(파일 · 줄 · 함수), 그 위 = 호출 경로.
- `^^^^`와 `~~~^~~~`(3.11+)는 그 줄에서 문제가 된 정확한 부분을 가리킵니다.
- 문법 에러(`SyntaxError`, `IndentationError`, `TabError`)는 머리글 없이 나오고 **한 줄도 실행되지 않으며**, 실행 중 에러는 그 줄 전까지 실행됩니다.
- `NameError`는 오타 · 대소문자, `TypeError`는 자료형 불일치, `ZeroDivisionError`는 0으로 나누기, `ValueError`는 맞지 않는 값입니다.
- 에러가 난 곳과 고칠 곳은 다를 수 있습니다. 위로 올라가며 **값이 처음 잘못 들어온 곳**을 찾습니다.
- 한 곳만 고치고 다시 실행합니다. 에러가 바뀌면 진전입니다.

## 다음 단계

Part 0을 마쳤습니다. 이제 Python을 실행하고 에러를 읽을 수 있습니다. [Part 1. 기초 문법: 값과 문자열](../part1-basics/)에서 변수 · 자료형 · 연산자 · 문자열 · 입출력을 본격적으로 배웁니다.
