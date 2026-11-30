---
title: 단계별 자가 진단
---

# 단계별 자가 진단

<LessonMeta level="마스터" :minutes="60" prev="3.8부터 3.15까지 버전별 새 기능과 지원 일정을 정리했습니다." />

## 이번에 배울 것

- Part 0~11에서 배운 내용을 **파트별 체크 문항**으로 점검하는 법
- 손으로 직접 풀어 보는 **실기 문제 9개**(입문 → 고급)
- 결과를 보고 내 수준을 **판정하는 기준**과, 약한 부분을 복습하는 방법

## 먼저 알아 둘 것

- 이 레슨은 시험이 아닙니다. 점수를 남에게 보여 줄 필요도 없습니다. **내가 무엇을 모르는지 찾는 도구**입니다.
- 체크 문항은 "읽어 본 적 있다"가 아니라 **"아무것도 보지 않고 남에게 설명하거나 코드로 쓸 수 있다"**를 기준으로 답하세요.
- 실기 문제는 먼저 직접 풀고 나서 정답을 펼치세요. 정답과 코드가 달라도 결과가 같고 이유를 설명할 수 있으면 맞은 것입니다.
- 예상 시간은 60분이지만 하루에 다 할 필요는 없습니다. 파트별로 나눠 해도 됩니다.

## 비유로 이해하기

운전면허 시험은 필기와 기능 시험으로 나뉩니다. 교통 법규를 외웠어도(필기) 실제로 주차를 못 하면(기능) 운전을 할 수 없고, 반대로 감으로 운전은 하는데 신호 규칙을 모르면 위험합니다.

이 자가 진단도 두 부분입니다. **체크 문항**은 필기(개념을 설명할 수 있는가), **실기 문제**는 기능 시험(직접 코드로 만들 수 있는가)입니다. 둘 다 통과해야 그 단계를 "할 수 있다"고 말할 수 있습니다.

## 개념 설명

### 진단 방법

```mermaid
flowchart TD
  a["1. 파트별 체크 문항<br/>○ △ × 로 답하기"] --> b["2. 실기 문제 풀기<br/>정답은 나중에 펼치기"]
  b --> c["3. 수준 판정표로<br/>내 단계 확인"]
  c --> d{"× 나 △ 가<br/>있는 파트?"}
  d -->|"있음"| e["4. 해당 레슨 다시 보기<br/>직접 해 보기 문제 다시 풀기"]
  e --> a
  d -->|"없음"| f["06 다음 단계로"]
```

체크 문항에 답하고, 실기 문제를 풀고, 판정표로 단계를 확인합니다. 모르는 부분이 있으면 그 레슨의 "직접 해 보기"를 다시 풀고 체크 문항으로 돌아옵니다. 모두 ○가 되면 다음 레슨에서 진로를 정합니다.

### 체크 문항에 답하는 법

각 문항에 아래 기호로 답합니다. 종이나 메모장에 적어 두면 나중에 다시 진단할 때 비교할 수 있습니다.

| 기호 | 뜻 | 점수 |
|---|---|---|
| ○ | 보지 않고 설명하거나 코드로 쓸 수 있다 | 2 |
| △ | 대충 알지만 찾아봐야 한다 | 1 |
| × | 모르거나 처음 듣는 것 같다 | 0 |

파트별로 점수를 더해 **만점의 80% 이상**이면 그 파트는 통과입니다.

---

### Part 0. 시작하기 (5문항, 만점 10점)

1. Python을 설치하고 터미널에서 `python --version`(또는 `py --version`)으로 버전을 확인할 수 있다.
2. PATH가 무엇인지, `'python' is not recognized` 오류가 왜 나는지 설명할 수 있다.
3. REPL과 `.py` 파일 실행의 차이를 설명하고, 둘 다 쓸 수 있다.
4. VS Code에서 파이썬 인터프리터를 고르고 파일을 실행할 수 있다.
5. 트레이스백에서 오류 이름·메시지·줄 번호를 찾을 수 있다.

복습: [설치](../part0-start/02-install), [REPL](../part0-start/04-repl), [트레이스백 읽는 법](../part0-start/06-read-traceback)

### Part 1. 기초 문법: 값과 문자열 (6문항, 만점 12점)

