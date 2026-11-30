---
title: 문자열 메서드와 f-string
---

# 문자열 메서드와 f-string

<LessonMeta level="입문" :minutes="50" prev="문자열을 인덱싱 · 슬라이싱하고, 문자열이 불변이라는 것과 이스케이프 · raw string · 여러 줄 문자열을 배웠습니다." />

## 이번에 배울 것

- **메서드(method)** 가 무엇인지: 값 뒤에 점(`.`)을 찍고 부르는 함수
- 문자열 메서드는 **새 문자열을 돌려줄 뿐 원래 문자열을 바꾸지 않는다**는 것
- 다듬기: `strip` · `lstrip` · `rstrip`, `removeprefix` · `removesuffix`(3.9+)
- 나누고 합치기: `split` · `join`
- 바꾸고 찾기: `replace` · `find` · `rfind` · `index` · `count`
- 대소문자: `upper` · `lower` · `title` · `capitalize`
- 검사: `startswith` · `endswith` · `isdigit` · `isalpha` · `isspace`, 그리고 `in`
- 메서드 이어 쓰기(체이닝)
- **f-string**: `f"{변수}"`로 문장 조립하기, 중괄호 안에 식 쓰기
- **서식 지정자**: `:,`(천 단위 쉼표), `:.2f`(소수 자릿수), `:.1%`(백분율), `:>10` · `:<10` · `:^10`(정렬), `:05d`(0 채우기)
- **`=` 디버깅 문법**(3.8+): `f"{cups=}"`
- 중괄호 글자 그대로 출력하기, 예전 방식(`format()`, `%`)

## 먼저 알아 둘 것

- 문자열 인덱싱 · 슬라이싱과 **불변성**([문자열 기초](./04-strings))
- `int()`, `str()` 형 변환([자료형 레슨](./02-types))
- 이 레슨에는 `split()`의 결과로 **리스트**(`['a', 'b']`처럼 대괄호로 묶인 값)가 나옵니다. 리스트는 [Part 3](../part3-collections/01-list)에서 배우므로 지금은 "여러 값을 순서대로 담은 묶음이고, `[0]`, `[1]`로 꺼낼 수 있다" 정도로 이해하면 됩니다.

## 비유로 이해하기

문자열 메서드는 **복사기에 달린 기능 버튼**입니다.

원본 문서(문자열)를 복사기에 넣고 "여백 자르기(strip)", "확대(upper)", "특정 단어 가리기(replace)" 버튼을 누르면 **복사본**이 나옵니다. 원본은 그대로입니다. 그래서 결과를 쓰려면 복사본을 받아 들고(변수에 대입) 있어야 합니다. 받지 않으면 복사본은 그냥 버려집니다.

f-string은 **빈칸이 있는 양식지**입니다. "`___`님, 주문하신 `___` `___`잔 나왔습니다."라는 양식에 이름 · 메뉴 · 수량을 채워 넣어 완성된 문장을 만듭니다. 빈칸마다 "숫자는 천 단위 쉼표로", "오른쪽 정렬로 10칸" 같은 **채우는 방법**(서식 지정자)도 적어 둘 수 있습니다.

## 개념 설명

### 메서드란

**메서드(method)** 는 특정 자료형의 값에 딸린 함수입니다. `값.메서드이름(인수)` 모양으로 부릅니다.

```python
>>> "Hello Python".upper()
'HELLO PYTHON'
```

- `len(s)`처럼 값을 괄호 안에 넣는 것은 **함수**, `s.upper()`처럼 값 뒤에 점을 찍는 것은 **메서드**입니다.
- 메서드 이름 뒤의 **괄호를 빠뜨리면** 실행되지 않습니다(아래 "자주 하는 실수" 참고).
- 문자열 메서드의 전체 목록은 REPL에서 `help(str)`로 볼 수 있고, VS Code에서는 `s.`까지 치면 자동 완성 목록으로 보입니다.

### 메서드는 새 문자열을 돌려줍니다

[문자열 기초](./04-strings)에서 문자열은 불변이라고 배웠습니다. 그래서 문자열 메서드는 원래 문자열을 고치지 않고 **결과를 새 문자열로 돌려줍니다.**

```python
>>> name = "  김하나  "
>>> name.strip()
'김하나'
>>> name
'  김하나  '
```

`name.strip()`은 공백을 지운 새 문자열을 돌려줬지만, `name`은 여전히 공백이 있습니다. 결과를 쓰려면 **다시 대입**합니다.

```python
name = name.strip()
```

