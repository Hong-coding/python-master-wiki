---
title: '입력과 출력: input · print · 형 변환'
---

# 입력과 출력: input · print · 형 변환

<LessonMeta level="입문" :minutes="40" prev="strip · split · join · replace 같은 문자열 메서드와 f-string 서식 지정자로 문장을 다듬고 조립해 봤습니다." />

## 이번에 배울 것

- `input()`으로 **사용자에게 값을 입력받기**, 안내 문구(프롬프트) 붙이기
- `input()`은 **항상 문자열**을 돌려준다는 것과, 그 때문에 생기는 함정(`"3" * 2`는 `"33"`)
- `int(input())`, `float(input())`으로 숫자 입력 받기
- 잘못된 입력에서 생기는 **`ValueError`** 읽기, 그리고 빈 입력 · 공백 · 소수점 입력
- 한 줄에 여러 값 입력받기: `input().split()`
- `print()`의 **`sep`**(값 사이 구분자)과 **`end`**(끝 글자)
- 입력 → 처리 → 출력을 모두 갖춘 **한빛 카페 주문 계산기** 만들기

## 먼저 알아 둘 것

- 형 변환 `int()` · `float()` · `str()`과 `ValueError`([자료형 레슨](./02-types))
- `strip()`, `split()`, f-string 서식 지정자([문자열 메서드와 f-string](./05-string-methods))
- 이 레슨의 예제는 모두 **파일로 저장해 터미널에서 실행**합니다. `input()`은 키보드 입력을 기다리므로 VS Code의 ▷ 버튼으로 실행해도 아래 터미널 창에서 입력하면 됩니다.

::: info 이 레슨의 실행 화면에 대해
`input()`이 있는 프로그램은 입력을 파이프로 넣어 실행해(예: `echo 김하나 | python greet_in.py`) 출력을 확인했습니다. 문서에는 **터미널에서 직접 입력할 때 보이는 화면**으로 옮겼습니다. 즉, 안내 문구 뒤에 보이는 값(예: `이름을 입력하세요: 김하나`의 `김하나`)은 사용자가 키보드로 치고 Enter를 누른 부분입니다.
:::

## 비유로 이해하기

`input()`은 **카페 주문 키오스크의 입력 화면**입니다.

- 화면에 "몇 잔 드릴까요?"(프롬프트)가 뜨고, 손님이 숫자를 누르고 확인(Enter)을 누를 때까지 **기다립니다.**
- 그런데 이 키오스크는 손님이 누른 것을 **모두 글자로** 받아 적습니다. "3"을 눌러도 숫자 3이 아니라 글자 "3"입니다. 계산하려면 직원이 "이건 숫자 3이구나" 하고 **바꿔 읽어야**(`int()`) 합니다.
- 손님이 "세 잔"이라고 한글로 치면 직원은 숫자로 바꿀 수 없어 당황합니다. 이것이 `ValueError`입니다.

`print()`는 **영수증 프린터**입니다. 항목 사이에 무엇을 넣을지(`sep`), 한 줄이 끝나면 줄을 바꿀지 이어서 찍을지(`end`)를 정할 수 있습니다.

## 개념 설명

### input(): 입력받기

`input("안내 문구")`는 안내 문구를 화면에 보여 주고, 사용자가 무언가를 치고 **Enter를 누를 때까지 기다린** 뒤, 친 내용을 **문자열로** 돌려줍니다.

```python
# greet_in.py
name = input("이름을 입력하세요: ")
print(f"안녕하세요, {name}님!")
```

```powershell
python greet_in.py
```

```text
이름을 입력하세요: 김하나
안녕하세요, 김하나님!
```

- 안내 문구 끝에 **공백 하나**(`": "`)를 넣어 두면 입력한 글자가 콜론에 붙지 않아 보기 좋습니다.
- 프로그램은 Enter를 누를 때까지 멈춰 있습니다. 실행했는데 아무 반응이 없어 보이면 입력을 기다리는 중인지 확인합니다.
- 안내 문구 없이 `input()`만 써도 되지만, 사용자는 무엇을 입력해야 할지 모르게 됩니다.

```mermaid
flowchart LR
  p["input('이름을 입력하세요: ')"] --> show["안내 문구 출력"]
  show --> wait["Enter를 누를 때까지 대기"]
  wait --> ret["친 내용을 문자열로 돌려줌<br/>(끝의 Enter는 빠짐)"]
  ret --> v["name = '김하나'"]
```