1. `int`·`float`·`str`·`bool`·`None`을 구별하고 `type()`으로 확인할 수 있다.
2. `/`와 `//`와 `%`의 차이를 예를 들어 설명할 수 있다.
3. `0.1 + 0.2 == 0.3`이 `False`인 이유를 설명할 수 있다.
4. 문자열 인덱싱과 슬라이싱(`s[1:4]`, `s[::-1]`)을 쓸 수 있다.
5. f-string으로 천 단위 쉼표·소수점 자리·정렬을 지정할 수 있다.
6. `input()`이 언제나 문자열을 돌려준다는 것을 알고, 숫자로 바꿔 계산할 수 있다.

복습: [자료형](../part1-basics/02-types), [연산자](../part1-basics/03-operators), [문자열 메서드와 f-string](../part1-basics/05-string-methods)

### Part 2. 흐름 제어와 함수 (7문항, 만점 14점)

1. `if`·`elif`·`else`로 세 갈래 이상을 나눌 수 있다.
2. `match` 문으로 값의 모양에 따라 갈래를 나눌 수 있다(3.10+).
3. `while`과 `for`의 차이를 설명하고, `break`·`continue`를 쓸 수 있다.
4. `range`·`enumerate`·`zip`을 상황에 맞게 고를 수 있다.
5. 매개변수와 `return`이 있는 함수를 만들고, `return`이 없으면 `None`이 돌아온다는 것을 안다.
6. 기본값·키워드 인수·`*args`·`**kwargs`를 설명할 수 있다.
7. 지역 변수와 전역 변수의 차이, `UnboundLocalError`가 나는 이유를 설명할 수 있다.

복습: [for 반복](../part2-flow/04-for-range), [인수 심화](../part2-flow/06-arguments), [스코프](../part2-flow/07-scope)

### Part 3. 자료구조 (8문항, 만점 16점)

1. 리스트에 추가·삭제·정렬하는 메서드를 쓸 수 있다.
2. 튜플과 리스트의 차이, 언패킹(`a, *rest = ...`)을 쓸 수 있다.
3. 딕셔너리에서 키가 없을 때를 `get`이나 `in`으로 처리할 수 있다.
4. 집합으로 중복을 없애고 교집합·합집합을 구할 수 있다.
5. 리스트·딕셔너리·집합 컴프리헨션을 조건과 함께 쓸 수 있다.
6. `sorted(..., key=lambda ...)`로 원하는 기준으로 정렬할 수 있다.
7. `Counter`·`defaultdict`·`deque`가 각각 언제 편한지 안다.
8. 얕은 복사와 깊은 복사의 차이, `b = a`가 복사가 아니라는 것을 설명할 수 있다.

복습: [딕셔너리](../part3-collections/03-dict), [컴프리헨션](../part3-collections/05-comprehension), [변경 가능성과 복사](../part3-collections/08-mutability-copy)

### Part 4. 예외와 파일 (6문항, 만점 12점)

1. `try`·`except`·`else`·`finally`가 각각 언제 실행되는지 설명할 수 있다.
2. `raise`로 예외를 일으키고, 사용자 정의 예외 클래스를 만들 수 있다.
3. `with open(..., encoding="utf-8")`로 파일을 읽고 쓸 수 있다.
4. CP949와 UTF-8 차이 때문에 생기는 `UnicodeDecodeError`를 해결할 수 있다.
5. `pathlib.Path`로 경로를 합치고 파일 목록을 구할 수 있다.
6. `csv.DictReader`와 `json.load`/`json.dump`를 쓸 수 있다.

복습: [예외 처리](../part4-files-errors/01-exceptions), [파일 읽기 · 쓰기](../part4-files-errors/03-file-io), [CSV](../part4-files-errors/05-csv)

### Part 5. 모듈과 패키지 (7문항, 만점 14점)

1. 내 코드를 모듈로 나누고 `import`할 수 있다.
2. `if __name__ == "__main__":`이 필요한 이유를 설명할 수 있다.
3. `datetime`·`random`·`os`·`sys` 중 두 가지 이상을 업무에 쓸 수 있다.
4. 정규식으로 전화번호·날짜 같은 패턴을 찾을 수 있다.
5. `print` 대신 `logging`으로 레벨별 로그를 남길 수 있다.
6. 가상 환경을 만들고 활성화해 패키지를 설치하고, `requirements.txt`로 재현할 수 있다.
7. `uv`로 프로젝트를 만들고 의존성을 추가할 수 있다.

복습: [실행 진입점](../part5-modules/02-main-package), [logging](../part5-modules/05-logging), [pip와 가상 환경](../part5-modules/06-pip-venv), [uv](../part5-modules/07-uv)

### Part 6. 객체지향 프로그래밍 (7문항, 만점 14점)