이 규칙은 이 레슨의 모든 메서드에 똑같이 적용됩니다.

### 다듬기: strip, lstrip, rstrip

`strip()`은 문자열 **양 끝의** 공백(스페이스, 탭, 줄바꿈)을 지웁니다. 가운데 공백은 건드리지 않습니다. `lstrip()`은 왼쪽(left)만, `rstrip()`은 오른쪽(right)만 지웁니다.

```python
>>> name = "  김하나  "
>>> name.strip()
'김하나'
>>> name.lstrip()
'김하나  '
>>> name.rstrip()
'  김하나'
>>> len(name), len(name.strip())
(7, 3)
```

사용자 입력이나 파일에서 읽은 글자에는 눈에 보이지 않는 공백 · 줄바꿈이 붙어 있는 경우가 많아서, **입력을 받으면 먼저 `strip()`** 하는 습관이 좋습니다.

괄호 안에 글자를 주면 공백 대신 그 글자들을 양 끝에서 지웁니다.

```python
>>> "***할인***".strip("*")
'할인'
```

**앞이나 뒤의 정해진 문자열만 떼기**는 `removeprefix()` · `removesuffix()`(3.9부터)를 씁니다.

```python
>>> "report_2026.xlsx".removesuffix(".xlsx")
'report_2026'
>>> "HB-0042".removeprefix("HB-")
'0042'
```

`strip(".xlsx")`는 "`.`, `x`, `l`, `s` 중 아무 글자나 양 끝에서 지워라"라는 뜻이라 의도와 다르게 동작할 수 있습니다. 정해진 문자열을 뗄 때는 `removesuffix`를 씁니다.

### 나누기: split

`split(구분자)`는 문자열을 구분자로 잘라 **리스트**로 돌려줍니다.

```python
>>> "아메리카노,라테,모카".split(",")
['아메리카노', '라테', '모카']
>>> "2026-11-30".split("-")
['2026', '11', '30']
```

괄호를 비우면 **공백(여러 칸도 하나로 취급)** 으로 나누고 양 끝 공백은 무시합니다.

```python
>>> "한빛 카페   본점".split()
['한빛', '카페', '본점']
```

두 번째 인수로 **최대 몇 번 자를지** 정할 수 있습니다.

```python
>>> "a,b,c,d".split(",", 1)
['a', 'b,c,d']
```

나눈 결과에서 하나를 꺼내려면 인덱스를 씁니다. `"2026-11-30".split("-")[0]`은 `'2026'`입니다.

### 합치기: join

`join()`은 `split()`의 반대입니다. **구분자 문자열**에 대고 부르고, 괄호 안에 합칠 문자열들(리스트)을 넣습니다.

```python
>>> menus = ["아메리카노", "라테", "모카"]
>>> ", ".join(menus)
'아메리카노, 라테, 모카'
>>> "-".join(["2026", "11", "30"])
'2026-11-30'
>>> "".join(["H", "B"])
'HB'
```

모양이 `구분자.join(목록)`이라서 처음엔 어색합니다. "**이 구분자로** 목록을 이어 붙여라"로 읽으면 기억하기 쉽습니다. 합칠 것들은 **모두 문자열**이어야 합니다(숫자가 섞이면 `TypeError`, 아래 "자주 하는 실수" 참고).

```mermaid
flowchart LR
  s["'아메리카노,라테,모카'"] -->|"split(',')"| l["['아메리카노', '라테', '모카']"]
  l -->|"', '.join(...)"| j["'아메리카노, 라테, 모카'"]
```

`split`은 문자열을 구분자로 잘라 리스트로 만들고, `join`은 리스트를 구분자로 이어 다시 문자열로 만듭니다. 둘을 이어 쓰면 구분자를 바꿀 수 있습니다.

### 바꾸기: replace

`replace(찾을 것, 바꿀 것)`은 찾은 부분을 **모두** 바꾼 새 문자열을 돌려줍니다.

```python
>>> "4,500원".replace(",", "")
'4500원'
>>> "4,500원".replace(",", "").replace("원", "")
'4500'
```

바꿀 것에 빈 문자열(`""`)을 주면 **지우기**가 됩니다. [자료형 레슨](./02-types)에서 `int("4,500")`이 `ValueError`를 냈던 문자열도 이렇게 정리하면 숫자로 바꿀 수 있습니다.

세 번째 인수로 **앞에서부터 몇 개만** 바꿀지 정합니다.

```python
>>> "사과 사과 사과".replace("사과", "배", 2)
'배 배 사과'
```