`input()`은 안내 문구를 출력하고, 사용자가 Enter를 누를 때까지 기다린 뒤, 친 내용을 문자열로 돌려줍니다. 돌려준 값에 Enter(줄바꿈)는 들어 있지 않습니다.

### input()은 항상 문자열을 돌려줍니다

숫자를 입력해도 결과는 문자열입니다.

```python
# type_in.py
cups = input("몇 잔 드릴까요? ")
print(type(cups))
print(cups * 2)
```

```text
몇 잔 드릴까요? 3
<class 'str'>
33
```

`3`을 입력했지만 `cups`는 문자열 `"3"`이라서 `cups * 2`가 6이 아니라 `"33"`(글자 반복)이 되었습니다. 에러가 나지 않아서 알아채기 어렵습니다. 가격을 곱하면 더 심각해집니다.

```python
# add_err.py
cups = input("몇 잔 드릴까요? ")
total = cups * 4500
print(total)
```

`3`을 입력하면 13500이 아니라 **`"3"`을 4500번 반복한 글자**가 화면을 가득 채웁니다(`33333333...`, 4500글자). 더하기를 하면 그나마 에러가 나서 알 수 있습니다.

```python
# plus_err.py
cups = input("몇 잔 드릴까요? ")
print(cups + 1)
```

```text
몇 잔 드릴까요? 3
Traceback (most recent call last):
  File "C:\py-practice\plus_err.py", line 3, in <module>
    print(cups + 1)
          ~~~~~^~~
TypeError: can only concatenate str (not "int") to str
```

### 숫자로 입력받기: int(input())

입력받은 문자열을 계산에 쓰려면 `int()`나 `float()`로 바꿉니다. 보통 한 줄로 겹쳐 씁니다.

```python
# int_in.py
cups = int(input("몇 잔 드릴까요? "))
total = cups * 4500
print(f"합계: {total:,}원")
```

```text
몇 잔 드릴까요? 3
합계: 13,500원
```

`int(input("..."))`는 **안쪽부터** 실행됩니다. `input()`이 문자열 `"3"`을 돌려주고, `int()`가 그것을 정수 3으로 바꿉니다.

```mermaid
flowchart LR
  a["input('몇 잔 드릴까요? ')"] -->|"'3' (문자열)"| b["int('3')"]
  b -->|"3 (정수)"| c["cups = 3"]
  c --> d["cups * 4500 = 13500"]
```

`int()`는 앞뒤 공백을 알아서 무시하므로 ` 3 `처럼 공백을 섞어 입력해도 됩니다. 이 PC에서 ` 3 `을 넣어 실행한 결과도 `합계: 13,500원`이었습니다.

소수가 필요하면 `float()`을 씁니다.

```python
# float_in.py
height = float(input("키(cm)를 입력하세요: "))
weight = float(input("몸무게(kg)를 입력하세요: "))
bmi = weight / (height / 100) ** 2
print(f"BMI: {bmi:.1f}")
```

```text
키(cm)를 입력하세요: 170
몸무게(kg)를 입력하세요: 65
BMI: 22.5
```

`input()`을 여러 번 쓰면 위에서부터 차례로 하나씩 입력을 받습니다.

### 잘못된 입력: ValueError

사용자는 언제나 예상과 다른 것을 입력합니다. `int_in.py`에 여러 값을 넣어 봅시다.

**숫자가 아닌 글자**

```text
몇 잔 드릴까요? 두 잔
Traceback (most recent call last):
  File "C:\py-practice\int_in.py", line 2, in <module>
    cups = int(input("몇 잔 드릴까요? "))
           ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '두 잔'
```

위치 표시(`~~~^^^^`)가 `int(...)` 부분을 가리킵니다. `input()`은 성공했고, `int()`가 `'두 잔'`을 바꾸지 못했다는 뜻입니다. 에러 메시지 끝에 **사용자가 실제로 입력한 값**(`'두 잔'`)이 따옴표와 함께 나오므로 무엇이 문제였는지 바로 알 수 있습니다.

**아무것도 안 치고 Enter**

```text
몇 잔 드릴까요? 
Traceback (most recent call last):
  File "C:\py-practice\int_in.py", line 2, in <module>
    cups = int(input("몇 잔 드릴까요? "))
           ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: ''
```