1. 클래스와 인스턴스의 차이, `self`의 역할을 설명할 수 있다.
2. 인스턴스 메서드·클래스 메서드·정적 메서드를 구별해 쓸 수 있다.
3. 상속과 합성 중 무엇을 쓸지 판단하고, `super()`를 쓸 수 있다.
4. `__repr__`·`__eq__`·`__len__` 같은 특수 메서드를 구현할 수 있다.
5. `property`로 값 검증을 넣을 수 있다.
6. `dataclass`로 클래스를 짧게 쓰고, 리스트 필드에 `field(default_factory=list)`를 쓰는 이유를 안다.
7. 추상 클래스와 `Protocol`의 차이를 설명할 수 있다.

복습: [클래스와 인스턴스](../part6-oop/01-class-basics), [dataclass](../part6-oop/06-dataclass), [추상 클래스와 Protocol](../part6-oop/07-abc-protocol)

### Part 7. 중급 문법 (6문항, 만점 12점)

1. 이터레이터와 제너레이터의 차이, `yield`의 동작을 설명할 수 있다.
2. 인수를 받는 데코레이터를 만들고 `functools.wraps`를 쓰는 이유를 안다.
3. `with` 문에 쓸 컨텍스트 매니저를 직접 만들 수 있다(`contextlib.contextmanager` 포함).
4. 함수에 타입 힌트를 달고 mypy로 검사할 수 있다.
5. `enum`으로 정해진 값을 묶을 수 있다.
6. `map`·`filter`·`functools.reduce`·`itertools` 중 필요한 것을 고를 수 있다.

복습: [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator), [데코레이터](../part7-intermediate/02-decorator), [타입 힌트와 mypy](../part7-intermediate/04-type-hints)

### Part 8. 고급: 동시성과 정규식 심화 (6문항, 만점 12점)

1. 프로세스·스레드·GIL의 관계를 설명할 수 있다.
2. I/O 위주 작업과 CPU 위주 작업에 각각 무엇을 쓸지 고를 수 있다.
3. `concurrent.futures`로 작업을 병렬로 실행할 수 있다.
4. `async`·`await`·`asyncio.run`의 관계를 설명할 수 있다.
5. `asyncio.gather`·`TaskGroup`·타임아웃을 쓸 수 있다.
6. 정규식의 이름 있는 그룹과 전방 탐색을 쓸 수 있다.

복습: [동시성 개념](../part8-advanced/01-concurrency-intro), [asyncio 실전](../part8-advanced/05-asyncio-practice), [정규식 심화](../part8-advanced/06-regex-advanced)

### Part 9. 개발 도구 (5문항, 만점 10점)

1. pytest로 테스트를 쓰고 실행할 수 있다.
2. `fixture`·`parametrize`·`mock`을 쓸 수 있다.
3. ruff로 코드를 검사하고 자동으로 고칠 수 있다.
4. 중단점을 걸고 변수 값을 보며 디버깅할 수 있다(pdb 또는 VS Code).
5. `pyproject.toml`로 패키지를 만들 수 있다.

복습: [pytest](../part9-tools/01-pytest), [ruff](../part9-tools/03-ruff), [디버깅](../part9-tools/04-debugging)

### Part 10. 실전 (6문항, 만점 12점)

1. 파일을 규칙에 따라 정리하는 스크립트를 안전하게(미리 보기·로그) 만들 수 있다.
2. openpyxl로 엑셀 보고서를 만들 수 있다.
3. requests나 httpx로 API를 호출하고 상태 코드·타임아웃·오류를 처리할 수 있다.
4. pandas로 CSV를 읽어 그룹별 합계를 낼 수 있다.
5. FastAPI로 GET·POST API를 만들고 자동 문서(`/docs`)를 확인할 수 있다.
6. 작은 프로젝트를 요구 사항 정리부터 테스트까지 혼자 완성할 수 있다.

복습: [웹 요청](../part10-practice/03-http-api), [pandas](../part10-practice/04-pandas), [FastAPI](../part10-practice/05-fastapi)

### Part 11. 마스터 과정 (5문항, 만점 10점)

1. 코드에서 안티패턴(가변 기본값, 맨 `except`, `range(len())` 등)을 찾아 고칠 수 있다.
2. EAFP와 LBYL 중 상황에 맞는 쪽을 고를 수 있다.
3. `timeit`·`cProfile`로 느린 곳을 찾고 자료구조를 바꿔 개선할 수 있다.
4. 처음 보는 오류 메시지를 사전과 검색으로 해결할 수 있다.
5. 내가 쓰는 버전에서 쓸 수 있는 기능과 지원 종료 일정을 확인할 수 있다.