### 찾기: find, rfind, index, count

```python
>>> text = "한빛 카페 한빛 마켓"
>>> text.find("한빛")
0
>>> text.rfind("한빛")
6
>>> text.find("바다")
-1
>>> text.index("마켓")
9
>>> text.count("한빛")
2
```

| 메서드 | 하는 일 | 없을 때 |
|---|---|---|
| `find(x)` | 처음 나오는 위치(인덱스) | `-1` |
| `rfind(x)` | 마지막으로 나오는 위치 | `-1` |
| `index(x)` | 처음 나오는 위치 | `ValueError` |
| `count(x)` | 몇 번 나오는지 | `0` |
| `x in s` | 들어 있는지(True/False) | `False` |

"들어 있는지만" 알고 싶으면 `in`이 가장 읽기 쉽습니다. 위치가 필요하면 `find`, 반드시 있어야 하는 것을 찾을 때(없으면 에러로 알고 싶을 때)는 `index`를 씁니다.

```python
>>> text = "한빛 카페"
>>> text.index("바다")
Traceback (most recent call last):
  File "<python-input-1>", line 1, in <module>
    text.index("바다")
    ~~~~~~~~~~^^^^^^^^
ValueError: substring not found
```

"부분 문자열을 찾지 못했다." `find`의 `-1`은 인덱스로 쓰면 **마지막 글자**를 가리키므로, 결과를 확인하지 않고 슬라이싱에 쓰면 조용히 틀린 결과가 나옵니다. `find`를 쓸 때는 `-1`인지 먼저 확인합니다.

### 대소문자: upper, lower, title, capitalize

```python
>>> "Hello Python".upper()
'HELLO PYTHON'
>>> "Hello Python".lower()
'hello python'
>>> "hello python".title()
'Hello Python'
>>> "hello python".capitalize()
'Hello python'
```

영문에만 효과가 있고 한글은 그대로입니다. 가장 많이 쓰는 곳은 **대소문자를 무시한 비교**입니다.

```python
>>> "Apple" == "apple"
False
>>> "Apple".lower() == "apple"
True
```

사용자가 `Y`, `y`, `YES` 중 무엇을 입력할지 모를 때 `answer.lower()`로 바꾼 뒤 비교합니다.

### 검사: startswith, endswith, isdigit 등

`True` · `False`를 돌려주는 메서드들입니다.

```python
>>> "report_2026.xlsx".endswith(".xlsx")
True
>>> "report_2026.xlsx".endswith((".xlsx", ".csv"))
True
>>> "HB-2026".startswith("HB")
True
```

`endswith`에 괄호로 여러 후보를 묶어 주면(튜플) "그중 하나로 끝나는가"를 검사합니다. 파일 확장자를 고를 때 편합니다.

```python
>>> "12345".isdigit()
True
>>> "12a45".isdigit()
False
>>> "-5".isdigit()
False
>>> "카페".isalpha()
True
>>> "   ".isspace()
True
```

| 메서드 | True인 경우 |
|---|---|
| `isdigit()` | 모든 글자가 숫자 |
| `isalpha()` | 모든 글자가 문자(한글 · 영문 등) |
| `isspace()` | 모든 글자가 공백 |
| `isupper()` · `islower()` | 영문이 모두 대문자 · 소문자 |

`isdigit()`은 입력이 정수인지 미리 확인할 때 쓰지만, **음수 부호(`-`)나 소수점이 있으면 `False`** 라는 점에 주의합니다. 숫자 변환이 가능한지 확실히 확인하는 방법은 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.

자릿수를 0으로 채우는 `zfill()`도 알아 두면 편합니다.

```python
>>> "42".zfill(5)
'00042'
```

### 메서드 이어 쓰기(체이닝)

메서드는 새 문자열을 돌려주므로, 그 결과에 바로 다음 메서드를 이어 부를 수 있습니다.

```python
>>> "  Hello, World  ".strip().lower().replace(",", "")
'hello world'
```

왼쪽부터 차례로 `strip()` → `lower()` → `replace()`가 적용됩니다. 너무 길게 이으면 읽기 어려우므로 서너 개를 넘으면 중간 결과를 변수에 담습니다.

여러 메서드를 엮어 지저분한 입력 한 줄을 정리해 봅시다.

```python
# clean.py
# 한빛 마켓 주문 한 줄을 정리하는 예
raw = "  김하나 , 사과 , 3 , 1,200원  "

parts = raw.split(",")
print(parts)

name = parts[0].strip()
item = parts[1].strip()
count = int(parts[2].strip())
price_text = (parts[3] + parts[4]).strip()
price = int(price_text.replace("원", ""))

print(f"{name}님 / {item} {count}개 / 단가 {price:,}원 / 합계 {count * price:,}원")
```