빈 문자열(`''`)은 숫자로 바꿀 수 없습니다.

**소수점이 있는 숫자**

```text
몇 잔 드릴까요? 2.5
Traceback (most recent call last):
  File "C:\py-practice\int_in.py", line 2, in <module>
    cups = int(input("몇 잔 드릴까요? "))
           ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '2.5'
```

`int()`는 정수 모양의 문자열만 받습니다. 소수를 허용하려면 `float()`을 씁니다.

| 입력 | `int(입력)` | `float(입력)` |
|---|---|---|
| `3` | `3` | `3.0` |
| ` 3 `(앞뒤 공백) | `3` | `3.0` |
| `2.5` | `ValueError` | `2.5` |
| `-7` | `-7` | `-7.0` |
| `1,000` | `ValueError` | `ValueError` |
| `두 잔` | `ValueError` | `ValueError` |
| (빈 입력) | `ValueError` | `ValueError` |

지금 단계에서는 에러 메시지를 읽고 "아, 숫자가 아닌 것을 넣었구나"를 알면 충분합니다. 잘못된 입력이 들어와도 프로그램이 멈추지 않고 "다시 입력해 주세요"라고 묻게 만드는 방법은 [while 반복](../part2-flow/03-while)과 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.

::: info 입력이 아예 없을 때: EOFError
입력을 파이프나 파일로 넣었는데 내용이 비어 있으면(키보드 입력이라면 Windows에서 Ctrl + Z 다음 Enter, macOS · Linux에서 Ctrl + D를 누른 경우) `input()` 자체가 실패합니다. 이 PC에서 빈 입력을 넣어 실행한 결과의 마지막 줄은 다음과 같았습니다.

```text
EOFError: EOF when reading a line
```

"한 줄을 읽는 중에 입력의 끝(EOF, End Of File)을 만났다"는 뜻입니다. 자동화 스크립트에서 `input()`을 쓰면 이런 일이 생기므로, 사람이 없는 환경에서 도는 프로그램은 입력 대신 명령줄 인수나 설정 파일을 씁니다.
:::

### 입력 정리하기: strip()과 기본값

문자열 입력은 앞뒤 공백을 지우고 쓰는 것이 안전합니다. 이름처럼 비워 둘 수 있는 입력에는 [연산자 레슨](./03-operators)의 `or`로 기본값을 정할 수 있습니다.

```python
name = input("이름: ").strip() or "고객"
```

- 사용자가 `  김하나  `라고 치면 `"김하나"`가 됩니다.
- 아무것도 안 치거나 공백만 치면 `strip()` 결과가 빈 문자열이라 `"고객"`이 됩니다.

### 한 줄에 여러 값 입력받기

`input()`은 한 줄을 통째로 받으므로, 여러 값을 한 줄에 받으려면 `split()`으로 나눕니다.

```python
# two_in.py
line = input("메뉴와 수량을 공백으로 구분해 입력하세요: ")
menu, count_text = line.split()
count = int(count_text)
print(f"{menu} {count}잔 주문 완료")
```

```text
메뉴와 수량을 공백으로 구분해 입력하세요: 라테 2
라테 2잔 주문 완료
```

`line.split()`은 `['라테', '2']`를 돌려주고, [변수 레슨](./01-variables)에서 배운 언패킹으로 두 변수에 나눠 담았습니다. 값의 개수가 맞지 않으면 에러가 납니다.

```text
메뉴와 수량을 공백으로 구분해 입력하세요: 라테
Traceback (most recent call last):
  File "C:\py-practice\two_in.py", line 3, in <module>
    menu, count_text = line.split()
    ^^^^^^^^^^^^^^^^
ValueError: not enough values to unpack (expected 2, got 1)
```

"풀어 담을 값이 모자란다(2개를 기대했는데 1개)." 입력 형식이 정해져 있다면 안내 문구에 예시를 함께 적어 주면 이런 실수가 줄어듭니다(예: `메뉴와 수량 (예: 라테 2): `).

두 숫자를 한 줄로 받는 예입니다.

```python
# sum2.py
a_text, b_text = input("두 수를 공백으로 구분해 입력: ").split()
a = int(a_text)
b = int(b_text)
print(f"{a} + {b} = {a + b}")
print(f"{a} // {b} = {a // b}, 나머지 {a % b}")
```