복습: [파이썬다운 코드](./01-pythonic), [성능](./02-performance), [오류 메시지 사전](./03-error-dictionary)

---

### 실기 문제

난이도 표시: ⭐ 입문(Part 0~2), ⭐⭐ 초급(Part 3~5), ⭐⭐⭐ 중급 이상(Part 6~9). 각 문제는 **30분 안에** 푸는 것을 목표로 합니다. 막히면 해당 파트 레슨을 열어 봐도 됩니다(대신 판정할 때 "찾아보고 풀었다"로 기록합니다).

#### 실기 1 ⭐ 영수증 출력

`items = [("아메리카노", 4500, 2), ("라테", 5000, 1), ("모카", 5500, 3)]`(메뉴, 단가, 수량)로 영수증을 출력하세요. 메뉴는 왼쪽 정렬, 금액은 천 단위 쉼표로 오른쪽 정렬하고, 합계가 30,000원 이상이면 "1,000원 할인 쿠폰 지급"을 출력합니다.

::: details 정답 보기
```python
# receipt.py
items = [("아메리카노", 4500, 2), ("라테", 5000, 1), ("모카", 5500, 3)]
total = 0
for name, price, qty in items:
    line_total = price * qty
    total += line_total
    print(f"{name:<6} {qty}잔 {line_total:>7,}원")
print(f"{'합계':<6} {total:>11,}원")
if total >= 30000:
    print("1,000원 할인 쿠폰 지급")
```

```text
아메리카노  2잔   9,000원
라테     1잔   5,000원
모카     3잔  16,500원
합계          30,500원
1,000원 할인 쿠폰 지급
```

한글은 화면에서 영문보다 넓게 보여서 터미널 글꼴에 따라 줄이 완벽히 맞지 않을 수 있습니다. 확인 포인트: 튜플 언패킹, f-string 정렬(`<`, `>`)과 쉼표(`,`), 조건문.
:::

#### 실기 2 ⭐ 한빛카페 놀이

1부터 15까지 출력하되, 3의 배수는 "한빛", 5의 배수는 "카페", 15의 배수는 "한빛카페"로 바꿔 한 줄에 출력하세요.

::: details 정답 보기
```python
# fizzbuzz.py
for n in range(1, 16):
    if n % 15 == 0:
        print("한빛카페", end=" ")
    elif n % 3 == 0:
        print("한빛", end=" ")
    elif n % 5 == 0:
        print("카페", end=" ")
    else:
        print(n, end=" ")
print()
```

```text
1 2 한빛 4 카페 한빛 7 8 한빛 카페 11 한빛 13 14 한빛카페 
```

15의 배수 검사를 **가장 먼저** 해야 합니다. 3의 배수 검사를 먼저 하면 15에서 "한빛"이 출력됩니다. 확인 포인트: `%`, `elif` 순서, `print(end=...)`.
:::

#### 실기 3 ⭐⭐ 단어 빈도

`text = "라테 모카 라테 아메리카노 라테 모카 녹차"`에서 가장 많이 나온 단어 2개와 횟수를 출력하고, 전체를 "횟수 많은 순, 같으면 가나다순"으로 정렬해 출력하세요.

::: details 정답 보기
```python
# word_count.py
from collections import Counter

text = "라테 모카 라테 아메리카노 라테 모카 녹차"
counts = Counter(text.split())
for word, n in counts.most_common(2):
    print(word, n)
print(sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])))
```

```text
라테 3
모카 2
[('라테', 3), ('모카', 2), ('녹차', 1), ('아메리카노', 1)]
```

정렬 키를 `(-횟수, 단어)` 튜플로 주면 횟수는 내림차순, 단어는 오름차순이 됩니다. 확인 포인트: `Counter`, `sorted`의 `key`, 튜플 비교.
:::

#### 실기 4 ⭐⭐ CSV 날짜별 매출

아래 내용의 `sales.csv`를 만들고, 날짜별 매출(수량 × 단가) 합계를 딕셔너리로 구하세요. 수량이 숫자가 아닌 행은 건너뛰고 몇 행을 건너뛰었는지 출력합니다. 실습이 끝나면 파일을 지웁니다.

```text
날짜,메뉴,수량,단가
2026-11-01,라테,2,5000
2026-11-01,모카,1,5500
2026-11-02,라테,3,5000
2026-11-02,아메리카노,x,4500
```