```text
['  김하나 ', ' 사과 ', ' 3 ', ' 1', '200원  ']
김하나님 / 사과 3개 / 단가 1,200원 / 합계 3,600원
```

가격 `1,200원`의 쉼표 때문에 `split(",")`이 다섯 조각으로 나눈 것을 보세요. 구분자와 같은 글자가 데이터 안에 들어 있으면 이런 문제가 생깁니다. 그래서 실제 CSV 파일은 문자열 `split` 대신 `csv` 모듈로 읽습니다([CSV 파일 다루기](../part4-files-errors/05-csv)). 마지막 줄의 `f"..."`가 이제 배울 f-string입니다.

### f-string: 문장 조립하기

문자열 앞에 **`f`** 를 붙이고, 안에 **중괄호 `{ }`** 로 변수나 식을 넣으면 그 값이 채워진 문자열이 만들어집니다. **f-string**(formatted string literal, 3.6부터)이라고 합니다.

```python
>>> name = "김하나"
>>> cups = 2
>>> price = 4500
>>> f"{name}님, 주문 {cups}잔"
'김하나님, 주문 2잔'
>>> f"합계: {cups * price}원"
'합계: 9000원'
>>> f"이름 길이: {len(name)}"
'이름 길이: 3'
```

- 중괄호 안에는 변수뿐 아니라 **계산식, 함수 호출, 메서드 호출** 등 값이 되는 것은 무엇이든 쓸 수 있습니다.
- 숫자를 `str()`로 바꾸지 않아도 됩니다. f-string이 알아서 문자열로 바꿉니다.
- `print`에 쉼표로 넘길 때와 달리 **공백이 자동으로 들어가지 않으므로** `2잔`처럼 원하는 모양을 그대로 만들 수 있습니다.

[변수 레슨](./01-variables)의 마지막 문제에서 `2 잔`으로 띄어졌던 출력을 f-string으로 고치면 이렇습니다.

```python
# fix_me2.py
shop_name = "한빛 카페"
menu = "아메리카노"
cups = 2
total = 4500 * cups
print(f"{shop_name} {menu} {cups}잔: {total}원")
```

```text
한빛 카페 아메리카노 2잔: 9000원
```

f-string은 지금 Python에서 문자열을 조립하는 **표준 방법**입니다. 이 위키도 앞으로 출력에 f-string을 주로 씁니다.

### 서식 지정자: 숫자 모양 다듬기

중괄호 안에서 값 뒤에 **콜론(`:`)** 을 쓰고 **서식 지정자(format specifier)** 를 붙이면 출력 모양을 정할 수 있습니다.

**천 단위 쉼표 `:,`**

```python
>>> total = 1234567
>>> f"{total:,}원"
'1,234,567원'
>>> f"{total:_}"
'1_234_567'
```

**소수 자릿수 `:.Nf`** (N자리까지 반올림해서 표시)

```python
>>> rate = 0.12345
>>> f"{rate:.2f}"
'0.12'
>>> f"{3.14159:.3f}"
'3.142'
>>> f"{1234567.891:,.2f}"
'1,234,567.89'
```

`:,.2f`처럼 쉼표와 자릿수를 함께 쓸 수 있습니다. [자료형 레슨](./02-types)의 부동소수점 오차도 출력할 때 `:.2f`로 자릿수를 정하면 보이지 않습니다.

**백분율 `:.N%`** (100을 곱하고 % 기호를 붙임)

```python
>>> f"{rate:.1%}"
'12.3%'
```

**0으로 채우기 `:0Nd`** (전체 N자리, 빈자리는 0)

```python
>>> f"{7:03d}"
'007'
```

`d`는 정수(decimal)라는 뜻입니다. 주문 번호, 날짜(`05`월)를 만들 때 씁니다.

### 서식 지정자: 정렬

`:>N`은 N칸 안에 **오른쪽 정렬**, `:<N`은 **왼쪽 정렬**, `:^N`은 **가운데 정렬**입니다. 정렬 기호 앞에 글자를 쓰면 빈칸을 그 글자로 채웁니다.

```python
>>> f"[{'latte':>10}]"
'[     latte]'
>>> f"[{'라테':<10}]"
'[라테        ]'
>>> f"[{'라테':^10}]"
'[    라테    ]'
>>> f"[{'latte':*^11}]"
'[***latte***]'
>>> f"[{4500:>8,}]"
'[   4,500]'
>>> f"[{4500:<8}]"
'[4500    ]'
```