```text
두 수를 공백으로 구분해 입력: 17 5
17 + 5 = 22
17 // 5 = 3, 나머지 2
```

### print() 다시 보기: sep와 end

`print()`는 지금까지 써 온 것보다 기능이 많습니다. 두 가지 **키워드 인수**(이름을 붙여 넘기는 인수, `이름=값` 모양)를 알아 둡니다.

| 인수 | 뜻 | 기본값 |
|---|---|---|
| `sep` | 값과 값 **사이**에 넣을 문자열(separator) | `" "`(공백 하나) |
| `end` | 모든 값을 출력한 뒤 **끝에** 붙일 문자열 | `"\n"`(줄바꿈) |

**sep: 값 사이 구분자**

```python
>>> print("한빛", "카페", "본점")
한빛 카페 본점
>>> print("한빛", "카페", "본점", sep="")
한빛카페본점
>>> print("2026", "11", "30", sep="-")
2026-11-30
>>> print("아메리카노", "라테", "모카", sep=", ")
아메리카노, 라테, 모카
>>> print("a", "b", sep="\n")
a
b
```

`print`에 쉼표로 값을 넘기면 공백이 들어가던 이유가 바로 `sep`의 기본값이 공백이기 때문입니다.

**end: 끝 글자**

기본값이 줄바꿈이라서 `print`를 부를 때마다 줄이 바뀌었습니다. `end`를 바꾸면 다음 `print`가 **같은 줄에 이어서** 출력됩니다.

```python
>>> print("로딩 중", end="")
로딩 중>>> print("...", end=" ")
... >>> print("완료")
완료
>>> print()

```

REPL에서는 줄바꿈이 없어서 다음 `>>>`가 같은 줄에 붙어 보입니다. 파일로 실행하면 이렇게 깔끔하게 이어집니다.

```python
# sepend.py
year, month, day = "2026", "11", "30"
print(year, month, day, sep="-")
print(year, month, day, sep="/", end=" (월)\n")
print("1단계", end=" → ")
print("2단계", end=" → ")
print("3단계")
```

```text
2026-11-30
2026/11/30 (월)
1단계 → 2단계 → 3단계
```

- `end`를 바꿀 때 줄바꿈도 원하면 `end=" (월)\n"`처럼 `\n`을 직접 넣습니다.
- 인수 없이 `print()`만 부르면 빈 줄 하나를 출력합니다.

`sep`과 `end`는 함께 쓸 수 있고, 순서는 상관없습니다.

```python
>>> print("가격:", 4500, "원", sep=" ", end="!\n")
가격: 4500 원!
>>> print("한 줄", "두 값", sep=" | ", end=" <끝>\n")
한 줄 | 두 값 <끝>
```

::: tip print의 쉼표와 f-string, 언제 무엇을?
- 값 몇 개를 빠르게 확인할 때: `print("합계:", total)`
- 출력 모양을 정확히 정해야 할 때: `print(f"합계: {total:,}원")`
- 같은 구분자로 여러 값을 이을 때: `print(a, b, c, sep=", ")` 또는 `", ".join(...)`

실제 프로그램의 최종 출력은 대부분 f-string으로 씁니다.
:::

### 입력 → 처리 → 출력: 주문 계산기

지금까지 배운 것을 모두 모아 한빛 카페 주문 계산기를 만듭니다.

```mermaid
flowchart TD
  i1["입력: 이름, 아메리카노 잔 수, 카페라테 잔 수<br/>input() + strip()"] --> c1["형 변환<br/>int()"]
  c1 --> p1["처리: 합계, 포인트 계산<br/>산술 연산자"]
  p1 --> o1["출력: 주문 내역<br/>f-string 서식 + print sep · end"]
```

이름과 잔 수를 입력받아 정수로 바꾸고, 합계와 적립 포인트를 계산한 뒤, f-string과 `print()`의 `sep` · `end`로 주문 내역을 출력합니다.