::: details 정답 보기
```python
# daily_sales.py
import csv
from pathlib import Path

path = Path("sales.csv")
path.write_text(
    "날짜,메뉴,수량,단가\n2026-11-01,라테,2,5000\n2026-11-01,모카,1,5500\n"
    "2026-11-02,라테,3,5000\n2026-11-02,아메리카노,x,4500\n",
    encoding="utf-8",
)

by_date = {}
bad = 0
with path.open(encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        try:
            amount = int(row["수량"]) * int(row["단가"])
        except ValueError:
            bad += 1
            continue
        by_date[row["날짜"]] = by_date.get(row["날짜"], 0) + amount
print(by_date, "오류 행:", bad)
path.unlink()
```

```text
{'2026-11-01': 15500, '2026-11-02': 15000} 오류 행: 1
```

**주의:** 첫 부분의 `write_text()`는 같은 이름의 파일을 덮어쓰고, 마지막 줄 `path.unlink()`는 `sales.csv`를 지웁니다. 같은 이름의 중요한 파일이 있는 폴더에서 실행하지 마세요.

확인 포인트: `encoding`과 `newline=""`, `DictReader`, 좁은 `try`, `dict.get`으로 누적.
:::

#### 실기 5 ⭐⭐⭐ dataclass와 검증

주문자 이름과 `(메뉴, 가격)` 목록을 갖는 `Order` 데이터클래스를 만드세요. `add(menu, price)`는 가격이 0 이하면 `ValueError`를 내고, `total` 속성(property)은 합계를 돌려줍니다. 서로 다른 주문이 목록을 공유하지 않아야 합니다.

::: details 정답 보기
```python
# order_class.py
from dataclasses import dataclass, field

@dataclass
class Order:
    customer: str
    items: list[tuple[str, int]] = field(default_factory=list)

    def add(self, menu: str, price: int) -> None:
        if price <= 0:
            raise ValueError(f"가격은 양수여야 합니다: {price}")
        self.items.append((menu, price))

    @property
    def total(self) -> int:
        return sum(price for _, price in self.items)

o = Order("김하나")
o.add("라테", 5000)
o.add("모카", 5500)
print(o, o.total)
try:
    o.add("물", 0)
except ValueError as e:
    print("ValueError:", e)
print(Order("이두리").items)
```

```text
Order(customer='김하나', items=[('라테', 5000), ('모카', 5500)]) 10500
ValueError: 가격은 양수여야 합니다: 0
[]
```

`items: list = []`라고 쓰면 dataclass가 `ValueError`로 막아 줍니다(가변 기본값 문제). `field(default_factory=list)`는 인스턴스마다 새 리스트를 만듭니다. 마지막 줄의 `[]`가 공유되지 않는다는 증거입니다. 확인 포인트: dataclass, property, 가변 기본값, 예외.
:::

#### 실기 6 ⭐⭐⭐ 실행 시간 데코레이터

함수 실행 시간을 `함수이름: 0.00초` 형식으로 출력하는 `@timed` 데코레이터를 만드세요. 함수가 예외를 내도 시간은 출력되어야 하고, 꾸민 뒤에도 `__name__`이 원래 함수 이름이어야 합니다.

::: details 정답 보기
```python
# timed.py
import functools
import time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__}: {time.perf_counter() - start:.2f}초")
    return wrapper

@timed
def slow_add(a, b):
    time.sleep(0.1)
    return a + b

print(slow_add(2, 3), slow_add.__name__)
```

```text
slow_add: 0.10초
5 slow_add
```

`finally`라서 예외가 나도 시간이 출력됩니다. `functools.wraps`가 없으면 `__name__`이 `wrapper`가 됩니다. 시간은 실행 때마다 조금씩 다릅니다. 확인 포인트: 클로저, `*args`/`**kwargs`, `finally`, `wraps`.
:::

#### 실기 7 ⭐⭐⭐ n개씩 묶는 제너레이터

반복 가능한 것을 받아 `size`개씩 리스트로 묶어 내보내는 제너레이터 `read_chunks(items, size)`를 만드세요. 마지막 묶음은 모자라도 내보냅니다. (3.12+의 `itertools.batched`를 쓰지 말고 직접 만듭니다.)

::: details 정답 보기
```python
# chunks.py
def read_chunks(items, size):
    chunk = []
    for item in items:
        chunk.append(item)
        if len(chunk) == size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk

print(list(read_chunks(range(7), 3)))
```

```text
[[0, 1, 2], [3, 4, 5], [6]]
```