- 대괄호는 칸 범위를 눈으로 보려고 붙인 것입니다.
- 숫자는 기본이 오른쪽 정렬, 문자열은 기본이 왼쪽 정렬입니다.
- 정렬과 쉼표를 함께 쓸 때는 `:>8,`처럼 정렬 → 너비 → 쉼표 순서로 씁니다.

칸 너비를 변수로 정할 수도 있습니다. 중괄호 안에 중괄호를 한 번 더 씁니다.

```python
>>> width = 8
>>> f"[{'모카':>{width}}]"
'[      모카]'
```

서식 지정자를 모아서 영수증 표를 만들어 봅니다.

```python
# menu_table.py
shop = "Hanbit Cafe"
item1, price1, qty1 = "Americano", 4500, 2
item2, price2, qty2 = "Latte", 5000, 1
item3, price3, qty3 = "Cheesecake", 6500, 1

total = price1 * qty1 + price2 * qty2 + price3 * qty3
discount_rate = 0.1
pay = total * (1 - discount_rate)

print(f"{shop:=^32}")
print(f"{'item':<12}{'price':>8}{'qty':>4}{'sum':>8}")
print(f"{item1:<12}{price1:>8,}{qty1:>4}{price1 * qty1:>8,}")
print(f"{item2:<12}{price2:>8,}{qty2:>4}{price2 * qty2:>8,}")
print(f"{item3:<12}{price3:>8,}{qty3:>4}{price3 * qty3:>8,}")
print("-" * 32)
print(f"{'total':<12}{total:>20,}")
print(f"{'discount':<12}{discount_rate:>20.0%}")
print(f"{'pay':<12}{pay:>20,.0f}")
```

```text
==========Hanbit Cafe===========
item           price qty     sum
Americano      4,500   2   9,000
Latte          5,000   1   5,000
Cheesecake     6,500   1   6,500
--------------------------------
total                     20,500
discount                     10%
pay                       18,450
```

::: warning 한글은 정렬이 어긋나 보일 수 있습니다
위 예제는 일부러 영문을 썼습니다. 서식 지정자의 너비는 **글자 수**로 세는데, 한글은 화면에서 영문보다 두 배 넓게 표시됩니다. 그래서 `f"{'라테':<10}"`은 Python 기준으로는 10칸이지만 화면에서는 12칸 너비로 보여서, 한글과 영문이 섞인 표는 줄이 맞지 않습니다. 화면 표시 폭을 계산하려면 `unicodedata.east_asian_width()`를 쓰는 방법이 있지만 입문 범위를 넘으므로, 표를 맞춰야 할 때는 엑셀 · CSV로 내보내는 방법([엑셀과 CSV 보고서](../part10-practice/02-excel-csv-report))을 권합니다.
:::

### 서식 지정자 정리

| 서식 | 뜻 | 예 | 결과 |
|---|---|---|---|
| `:,` | 천 단위 쉼표 | `f"{1234567:,}"` | `1,234,567` |
| `:.2f` | 소수 둘째 자리까지 | `f"{0.12345:.2f}"` | `0.12` |
| `:,.2f` | 쉼표 + 소수 둘째 자리 | `f"{1234567.891:,.2f}"` | `1,234,567.89` |
| `:.1%` | 백분율, 소수 첫째 자리 | `f"{0.12345:.1%}"` | `12.3%` |
| `:03d` | 3자리, 빈자리 0 | `f"{7:03d}"` | `007` |
| `:>10` | 10칸 오른쪽 정렬 | `f"{'latte':>10}"` | `     latte` |
| `:<10` | 10칸 왼쪽 정렬 | `f"{4500:<8}"` | `4500    ` |
| `:^10` | 10칸 가운데 정렬 | `f"{'라테':^10}"` | `    라테    ` |
| `:*^11` | 가운데 정렬, 빈칸은 `*` | `f"{'latte':*^11}"` | `***latte***` |

서식 지정자의 전체 문법은 공식 문서의 "Format Specification Mini-Language"에 있습니다.

### `=` 디버깅 문법 (3.8+)

중괄호 안의 식 뒤에 **`=`** 를 붙이면 "식 = 값" 모양으로 출력합니다. 프로그램이 이상하게 동작할 때 변수 값을 빠르게 확인하는 데 아주 편합니다(Python 3.8부터).