```python
# cafe_order.py
# 한빛 카페 주문 계산기: 입력 → 형 변환 → 계산 → 서식 출력
AMERICANO_PRICE = 4500
LATTE_PRICE = 5000
POINT_RATE = 0.05

print("=" * 30)
print("한빛 카페 주문 계산기".center(26))
print("=" * 30)

name = input("이름: ").strip() or "고객"
americano = int(input("아메리카노 몇 잔? ").strip())
latte = int(input("카페라테 몇 잔? ").strip())

total = AMERICANO_PRICE * americano + LATTE_PRICE * latte
point = int(total * POINT_RATE)

print("-" * 30)
print(f"{name}님 주문 내역")
print(f"아메리카노 {americano}잔", f"{AMERICANO_PRICE * americano:,}원", sep=" : ")
print(f"카페라테 {latte}잔", f"{LATTE_PRICE * latte:,}원", sep=" : ")
print(f"합계 : {total:,}원")
print(f"적립 예정 포인트 : {point:,}점 ({POINT_RATE:.0%})")
print("-" * 30)
print("감사합니다", end="")
print("!")
```

이름 `김하나`, 아메리카노 `2`, 카페라테 `1`을 입력했을 때입니다.

```text
==============================
       한빛 카페 주문 계산기       
==============================
이름: 김하나
아메리카노 몇 잔? 2
카페라테 몇 잔? 1
------------------------------
김하나님 주문 내역
아메리카노 2잔 : 9,000원
카페라테 1잔 : 5,000원
합계 : 14,000원
적립 예정 포인트 : 700점 (5%)
------------------------------
감사합니다!
```

이름을 비워 두고(Enter만), 아메리카노 `0`, 카페라테 `3`을 입력하면 주문 내역 첫 줄이 `고객님 주문 내역`이 되고 합계는 `15,000원`, 포인트는 `750점`이 됩니다.

코드에서 눈여겨볼 점입니다.

- **가격과 적립률을 상수**(대문자 이름)로 맨 위에 모았습니다. 가격이 바뀌면 이 부분만 고칩니다.
- `"한빛 카페 주문 계산기".center(26)`은 문자열을 26칸 가운데에 놓는 메서드입니다. f-string의 `:^26`과 같은 일을 합니다. 한글이라 화면에서는 정확히 가운데로 보이지 않을 수 있습니다([문자열 메서드](./05-string-methods)의 한글 정렬 주의 참고).
- 포인트는 `int()`로 소수점 아래를 버렸습니다.
- 숫자 대신 글자를 입력하면 `ValueError`로 멈춥니다. 예를 들어 아메리카노에 `두`를 입력하면 `ValueError: invalid literal for int() with base 10: '두'`가 납니다. 다시 묻도록 만드는 것은 Part 2와 Part 4의 몫입니다.

## 자주 하는 실수

### 실수 1: input() 결과를 그대로 계산

```python
# plus_err.py
cups = input("몇 잔 드릴까요? ")
print(cups + 1)
```

```text
몇 잔 드릴까요? 3
Traceback (most recent call last):
  File "C:\py-practice\plus_err.py", line 3, in <module>
    print(cups + 1)
          ~~~~~^~~
TypeError: can only concatenate str (not "int") to str
```

- **원인**: `input()`은 항상 문자열을 돌려줍니다. 곱하기(`*`)였다면 에러 없이 글자가 반복되어 더 찾기 어렵습니다.
- **해결**: `cups = int(input("몇 잔 드릴까요? "))`처럼 바로 형 변환합니다.

### 실수 2: 숫자가 아닌 입력

```text
몇 잔 드릴까요? 두 잔
Traceback (most recent call last):
  File "C:\py-practice\int_in.py", line 2, in <module>
    cups = int(input("몇 잔 드릴까요? "))
           ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '두 잔'
```

- **원인**: `int()`가 바꿀 수 없는 문자열이 들어왔습니다. 빈 입력(`''`), 소수(`'2.5'`), 쉼표(`'1,000'`)도 같은 에러입니다.
- **해결**: 안내 문구에 형식을 분명히 적고(`몇 잔 드릴까요? (숫자만): `), 쉼표가 들어올 수 있으면 `.replace(",", "")`로 지운 뒤 바꿉니다. 소수가 필요하면 `float()`을 씁니다. 잘못된 입력에 대비하는 방법은 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.

### 실수 3: split() 결과의 개수가 맞지 않음

```text
메뉴와 수량을 공백으로 구분해 입력하세요: 라테
Traceback (most recent call last):
  File "C:\py-practice\two_in.py", line 3, in <module>
    menu, count_text = line.split()
    ^^^^^^^^^^^^^^^^
ValueError: not enough values to unpack (expected 2, got 1)
```