`yield` 뒤에 `chunk = []`로 **새 리스트**를 만들어야 합니다. `chunk.clear()`를 쓰면 이미 내보낸 리스트까지 비워집니다. 확인 포인트: `yield`, 마지막 남은 묶음 처리, 리스트 참조.
:::

#### 실기 8 ⭐⭐⭐ asyncio로 동시에 조회하고 타임아웃 처리

세 지점의 재고를 동시에 조회합니다. 각 조회는 `asyncio.sleep(지연)`으로 흉내 내고(강남점 0.3초, 부산점 0.5초, 제주점 2.0초), 1초가 넘으면 "시간 초과"로 처리하세요. 전체 시간이 약 1초여야 합니다.

::: details 정답 보기
```python
# fetch_all.py
import asyncio
import time

async def fetch_stock(store, delay):
    await asyncio.sleep(delay)  # 네트워크 대기를 흉내 냅니다
    return store, int(delay * 10)

async def main():
    start = time.perf_counter()
    stores = [("강남점", 0.3), ("부산점", 0.5), ("제주점", 2.0)]
    tasks = [asyncio.wait_for(fetch_stock(s, d), timeout=1.0) for s, d in stores]
    results = await asyncio.gather(*tasks, return_exceptions=True)
    for (store, _), result in zip(stores, results):
        if isinstance(result, TimeoutError):
            print(f"{store}: 시간 초과")
        else:
            print(f"{store}: 재고 {result[1]}개")
    print(f"걸린 시간: {time.perf_counter() - start:.1f}초")

asyncio.run(main())
```

```text
강남점: 재고 3개
부산점: 재고 5개
제주점: 시간 초과
걸린 시간: 1.0초
```

차례로 기다렸다면 2.8초가 걸렸을 것입니다. `return_exceptions=True`로 한 작업의 실패가 나머지 결과를 막지 않게 했습니다. 3.11부터 `asyncio.TimeoutError`는 내장 `TimeoutError`와 같습니다. 확인 포인트: `gather`, `wait_for`, 예외를 결과로 받기.
:::

#### 실기 9 ⭐⭐⭐ pytest로 테스트 쓰기

아래 `price.py`의 `discount` 함수에 대해, 정상 값 세 가지는 `parametrize`로, 잘못된 할인율은 `pytest.raises`로 테스트하세요.

```python
# price.py
def discount(price: int, rate: float) -> int:
    if not 0 <= rate <= 1:
        raise ValueError("할인율은 0~1 사이여야 합니다")
    return round(price * (1 - rate))
```

::: details 정답 보기
```python
# test_price.py
import pytest
from price import discount

@pytest.mark.parametrize("price, rate, expected", [
    (5000, 0.1, 4500),
    (5000, 0, 5000),
    (4500, 1, 0),
])
def test_discount(price, rate, expected):
    assert discount(price, rate) == expected

def test_discount_invalid_rate():
    with pytest.raises(ValueError, match="0~1"):
        discount(5000, 1.5)
```

```powershell
python -m pytest -q
```

```text
....                                                                     [100%]
4 passed in 0.01s
```

(이 위키의 실행 환경에는 pytest-asyncio 플러그인이 함께 설치되어 있어 맨 위에 그 플러그인의 경고가 한 줄 더 나왔지만 생략했습니다. 걸린 시간은 실행마다 다릅니다.) `parametrize`의 세 경우가 각각 하나의 테스트로 세어져 모두 4개입니다. 확인 포인트: 테스트 파일·함수 이름 규칙(`test_`), `parametrize`, `raises`.
:::

### 수준 판정 기준

체크 문항 점수와 실기 결과를 함께 봅니다.

| 단계 | 체크 문항 | 실기 | 이런 상태입니다 |
|---|---|---|---|
| **입문** | Part 0~2 각각 80% 이상 | 실기 1·2를 보지 않고 풂 | 작은 스크립트를 혼자 쓸 수 있습니다 |
| **초급** | Part 3~5 각각 80% 이상 | 실기 3·4를 풂 | 파일·데이터를 다루는 업무 자동화를 할 수 있습니다 |
| **중급** | Part 6·7·9 각각 80% 이상 | 실기 5·6·7·9 중 3개 이상 | 남이 읽기 좋은 구조로 코드를 나누고 테스트할 수 있습니다 |
| **고급** | Part 8 80% 이상 | 실기 8을 풂 | 동시성과 복잡한 텍스트 처리를 할 수 있습니다 |
| **실무 준비** | Part 10·11 각각 80% 이상 | 실기 모두 풀고, Part 10 실습 프로젝트 하나를 혼자 다시 만듦 | 신입 개발자로서 작은 기능을 맡아 완성할 수 있습니다 |