```python
>>> cups = 2
>>> f"{cups=}"
'cups=2'
>>> f"{cups * price=}"
'cups * price=9000'
>>> f"{cups * price = }"
'cups * price = 9000'
>>> f"{name=}"
"name='김하나'"
>>> f"{rate=:.2f}"
'rate=0.12'
```

- `=` 앞뒤에 공백을 넣으면 출력에도 그대로 공백이 들어갑니다.
- 문자열 값은 따옴표가 붙어 나와서(`name='김하나'`) 앞뒤 공백이 섞여 있는지 바로 보입니다. 이것은 `!r`(개발자용 표현, repr)이 자동으로 적용되기 때문입니다.
- `=` 뒤에 서식 지정자를 이어 쓸 수 있습니다(`rate=:.2f`).

`!r`을 따로 쓸 수도 있습니다.

```python
>>> f"{name!r}"
"'김하나'"
```

디버깅용 `print(f"{x=}")`는 확인이 끝나면 지웁니다. 남겨 둘 기록이라면 [logging 레슨](../part5-modules/05-logging)의 로그를 씁니다.

### 중괄호를 글자 그대로 출력하기

f-string 안에서 중괄호 자체를 글자로 찍고 싶으면 **중괄호를 두 번 겹쳐** 씁니다. 여는 중괄호는 여는 중괄호 두 개로, 닫는 중괄호는 닫는 중괄호 두 개로 씁니다.

```python
>>> f"{{name}}은 그대로 출력"
'{name}은 그대로 출력'
>>> f"{'중괄호'} {{ }}"
'중괄호 { }'
```

JSON 모양의 문자열을 f-string으로 만들 때 이 규칙이 필요하지만, JSON은 문자열로 조립하지 말고 `json` 모듈을 쓰는 것이 안전합니다([JSON 다루기](../part4-files-errors/06-json)).

::: info 3.12부터 더 자유로워진 f-string
Python 3.12부터는 f-string 중괄호 안에서 **바깥과 같은 종류의 따옴표**를 쓸 수 있고, 역슬래시와 주석도 쓸 수 있게 되었습니다. 예를 들어 3.12 이상에서는 큰따옴표 f-string 안에서 `", ".join(menus)`처럼 큰따옴표를 다시 써도 됩니다. 3.11 이하에서도 동작하는 코드를 쓰려면 이 위키의 예제처럼 **안쪽에는 작은따옴표**를 씁니다.
:::

### 예전 방식: format()과 %

오래된 코드나 자료에서는 다음 두 방식도 보게 됩니다. 결과는 f-string과 같습니다.

```python
>>> "{}님 {}잔".format("이두리", 3)
'이두리님 3잔'
>>> "%s님 %d잔" % ("이두리", 3)
'이두리님 3잔'
```

새로 쓰는 코드에는 f-string을 씁니다. 단, 로그 메시지(`logging`)에서는 `%` 방식을 쓰는 관례가 있어서 [logging 레슨](../part5-modules/05-logging)에서 다시 만납니다.

## 자주 하는 실수

### 실수 1: 메서드 결과를 다시 담지 않음

```python
# strip_mistake.py
name = "  김하나  "
name.strip()
print(f"[{name}]")
```

```text
[  김하나  ]
```

- **원인**: `name.strip()`은 새 문자열을 돌려줄 뿐 `name`을 바꾸지 않습니다. 돌려받은 결과를 아무 데도 담지 않아서 버려졌습니다.
- **해결**: `name = name.strip()`처럼 다시 대입합니다. "메서드를 불렀는데 아무 변화가 없다"면 이 실수를 먼저 의심합니다.

### 실수 2: 메서드 뒤에 괄호를 빠뜨림

```python
>>> text = "한빛 카페"
>>> text.upper
<built-in method upper of str object at 0x000002B9444D98E0>
```

(맨 끝의 `0x...`는 메모리 주소라 실행할 때마다 달라집니다.)

- **원인**: 괄호가 없으면 메서드를 **실행하지 않고** 메서드 자체를 가리키기만 합니다.
- **해결**: `text.upper()`처럼 괄호를 붙입니다. 출력에 `<built-in method ...>`나 `<function ...>`이 보이면 괄호를 빠뜨린 것입니다.

### 실수 3: join에 숫자가 섞인 목록을 넘김

```python
# join_err.py
prices = [4500, 5000]
print(", ".join(prices))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\join_err.py", line 3, in <module>
    print(", ".join(prices))
          ~~~~~~~~~^^^^^^^^
TypeError: sequence item 0: expected str instance, int found
```