- **원인**: 값 두 개를 기대했는데 하나만 입력했습니다. 반대로 `카페 라테 2`처럼 공백이 더 있으면 `too many values to unpack`이 납니다.
- **해결**: 안내 문구에 예시를 적습니다. 메뉴 이름에 공백이 들어갈 수 있다면 쉼표 같은 다른 구분자를 쓰고 `split(",")`으로 나눕니다.

### 실수 4: end를 바꾼 뒤 줄바꿈을 잊음

```python
# end_mistake.py
print("합계:", 14000, end="원")
print("감사합니다")
```

```text
합계: 14000원감사합니다
```

- **원인**: `end="원"`으로 바꾸면서 기본값이던 줄바꿈이 사라져 다음 `print`가 같은 줄에 붙었습니다.
- **해결**: 줄바꿈도 원하면 `end="원\n"`처럼 `\n`을 함께 씁니다. 이런 경우는 `print(f"합계: {14000}원")`처럼 f-string으로 쓰는 쪽이 더 분명합니다.

### 실수 5: 안내 문구 끝에 공백이 없음

```python
name = input("이름을 입력하세요:")
```

- **증상**: 화면에 `이름을 입력하세요:김하나`처럼 입력한 글자가 콜론에 딱 붙어 보입니다.
- **원인**: `input()`은 안내 문구를 그대로 출력하고 바로 그 뒤에서 입력을 받습니다.
- **해결**: 안내 문구 끝에 공백을 넣습니다(`"이름을 입력하세요: "`). 사소하지만 사용자가 보는 화면의 품질을 좌우합니다.

## 직접 해 보기

### 문제 1 ⭐ 내년 나이

이름과 나이를 입력받아 `이두리님은 내년에 30살이 됩니다.`처럼 출력하는 `age.py`를 써 보세요.

::: details 정답 보기
```python
# age.py
name = input("이름: ")
age = int(input("나이: "))
print(f"{name}님은 내년에 {age + 1}살이 됩니다.")
```

```text
이름: 이두리
나이: 29
이두리님은 내년에 30살이 됩니다.
```

`age`를 `int()`로 바꾸지 않으면 `age + 1`에서 `TypeError`가 납니다.
:::

### 문제 2 ⭐ 방 넓이

가로와 세로(m, 소수 가능)를 입력받아 넓이를 소수 둘째 자리까지, 평수(1평 = 3.3058㎡)를 소수 첫째 자리까지 출력해 보세요.

::: details 정답 보기
```python
# area.py
width = float(input("가로(m): "))
height = float(input("세로(m): "))
area = width * height
print(f"넓이: {area:.2f}㎡ (약 {area / 3.3058:.1f}평)")
```

```text
가로(m): 4.5
세로(m): 3.2
넓이: 14.40㎡ (약 4.4평)
```
:::

### 문제 3 ⭐⭐ sep와 end 연습

변수 `year, month, day = "2026", "11", "30"`을 써서 `print()`의 `sep`과 `end`만으로 다음 세 줄을 출력해 보세요(f-string 금지).

```text
2026-11-30
2026/11/30 (월)
1단계 → 2단계 → 3단계
```

::: details 정답 보기
```python
# sepend.py
year, month, day = "2026", "11", "30"
print(year, month, day, sep="-")
print(year, month, day, sep="/", end=" (월)\n")
print("1단계", end=" → ")
print("2단계", end=" → ")
print("3단계")
```

```text
2026-11-30
2026/11/30 (월)
1단계 → 2단계 → 3단계
```
:::

### 문제 4 ⭐⭐ 한 줄로 두 수 입력

두 정수를 한 줄에 공백으로 구분해 입력받아, 합과 몫 · 나머지를 출력해 보세요. `17 5`를 입력하면 다음처럼 나와야 합니다.

```text
17 + 5 = 22
17 // 5 = 3, 나머지 2
```

::: details 정답 보기
```python
# sum2.py
a_text, b_text = input("두 수를 공백으로 구분해 입력: ").split()
a = int(a_text)
b = int(b_text)
print(f"{a} + {b} = {a + b}")
print(f"{a} // {b} = {a // b}, 나머지 {a % b}")
```

```text
두 수를 공백으로 구분해 입력: 17 5
17 + 5 = 22
17 // 5 = 3, 나머지 2
```