- 단계는 **아래부터 순서대로** 채웁니다. 중급 문항은 다 맞혔는데 입문 문항에 ×가 있다면 입문부터 다시 보세요. 기초의 구멍은 나중에 이상한 버그로 나타납니다.
- "찾아보고 풀었다"는 절반 점수로 칩니다. 실무에서도 찾아보며 일하므로 부끄러운 일이 아닙니다. 다만 **같은 것을 세 번 찾아봤다면** 그때는 외울 차례입니다.
- 한 달쯤 지나 다시 진단하면 무엇을 잊었는지 알 수 있습니다. 잊은 것이 정상입니다. 다시 보면 처음보다 훨씬 빨리 돌아옵니다.

### 약점을 메우는 방법

1. **×가 있는 문항의 레슨으로 가서 "직접 해 보기"를 정답을 보지 않고 다시 풉니다.** 읽기만 하는 복습은 효과가 작습니다.
2. **설명해 보기.** 개념을 친구나 빈 의자에 소리 내어 설명해 봅니다. 막히는 곳이 아직 모르는 곳입니다.
3. **작은 변형 만들기.** 레슨 예제의 데이터를 내 업무 데이터(가상의 이름으로)로 바꿔 다시 만들어 봅니다.
4. **오류를 일부러 내 보기.** 정답 코드의 한 줄을 지우거나 바꿔 어떤 오류가 나는지 보고, [오류 메시지 사전](./03-error-dictionary)에서 찾아봅니다.

## 자주 하는 실수

### 실수 1: 정답을 먼저 펼쳐 보고 "알겠다"고 체크

**원인:** 정답 코드를 읽으면 이해한 느낌이 들지만, 빈 화면에서 직접 쓰는 것은 다른 능력입니다.

**해결:** 정답은 **직접 실행해서 결과가 나온 뒤에** 펼칩니다. 막히면 정답 대신 레슨을 다시 읽고, 그래도 막히면 정답을 본 뒤 하루 지나 정답 없이 다시 풉니다.

### 실수 2: 출력만 맞으면 맞았다고 판단

**원인:** 실기 2에서 15의 배수 검사를 마지막에 두면 1~14까지는 맞게 나오다가 15에서만 틀립니다. 실기 7에서 `chunk.clear()`를 쓰면 결과가 빈 리스트들로 바뀝니다. 몇 가지 입력만 확인하면 이런 버그를 놓칩니다.

**해결:** 경계값(0, 빈 리스트, 마지막 원소, 딱 맞아떨어지는 경우)을 넣어 확인합니다. 테스트 코드로 남겨 두면 더 좋습니다([pytest](../part9-tools/01-pytest)).

### 실수 3: 실기 코드가 길어지면 실패라고 생각

**원인:** 정답보다 코드가 길거나 다른 방법으로 풀면 틀렸다고 느끼기 쉽습니다.

**해결:** 결과가 같고, 이유를 설명할 수 있고, 경계값에서도 맞으면 맞은 것입니다. 그다음에 [파이썬다운 코드](./01-pythonic)의 관용구로 다듬어 보세요. 처음부터 짧게 쓰려고 애쓸 필요는 없습니다.

## 직접 해 보기

이 레슨의 "직접 해 보기"는 위의 체크 문항과 실기 문제 그 자체입니다. 추가로 아래를 해 보세요.

### 문제 1 ⭐ 나만의 진단 기록

메모장이나 스프레드시트에 파트별 점수 표를 만들고, 오늘 날짜(YYYY-MM-DD)와 함께 점수를 적으세요. 한 달 뒤 다시 적어 비교합니다.

::: details 정답 보기
정답이 따로 없는 문제입니다. 예를 들면 이런 표입니다.

| 날짜 | Part 0 | Part 1 | Part 2 | Part 3 | ... | Part 11 |
|---|---|---|---|---|---|---|
| 2026-11-30 | 10/10 | 11/12 | 12/14 | 13/16 | ... | 6/10 |

80%가 안 되는 칸에 표시를 해 두고 그 파트부터 복습합니다.
:::

### 문제 2 ⭐⭐ 실기 문제 변형하기

실기 4(CSV 날짜별 매출)를 고쳐서 **메뉴별** 매출을 구하고, 매출이 큰 순서로 출력하세요.