- **원인**: "목록의 0번 항목: `str`을 기대했는데 `int`가 왔다." `join`은 문자열만 이어 붙입니다.
- **해결**: 숫자를 문자열로 바꿔서 넘깁니다. 목록 전체를 바꾸는 방법(`", ".join(str(p) for p in prices)` 또는 `map(str, prices)`)은 [컴프리헨션](../part3-collections/05-comprehension)과 [함수형 도구](../part7-intermediate/06-functional)에서 배웁니다.

### 실수 4: 문자열에 숫자 서식을 씀

```python
# fmt_err.py
price = "4500"
print(f"{price:,}원")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\fmt_err.py", line 3, in <module>
    print(f"{price:,}원")
            ^^^^^^^^^
ValueError: Cannot specify ',' with 's'.
```

- **원인**: `price`가 숫자가 아니라 문자열 `"4500"`이라서 천 단위 쉼표를 붙일 수 없습니다(`'s'`는 문자열 서식). 같은 상황에서 `:.2f`를 쓰면 `ValueError: Unknown format code 'f' for object of type 'str'`이 납니다.
- **해결**: `int(price)`나 `float(price)`로 바꾼 뒤 서식을 적용합니다(`f"{int(price):,}원"`). 입력이나 파일에서 읽은 숫자는 문자열이라는 것을 기억합니다.

### 실수 5: 문자열 앞의 f를 빠뜨림

```python
# no_f.py
name = "김하나"
print("{name}님 안녕하세요")
```

```text
{name}님 안녕하세요
```

- **원인**: 따옴표 앞에 `f`가 없으면 그냥 문자열이라서 중괄호가 글자 그대로 출력됩니다. 에러가 나지 않아서 놓치기 쉽습니다.
- **해결**: `print(f"{name}님 안녕하세요")`. VS Code에서는 f-string의 중괄호 부분이 다른 색으로 칠해지므로, 색이 그대로라면 `f`를 빠뜨린 것입니다.

## 직접 해 보기

### 문제 1 ⭐ 이메일 정리

가상의 입력 `email = "  Hana.Kim@Example.COM "`을 (1) 양 끝 공백을 지우고 소문자로 바꾼 뒤 출력하고, (2) `@` 앞(아이디)과 뒤(도메인)로 나눠 출력하고, (3) 도메인이 `example.com`으로 끝나는지 검사해 보세요.

::: details 정답 보기
```python
# email_clean.py
email = "  Hana.Kim@Example.COM "
clean = email.strip().lower()
print(clean)
print(clean.split("@")[0], clean.split("@")[1])
print(clean.endswith("example.com"))
```

```text
hana.kim@example.com
hana.kim example.com
True
```
:::

### 문제 2 ⭐ 해시태그 만들기

`tags = "python, 입문 ,  문자열,f-string "`을 쉼표로 나누고, 각 조각의 공백을 지운 뒤 앞에 `#`을 붙여 `#python #입문 #문자열 #f-string`처럼 출력해 보세요. 반복문은 아직 배우지 않았으므로 조각을 인덱스로 하나씩 꺼내 씁니다.

::: details 정답 보기
```python
# hashtags.py
tags = "python, 입문 ,  문자열,f-string "
parts = tags.split(",")
print("#" + parts[0].strip(), "#" + parts[1].strip(), "#" + parts[2].strip(), "#" + parts[3].strip())
```

```text
#python #입문 #문자열 #f-string
```

조각이 몇 개인지 미리 알아야 한다는 불편함이 있습니다. [for 반복](../part2-flow/04-for-range)을 배우면 개수와 상관없이 처리할 수 있습니다.
:::

### 문제 3 ⭐⭐ 매출 보고 한 줄

`sales = 3456789`, `growth = 0.0732`일 때 f-string으로 다음 세 줄을 출력해 보세요. 셋째 줄의 `+` 부호는 서식 지정자 `+`로 붙입니다.

```text
이번 달 매출: 3,456,789원
전월 대비: 7.3%
전월 대비: +7.32%
```

::: details 정답 보기
```python
# sales_report.py
sales = 3456789
growth = 0.0732
print(f"이번 달 매출: {sales:,}원")
print(f"전월 대비: {growth:.1%}")
print(f"전월 대비: {growth:+.2%}")
```

```text
이번 달 매출: 3,456,789원
전월 대비: 7.3%
전월 대비: +7.32%
```

서식 지정자의 `+`는 양수에도 부호를 붙이라는 뜻입니다. 감소했다면 `-7.32%`처럼 나옵니다.
:::