두 번째 수에 `0`을 넣으면 `ZeroDivisionError`가 납니다. 이것을 막는 방법은 [조건문 레슨](../part2-flow/01-if)에서 배웁니다.
:::

### 문제 5 ⭐⭐⭐ 바다 서점 할인 계산기

책 제목, 정가(쉼표를 넣어 입력해도 되게), 할인율(%)을 입력받아 다음 모양으로 출력하는 `sale.py`를 써 보세요. 할인액은 원 단위 아래를 버립니다.

```text
[파이썬 첫걸음]
정가       28,000원
할인        2,800원 (10%)
결제액     25,200원
```

::: details 정답 보기
```python
# sale.py
# 바다 서점 할인 계산기
title = input("책 제목: ").strip()
price = int(input("정가(원): ").replace(",", "").strip())
rate = float(input("할인율(%): ").strip()) / 100

discount = int(price * rate)
pay = price - discount

print(f"[{title}]")
print(f"정가   {price:>10,}원")
print(f"할인   {discount:>10,}원 ({rate:.0%})")
print(f"결제액 {pay:>10,}원")
```

입력 예와 실행 결과입니다.

```text
책 제목: 파이썬 첫걸음
정가(원): 28,000
할인율(%): 10
[파이썬 첫걸음]
정가       28,000원
할인        2,800원 (10%)
결제액     25,200원
```

- 정가 입력의 쉼표를 `replace`로 지운 뒤 `int()`로 바꿨습니다.
- 할인율은 `10`처럼 퍼센트 숫자로 받아 100으로 나눠 `0.1`로 만들고, 출력할 때 `:.0%`로 다시 `10%`로 보여 줍니다.
- "정가", "할인"은 2글자, "결제액"은 3글자라서 레이블 뒤 공백 수를 다르게 해 숫자 칸을 맞췄습니다. 한글 레이블은 화면 폭이 영문과 달라 서식 지정자로 맞추기 어렵기 때문입니다.
:::

## 확인 퀴즈

1. `input()`이 돌려주는 값의 자료형은 무엇인가요? 숫자를 입력해도 같은가요?
2. `cups = input()`에 `3`을 입력한 뒤 `cups * 2`를 하면 결과는 무엇인가요?
3. `int(input())`에 `2.5`를 입력하면 어떤 에러가 나고, 소수를 받으려면 무엇을 써야 하나요?
4. `print("a", "b", "c", sep="-")`의 출력은 무엇인가요?
5. `print("로딩", end="")` 다음에 `print("완료")`를 실행하면 어떻게 출력되나요?

::: details 정답 보기
1. `str`(문자열)입니다. 숫자를 입력해도 문자열입니다.
2. `'33'`(글자 반복). 숫자 6을 원하면 `int()`로 바꿔야 합니다.
3. `ValueError: invalid literal for int() with base 10: '2.5'`가 납니다. `float(input())`을 씁니다.
4. `a-b-c`
5. `로딩완료`가 한 줄에 출력됩니다.
:::

## 정리

- `input("안내 문구: ")`는 Enter까지 기다렸다가 친 내용을 **항상 문자열**로 돌려줍니다. 안내 문구 끝에는 공백을 둡니다.
- 계산에 쓰려면 `int(input())` · `float(input())`으로 바꿉니다. 바꾸지 않으면 `TypeError`가 나거나, 더 나쁘게는 글자가 반복됩니다.
- 숫자가 아닌 입력 · 빈 입력 · `int()`에 소수 입력은 `ValueError`를 냅니다. 에러 메시지 끝에 실제 입력값이 보입니다.
- 문자열 입력은 `strip()`으로 정리하고, `input().split()`으로 한 줄에 여러 값을 받습니다.
- `print()`의 `sep`은 값 사이(기본 공백), `end`는 끝 글자(기본 줄바꿈)입니다.
- 입력 → 형 변환 → 계산 → 서식 출력이 모든 프로그램의 기본 흐름입니다.

## 다음 단계

Part 1을 마쳤습니다. 이제 값을 입력받아 계산하고 원하는 모양으로 출력할 수 있습니다. 다음 파트에서는 조건에 따라 다른 일을 하고(조건문), 같은 일을 반복하고(반복문), 코드를 함수로 묶는 법을 배웁니다. [Part 2. 흐름 제어와 함수](../part2-flow/)로 넘어갑니다.