::: details 정답 보기
```python
# menu_sales.py
import csv
from collections import defaultdict
from pathlib import Path

path = Path("sales.csv")
path.write_text(
    "날짜,메뉴,수량,단가\n2026-11-01,라테,2,5000\n2026-11-01,모카,1,5500\n"
    "2026-11-02,라테,3,5000\n2026-11-02,아메리카노,x,4500\n",
    encoding="utf-8",
)

by_menu = defaultdict(int)
with path.open(encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        try:
            by_menu[row["메뉴"]] += int(row["수량"]) * int(row["단가"])
        except ValueError:
            continue
for menu, amount in sorted(by_menu.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{menu}: {amount:,}원")
path.unlink()
```

```text
라테: 25,000원
모카: 5,500원
아메리카노: 0원
```

아메리카노는 수량 오류 행 하나뿐인데 `0원`으로 나왔습니다. `by_menu[메뉴] += 값`은 "먼저 `by_menu[메뉴]`를 읽고(이때 `defaultdict`가 0을 만들어 넣음) → 오른쪽 `int(...)`를 계산"하는 순서라, `int("x")`에서 오류가 나기 전에 이미 키가 생겼기 때문입니다. 이것이 업무에 맞는지(오류만 있던 메뉴를 0원으로 보여 줄지, 아예 뺄지) 정해야 합니다. 빼려면 `amount = int(row["수량"]) * int(row["단가"])`를 먼저 계산한 뒤 더합니다. 이렇게 **실행해 보기 전에는 예상하기 어려운 동작**을 찾는 것이 직접 실행하는 이유입니다.
:::

### 문제 3 ⭐⭐⭐ 실기 7을 테스트로 검증하기

실기 7의 `read_chunks`에 대해 pytest 테스트를 쓰세요. 딱 나누어떨어지는 경우, 남는 경우, 빈 입력, `size=1`을 확인합니다.

::: details 정답 보기
```python
# test_chunks.py
import pytest
from chunks import read_chunks

@pytest.mark.parametrize("items, size, expected", [
    (range(6), 3, [[0, 1, 2], [3, 4, 5]]),
    (range(7), 3, [[0, 1, 2], [3, 4, 5], [6]]),
    ([], 3, []),
    ("ab", 1, [["a"], ["b"]]),
])
def test_read_chunks(items, size, expected):
    assert list(read_chunks(items, size)) == expected
```

```powershell
python -m pytest -q test_chunks.py
```

```text
....                                                                     [100%]
4 passed in 0.01s
```

`chunks.py`는 실기 7 정답에서 마지막 `print` 줄을 지운 파일입니다(지우지 않으면 import할 때 한 번 출력됩니다). 걸린 시간은 실행마다 다릅니다.
:::

## 확인 퀴즈

1. 체크 문항에서 ○로 답해도 되는 기준은 무엇인가요?
2. 한 파트를 "통과"로 보는 점수 기준은 얼마인가요?
3. 실기 2(한빛카페 놀이)에서 15의 배수 검사를 먼저 해야 하는 이유는 무엇인가요?
4. 중급 문항은 다 맞혔는데 입문 문항에 ×가 있다면 어떻게 해야 하나요?
5. 복습할 때 "읽기"보다 효과적인 방법 두 가지를 말해 보세요.

::: details 정답 보기
1. 아무것도 보지 않고 남에게 설명하거나 코드로 쓸 수 있을 때입니다.
2. 그 파트 만점의 80% 이상입니다.
3. 15는 3의 배수이기도 해서, 3의 배수 검사가 먼저 걸리면 "한빛"만 출력되고 아래 `elif`는 검사되지 않기 때문입니다.
4. 입문부터 다시 봅니다. 단계는 아래부터 채우며, 기초의 구멍은 나중에 찾기 어려운 버그가 됩니다.
5. 정답을 보지 않고 다시 풀기, 소리 내어 설명하기, 내 데이터로 변형해 만들기, 일부러 오류를 내 보기 중 두 가지.
:::

## 정리

- 자가 진단은 **체크 문항(설명할 수 있는가) + 실기(만들 수 있는가)** 두 가지로 합니다.
- ○는 "보지 않고 설명·작성 가능", 파트 만점의 80% 이상이면 통과입니다.
- 수준은 입문 → 초급 → 중급 → 고급 → 실무 준비 순서로 아래부터 채웁니다.
- 약점은 다시 읽기보다 **다시 풀기·설명하기·변형하기**로 메웁니다.
- 한 달 뒤 다시 진단하고, 잊은 것은 다시 보면 됩니다.

## 다음 단계

[다음 단계](./06-next-steps)에서 관심 분야별로 무엇을 더 공부할지 로드맵을 정합니다.