### 문제 4 ⭐⭐ 디버깅 출력

`item = "Mocha"`, `qty = 3`, `unit = 5500`일 때 `=` 디버깅 문법으로 세 값과 `qty * unit`(천 단위 쉼표)을 한 줄에 출력해 보세요. 그리고 주문 번호 7을 `A0007` 모양으로 출력해 보세요.

::: details 정답 보기
```python
# debug_print.py
item = "Mocha"
qty = 3
unit = 5500
print(f"{item=}, {qty=}, {qty * unit=:,}")

order_no = 7
print(f"주문번호 A{order_no:04d}")
```

```text
item='Mocha', qty=3, qty * unit=16,500
주문번호 A0007
```
:::

### 문제 5 ⭐⭐⭐ 가격 문자열 정리 후 계산

다음은 쇼핑몰에서 복사해 온 가격 문자열입니다. 각각을 정수로 바꿔 합계를 구하고 `합계: 23,700원`처럼 출력해 보세요.

```python
p1 = " 12,000원"
p2 = "₩5,500 "
p3 = "6,200 원"
```

::: details 정답 보기
```python
# price_clean.py
p1 = " 12,000원"
p2 = "₩5,500 "
p3 = "6,200 원"

n1 = int(p1.replace(",", "").replace("원", "").strip())
n2 = int(p2.replace(",", "").replace("₩", "").strip())
n3 = int(p3.replace(",", "").replace("원", "").strip())

print(f"합계: {n1 + n2 + n3:,}원")
```

```text
합계: 23,700원
```

`replace`로 쉼표 · 통화 기호 · 단위를 지우고, `strip`으로 공백을 지운 뒤 `int()`로 바꿨습니다. `"6,200 원"`은 숫자와 "원" 사이에 공백이 있지만, `replace("원", "")` 뒤에 `strip()`을 하므로 문제없습니다. `int()`는 양 끝 공백을 스스로 무시하므로 `strip()`을 빼도 결과는 같지만, 의도를 분명히 하려고 넣었습니다.
:::

## 확인 퀴즈

1. `name.strip()`을 실행한 뒤에도 `name`에 공백이 남아 있는 이유는 무엇인가요?
2. `"a-b-c".split("-")`의 결과와, 그것을 다시 `"a-b-c"`로 만드는 코드는 무엇인가요?
3. `find()`와 `index()`는 찾는 문자열이 없을 때 각각 어떻게 동작하나요?
4. `f"{1234567.891:,.2f}"`의 결과는 무엇인가요?
5. `f"{cups=}"`는 무엇을 출력하며, 몇 버전부터 쓸 수 있나요?

::: details 정답 보기
1. 문자열은 불변이라 `strip()`은 새 문자열을 돌려줄 뿐 원래 문자열을 바꾸지 않기 때문입니다. `name = name.strip()`처럼 다시 대입해야 합니다.
2. `['a', 'b', 'c']`이고, `"-".join(['a', 'b', 'c'])`로 되돌립니다.
3. `find()`는 `-1`을 돌려주고, `index()`는 `ValueError`를 냅니다.
4. `'1,234,567.89'`
5. `cups=2`처럼 "식=값"을 출력합니다. Python 3.8부터 쓸 수 있습니다.
:::

## 정리

- 문자열 메서드는 `s.메서드()`로 부르고, **새 문자열을 돌려줍니다.** 결과를 쓰려면 다시 대입합니다.
- 다듬기 `strip`(입력은 먼저 strip), 나누기 `split`, 합치기 `구분자.join(목록)`, 바꾸기 · 지우기 `replace`, 찾기 `find`(-1) · `index`(에러) · `count` · `in`.
- 대소문자 무시 비교는 `lower()` 후 비교, 확장자 검사는 `endswith`, 숫자 검사는 `isdigit`(음수 · 소수는 False).
- f-string `f"...{식}..."`이 문자열 조립의 표준입니다. 서식: `:,` 쉼표, `:.2f` 자릿수, `:.1%` 백분율, `:>10` · `:<10` · `:^10` 정렬, `:03d` 0 채우기.
- `f"{x=}"`(3.8+)로 변수 값을 빠르게 확인하고, 중괄호 글자는 두 번 겹쳐 씁니다.

## 다음 단계

[입력과 출력: input · print · 형 변환](./06-input-output)에서 사용자에게 값을 입력받고, `print()`의 `sep` · `end`로 출력을 다듬어, 지금까지 배운 것을 모두 모은 주문 계산기를 만듭니다.
