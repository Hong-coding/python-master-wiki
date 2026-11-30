---
title: '성능: 측정 · 프로파일링 · 개선'
---

# 성능: 측정 · 프로파일링 · 개선

<LessonMeta level="마스터" :minutes="50" prev="관용구와 안티패턴으로 코드를 읽기 좋게 다듬었습니다." />

## 이번에 배울 것

- 성능을 고치기 전에 **먼저 측정해야 하는 이유**
- 작은 코드 조각의 시간을 재는 `timeit`, 구간 시간을 재는 `time.perf_counter`
- 프로그램 전체에서 느린 함수를 찾는 프로파일러 `cProfile`과 결과를 정리하는 `pstats`
- 가장 큰 효과를 내는 **알고리즘·자료구조 선택**(list의 `in` 대 set의 `in` 실측)
- 내장 함수·컴프리헨션·`str.join`으로 얻는 개선
- 같은 계산을 다시 하지 않는 `functools.lru_cache`
- 제너레이터로 메모리를 아끼고 `sys.getsizeof`·`tracemalloc`으로 확인하기
- CPython의 실험적 JIT(3.13·3.14·3.15)가 지금 어떤 상태인지

## 먼저 알아 둘 것

- [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator), [데코레이터](../part7-intermediate/02-decorator)
- [집합](../part3-collections/04-set)과 [딕셔너리](../part3-collections/03-dict)
- [실행 진입점(main 검사)](../part5-modules/02-main-package)

::: warning 이 레슨의 숫자는 이 PC의 측정값입니다
이 레슨의 시간·메모리 수치는 Windows 11, Python 3.13.3(64비트) PC에서 측정한 값입니다. **여러분의 PC에서는 다른 숫자가 나오고, 같은 PC에서도 실행할 때마다 조금씩 달라집니다.** 숫자 자체보다 "어느 쪽이 몇 배 빠른가"를 보세요.
:::

## 비유로 이해하기

병원에 가서 "몸이 안 좋아요"라고 하면 의사는 바로 수술하지 않습니다. 먼저 체온을 재고 피를 뽑고 사진을 찍어 **어디가 문제인지 진단**합니다. 진단 없이 수술부터 하면 멀쩡한 곳을 자를 수 있습니다.

프로그램도 같습니다. "느려요"라는 말을 듣고 감으로 코드를 고치면, 실제로는 전체 시간의 1%를 차지하는 곳을 열심히 고치느라 코드만 복잡해지기 쉽습니다. 그래서 성능 작업은 언제나 이 순서를 지킵니다.

```mermaid
flowchart LR
  m1["1. 측정<br/>얼마나 느린가"] --> p["2. 프로파일링<br/>어디가 느린가"]
  p --> f["3. 한 곳만 고치기<br/>자료구조 · 알고리즘 우선"]
  f --> m2["4. 다시 측정<br/>정말 빨라졌나 · 결과는 같은가"]
  m2 -->|"아직 느리면"| p
```

측정으로 현재 상태를 숫자로 잡고, 프로파일러로 시간이 몰린 곳을 찾고, 그곳만 고친 뒤, 다시 측정해 실제로 빨라졌는지와 결과가 그대로인지 확인합니다. 충분히 빨라질 때까지 이 과정을 반복합니다.

## 개념 설명

### 언제 성능을 신경 써야 하나요?

"섣부른 최적화는 모든 악의 근원"이라는 유명한 말이 있습니다. 처음에는 **읽기 좋고 정확한 코드**를 쓰고, 실제로 느리다는 문제가 생겼을 때 측정하고 고칩니다. 다만 아래 두 가지는 처음부터 신경 쓰는 것이 좋습니다.

1. **자료구조 선택.** "있는지 찾기"를 많이 할 데이터라면 처음부터 `set`이나 `dict`를 씁니다. 나중에 바꾸기 어렵고 효과가 큽니다.
2. **불필요하게 전부 메모리에 올리지 않기.** 수 GB 로그 파일을 `readlines()`로 한 번에 읽으면 프로그램이 멈출 수 있습니다.

### time.perf_counter: 구간 시간 재기

가장 단순한 측정 방법은 시작 시각과 끝 시각의 차이를 구하는 것입니다. 시간 측정에는 `time.time()`이 아니라 `time.perf_counter()`를 씁니다. `perf_counter`는 시스템 시계가 바뀌어도 영향을 받지 않고, 해상도(잴 수 있는 가장 작은 단위)가 높습니다.

```python
# perf_counter_demo.py
import time

start = time.perf_counter()
total = sum(i * i for i in range(5_000_000))
elapsed = time.perf_counter() - start
print(f"합계: {total}")
print(f"걸린 시간: {elapsed:.3f}초")
```

```text
합계: 41666654166667500000
걸린 시간: 0.246초
```

걸린 시간은 실행할 때마다 달라집니다. `perf_counter()`가 돌려주는 값 자체는 "어떤 기준점부터 흐른 초"라서 의미가 없고, **두 값의 차이**만 의미가 있습니다.

### timeit: 짧은 코드를 여러 번 반복해 재기

한 번만 재면 우연히 다른 프로그램이 CPU를 쓸 때와 겹쳐 결과가 흔들립니다. `timeit` 모듈은 코드를 **수천~수백만 번 반복**해 재므로 짧은 코드 비교에 알맞습니다.

#### 명령줄에서 쓰기

```powershell
python -m timeit "sum(range(1000))"
python -m timeit "'-'.join(str(n) for n in range(100))"
python -m timeit "'-'.join([str(n) for n in range(100)])"
python -m timeit "'-'.join(map(str, range(100)))"
```

```text
1000 loops, best of 5: 7.16 usec per loop
50000 loops, best of 5: 6.37 usec per loop
50000 loops, best of 5: 4.62 usec per loop
50000 loops, best of 5: 4.38 usec per loop
```

(첫 줄은 `-n 1000`으로 반복 횟수를 정해 실행한 결과입니다.) 출력 읽는 법:

- `50000 loops`: 한 번 잴 때 코드를 5만 번 반복했습니다(반복 횟수는 `timeit`이 알아서 정합니다).
- `best of 5`: 그렇게 5번 재서 **가장 빠른 값**을 골랐습니다. 가장 빠른 값이 "다른 방해가 가장 적었던" 값이기 때문입니다.
- `4.62 usec per loop`: 한 번 실행에 4.62마이크로초(100만분의 1초) 걸렸습니다.

흥미로운 결과가 있습니다. `join`에 제너레이터를 넘긴 둘째 줄보다 리스트 컴프리헨션을 넘긴 셋째 줄이 더 빠릅니다. `str.join`은 내부에서 어차피 리스트를 만들기 때문에, 제너레이터를 넘기면 한 단계를 더 거치는 셈입니다. 이처럼 **"당연히 이게 빠르겠지"는 자주 틀립니다.** 그래서 잽니다.

#### 코드에서 쓰기

```python
# list_vs_set.py
import timeit

numbers_list = list(range(100_000))
numbers_set = set(numbers_list)

t_list = timeit.timeit("99_999 in numbers_list", globals=globals(), number=1_000)
t_set = timeit.timeit("99_999 in numbers_set", globals=globals(), number=1_000)

print(f"list에서 찾기 1,000번: {t_list:.4f}초")
print(f"set에서 찾기 1,000번:  {t_set:.6f}초")
print(f"set이 약 {t_list / t_set:,.0f}배 빠릅니다")
```

```text
list에서 찾기 1,000번: 0.5528초
set에서 찾기 1,000번:  0.000020초
set이 약 27,504배 빠릅니다
```

- `timeit.timeit(코드문자열, globals=globals(), number=횟수)`: `number`번 실행한 **총 시간**(초)을 돌려줍니다.
- `globals=globals()`를 주어야 코드 문자열 안에서 내 변수(`numbers_list`)를 쓸 수 있습니다.
- 함수를 재고 싶다면 문자열 대신 함수를 넘겨도 됩니다: `timeit.timeit(my_func, number=10)`.

배수(27,504배)는 실행할 때마다 크게 흔들립니다. set 쪽 시간이 너무 짧아 조금만 달라져도 배수가 크게 바뀌기 때문입니다. 중요한 것은 **수만 배 단위의 차이**라는 점입니다. 이유는 다음 절에서 봅니다.

### 알고리즘과 자료구조: 가장 큰 효과

#### 왜 list의 in은 느리고 set의 in은 빠른가

```mermaid
flowchart TD
  q["99999가 있나요?"] --> l["list<br/>0번부터 하나씩 비교"]
  q --> s["set<br/>해시값으로 자리를 바로 계산"]
  l --> l2["최악 100,000번 비교<br/>데이터가 2배면 2배 느림"]
  s --> s2["보통 1~2번 비교<br/>데이터가 늘어도 거의 그대로"]
```

리스트는 원소를 순서대로 늘어놓은 것이라, `in`은 처음부터 끝까지 하나씩 비교합니다(**선형 탐색**). 데이터가 10배 늘면 시간도 10배 늡니다. 집합과 딕셔너리는 값의 **해시**(hash, 값을 숫자로 요약한 것)로 저장 위치를 바로 계산하므로 데이터가 늘어도 찾는 시간이 거의 늘지 않습니다.

이런 "데이터 양에 따라 시간이 어떻게 늘어나는가"를 표기하는 방법이 **빅오 표기법**(Big-O notation)입니다.

| 표기 | 읽는 법 | 데이터가 10배면 | 예 |
|---|---|---|---|
| O(1) | 상수 시간 | 거의 그대로 | `set`·`dict`에서 찾기·넣기, 리스트 `append`, 인덱스 접근 `xs[i]` |
| O(log n) | 로그 시간 | 조금 늘어남 | 정렬된 리스트에서 `bisect`로 찾기 |
| O(n) | 선형 시간 | 10배 | 리스트 `in`, `xs.index()`, `xs.count()`, `sum(xs)` |
| O(n log n) | | 10배보다 조금 더 | `sorted()`, `list.sort()` |
| O(n²) | 제곱 시간 | 100배 | 반복문 안에서 리스트 `in` 하기 |

**반복문 안에서 리스트 `in`을 하면 O(n²)가 됩니다.** 실무에서 가장 흔한 성능 문제입니다. 데이터가 1,000개일 때는 티가 안 나다가 10만 개가 되면 갑자기 몇 분씩 걸립니다.

#### 작은 데이터에서는 차이가 작다

```python
# small_in.py
import timeit

small_list = ["아메리카노", "라테", "모카", "녹차", "유자차"]
small_set = set(small_list)

print("list:", timeit.timeit("'유자차' in small_list", globals=globals(), number=1_000_000))
print("set: ", timeit.timeit("'유자차' in small_set", globals=globals(), number=1_000_000))
```

```text
list: 0.05067490000510588
set:  0.025549400015734136
```

원소가 5개뿐이면 100만 번을 찾아도 차이가 0.025초입니다. 이런 곳을 고치는 것은 의미가 거의 없습니다. 자료구조 선택의 효과는 **데이터가 클수록, 반복 횟수가 많을수록** 커집니다.

#### 자료구조 고르기 표

| 하고 싶은 일 | 알맞은 자료구조 |
|---|---|
| 있는지 자주 확인 | `set` |
| 키로 값 찾기 | `dict` |
| 순서대로 모으고 끝에 추가 | `list` |
| 앞뒤 양쪽에서 넣고 빼기(대기열) | `collections.deque` (리스트의 `pop(0)`·`insert(0, x)`는 O(n)) |
| 개수 세기 | `collections.Counter` |
| 가장 작은(큰) 것 몇 개만 계속 꺼내기 | `heapq` |
| 정렬 상태를 유지하며 찾기 | 정렬된 리스트 + `bisect` |

### cProfile: 어디가 느린지 찾기

`timeit`은 "이 두 코드 중 무엇이 빠른가"를 비교할 때 씁니다. 하지만 큰 프로그램에서 **어디가 느린지**는 알려 주지 않습니다. 그때 쓰는 것이 **프로파일러**(profiler, 함수마다 몇 번 불렸고 얼마나 걸렸는지 기록하는 도구)입니다. 표준 라이브러리의 `cProfile`을 씁니다.

주문 20만 건 중 VIP 메뉴 주문을 골라 보고서 문자열을 만드는 프로그램입니다.

```python
# report.py
import random

def make_orders(n):
    random.seed(42)
    menus = ["아메리카노", "라테", "모카", "녹차", "유자차"]
    return [(random.choice(menus), random.randint(1, 5)) for _ in range(n)]

def find_vip(orders, vip_names):
    result = []
    for name, qty in orders:
        if name in vip_names:      # vip_names가 리스트라 매번 처음부터 찾습니다
            result.append((name, qty))
    return result

def build_text(orders):
    text = ""
    for name, qty in orders:
        text += f"{name}:{qty}\n"  # 문자열을 계속 새로 만듭니다
    return text

def main():
    orders = make_orders(200_000)
    vip_names = ["모카", "유자차"] + [f"없는메뉴{i}" for i in range(300)]
    vip_orders = find_vip(orders, vip_names)
    text = build_text(vip_orders)
    print(f"VIP 주문 {len(vip_orders)}건, 보고서 {len(text)}글자")

if __name__ == "__main__":
    main()
```

명령줄에서 `-m cProfile`로 실행하고, `-s cumulative`로 누적 시간 순으로 정렬합니다.

```powershell
python -m cProfile -s cumulative report.py
```

```text
VIP 주문 79965건, 보고서 439903글자
         3121361 function calls (3121338 primitive calls) in 0.926 seconds

   Ordered by: cumulative time

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
      3/1    0.000    0.000    0.926    0.926 {built-in method builtins.exec}
        1    0.004    0.004    0.926    0.926 report.py:1(<module>)
        1    0.000    0.000    0.917    0.917 report.py:22(main)
        1    0.077    0.077    0.679    0.679 report.py:4(make_orders)
   200000    0.046    0.000    0.343    0.000 random.py:336(randint)
   200000    0.121    0.000    0.297    0.000 random.py:295(randrange)
   400000    0.172    0.000    0.263    0.000 random.py:245(_randbelow_with_getrandbits)
   200000    0.094    0.000    0.259    0.000 random.py:345(choice)
        1    0.218    0.218    0.225    0.225 report.py:9(find_vip)
   640167    0.053    0.000    0.053    0.000 {method 'getrandbits' of '_random.Random' objects}
   600000    0.047    0.000    0.047    0.000 {built-in method _operator.index}
   400000    0.038    0.000    0.038    0.000 {method 'bit_length' of 'int' objects}
   400107    0.031    0.000    0.031    0.000 {built-in method builtins.len}
        1    0.013    0.013    0.013    0.013 report.py:16(build_text)
    80019    0.007    0.000    0.007    0.000 {method 'append' of 'list' objects}
...
```

출력이 길어 `import` 관련 줄 이하는 줄였습니다.

#### 열 읽는 법

| 열 | 뜻 |
|---|---|
| `ncalls` | 호출 횟수. `3/1`은 "전체 3번 중 재귀가 아닌 호출 1번" |
| `tottime` | 그 함수 **자체**에서 쓴 시간(안에서 부른 다른 함수 시간은 뺌) |
| `percall`(첫째) | `tottime ÷ ncalls` |
| `cumtime` | 그 함수와 **그 안에서 부른 모든 함수**까지 합친 누적 시간 |
| `percall`(둘째) | `cumtime ÷ 원시 호출 수` |
| `filename:lineno(function)` | 어느 파일 몇 번째 줄의 어떤 함수인지 |

#### 결과 해석

- `main`의 누적 시간 0.917초 중 `make_orders`가 0.679초입니다. 그런데 이것은 **테스트 데이터를 만드는 시간**(난수 생성)이라 실제 프로그램에서는 파일을 읽는 부분에 해당합니다. 여기서는 고칠 대상이 아닙니다.
- `find_vip`는 **자체 시간**(`tottime`)이 0.218초로, 우리 코드 중 가장 무겁습니다. 20만 번 반복하면서 매번 302개짜리 리스트를 처음부터 훑기 때문입니다.
- 의외로 `build_text`는 0.013초밖에 안 걸립니다. 문자열 `+=`가 느리다고 배웠지만 CPython은 이 패턴을 내부적으로 최적화하므로 이 정도 규모에서는 문제가 아닙니다. **감으로 `build_text`부터 고쳤다면 헛수고였을 것입니다.**

`cProfile` 자체도 함수 호출마다 기록을 남기느라 프로그램을 느리게 만듭니다(그래서 0.9초로 늘었습니다). 절대 시간보다 **비율**을 봅니다.

#### pstats로 결과 저장하고 다시 보기

결과를 파일로 저장해 두고 원하는 방식으로 정렬·필터링할 수 있습니다.

```powershell
python -m cProfile -o report.prof report.py
```

```python
# show_stats.py
import pstats

stats = pstats.Stats("report.prof")
stats.strip_dirs().sort_stats("tottime").print_stats(5)
```

```text
Mon Nov 30 21:45:01 2026    report.prof

         3121361 function calls (3121338 primitive calls) in 0.952 seconds

   Ordered by: internal time
   List reduced from 135 to 5 due to restriction <5>

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.217    0.217    0.223    0.223 report.py:9(find_vip)
   400000    0.174    0.000    0.267    0.000 random.py:245(_randbelow_with_getrandbits)
   200000    0.124    0.000    0.301    0.000 random.py:295(randrange)
   200000    0.096    0.000    0.263    0.000 random.py:345(choice)
        1    0.079    0.079    0.690    0.690 report.py:4(make_orders)
```

- `strip_dirs()`: 긴 폴더 경로를 떼고 파일 이름만 남깁니다.
- `sort_stats("tottime")`: 자체 시간 순. `"cumulative"`(누적), `"ncalls"`(호출 수)도 자주 씁니다.
- `print_stats(5)`: 위에서 5줄만. `print_stats("report")`처럼 문자열을 주면 그 글자가 든 줄만 보여 줍니다.
- 첫 줄의 날짜는 파일을 만든 시각입니다.

`tottime` 순으로 보니 `find_vip`가 1등입니다. 이제 이곳 **한 곳만** 고칩니다.

#### 고치고 다시 재기

`find_vip`는 그대로 두고 넘기는 `vip_names`만 집합으로 바꿉니다.

```python
# compare_vip.py
import time
from report import make_orders, find_vip

orders = make_orders(200_000)
vip_list = ["모카", "유자차"] + [f"없는메뉴{i}" for i in range(300)]
vip_set = set(vip_list)

for label, vip in (("리스트", vip_list), ("집합", vip_set)):
    start = time.perf_counter()
    result = find_vip(orders, vip)
    print(f"{label}: {len(result)}건, {time.perf_counter() - start:.4f}초")
```

```text
리스트: 79965건, 0.2925초
집합: 79965건, 0.0101초
```

결과 건수(79965건)는 그대로이고 시간은 약 29배 줄었습니다. `report.py`에 `if __name__ == "__main__":` 검사가 있어서 `import`해도 `main()`이 실행되지 않은 점도 눈여겨보세요.

::: tip 그래픽으로 보고 싶다면
`.prof` 파일을 그림으로 보여 주는 외부 도구(예: snakeviz)도 있습니다. 설치하기 전에는 [다음 단계](./06-next-steps)에서 다루는 대로 라이선스와 관리 상태를 확인하세요. 표준 라이브러리만으로도 위처럼 충분히 분석할 수 있습니다.
:::

### 내장 함수와 컴프리헨션

파이썬 반복문의 한 바퀴는 바이트코드 여러 개를 실행합니다. 내장 함수 `sum`·`max`·`min`·`sorted`·`any`·`all`과 `str.join`은 반복을 C 코드 안에서 처리하므로 빠릅니다.

```python
# loop_vs_builtin.py
import timeit

prices = list(range(1_000_000))

def manual_sum():
    total = 0
    for p in prices:
        total += p
    return total

def builtin_sum():
    return sum(prices)

def append_loop():
    result = []
    for p in prices:
        result.append(p * 2)
    return result

def comprehension():
    return [p * 2 for p in prices]

for f in (manual_sum, builtin_sum, append_loop, comprehension):
    t = timeit.timeit(f, number=10)
    print(f"{f.__name__:14} {t:.3f}초 (10회)")
```

```text
manual_sum     0.183초 (10회)
builtin_sum    0.037초 (10회)
append_loop    0.501초 (10회)
comprehension  0.457초 (10회)
```

- 직접 더하기보다 `sum()`이 약 5배 빠릅니다.
- `append` 반복문보다 컴프리헨션이 약간(약 10%) 빠릅니다. 예전 버전에서는 차이가 더 컸지만, 최근 CPython은 반복문도 많이 빨라져서 차이가 줄었습니다. 컴프리헨션은 속도보다 **읽기 좋아서** 씁니다.

문자열 이어 붙이기도 재 봅니다.

```python
# concat.py
import timeit

def plus_concat(n):
    result = ""
    for i in range(n):
        result += str(i)
    return result

def join_concat(n):
    return "".join(str(i) for i in range(n))

def join_list(n):
    return "".join([str(i) for i in range(n)])

for func in (plus_concat, join_concat, join_list):
    t = timeit.timeit(lambda: func(10_000), number=200)
    print(f"{func.__name__:12} {t:.3f}초")
```

```text
plus_concat  0.197초
join_concat  0.114초
join_list    0.092초
```

`join`이 `+=`보다 약 2배 빠르고, 앞에서 본 대로 리스트를 넘긴 `join`이 가장 빠릅니다.

### lru_cache: 같은 계산을 다시 하지 않기

같은 인수로 여러 번 불리는 함수라면 결과를 기억해 두었다가 돌려주면 됩니다. 이를 **메모이제이션**(memoization, 결과를 메모해 두기)이라고 하고, `functools.lru_cache` 데코레이터가 해 줍니다. LRU는 Least Recently Used의 줄임말로, 저장 공간이 차면 **가장 오래 안 쓴 결과부터 버린다**는 뜻입니다.

```python
# fib_cache.py
import time
from functools import lru_cache

def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

@lru_cache(maxsize=None)
def fib_cached(n):
    if n < 2:
        return n
    return fib_cached(n - 1) + fib_cached(n - 2)

start = time.perf_counter()
print(fib(30))
print(f"캐시 없음: {time.perf_counter() - start:.3f}초")

start = time.perf_counter()
print(fib_cached(30))
print(f"캐시 있음: {time.perf_counter() - start:.6f}초")
print(fib_cached.cache_info())
print(fib_cached(300))
```

```text
832040
캐시 없음: 0.076초
832040
캐시 있음: 0.000040초
CacheInfo(hits=28, misses=31, maxsize=None, currsize=31)
222232244629420445529739893461909967206666939096499764990979600
```

- 캐시 없는 `fib(30)`은 같은 값을 계속 다시 계산해 약 269만 번(2,692,537번) 호출됩니다. 캐시가 있으면 `fib_cached(0)`부터 `fib_cached(30)`까지 31개를 한 번씩만 계산합니다(`misses=31`).
- `cache_info()`: `hits`(기억해 둔 값을 돌려준 횟수), `misses`(새로 계산한 횟수), `currsize`(저장된 결과 수).
- 캐시 없는 `fib(300)`은 사실상 끝나지 않지만, 캐시가 있으면 바로 나옵니다.
- `maxsize=None`은 무제한, `maxsize=128`처럼 숫자를 주면 그 개수까지만 기억합니다. Python 3.9부터는 `@functools.cache`가 `lru_cache(maxsize=None)`과 같습니다.

::: warning lru_cache를 쓰면 안 되는 경우
- **인수가 해시 가능해야 합니다.** 리스트·딕셔너리를 인수로 받는 함수에는 쓸 수 없습니다(`TypeError: unhashable type: 'list'`).
- **결과가 바뀌는 함수**(현재 시각, 난수, 파일·DB 내용을 읽는 함수)에 쓰면 오래된 값을 돌려줍니다.
- **부작용이 있는 함수**(이메일 보내기, 파일 쓰기)에 쓰면 두 번째 호출부터 아무 일도 하지 않습니다.
- 무제한 캐시는 메모리를 계속 차지합니다. 인수 종류가 많다면 `maxsize`를 정합니다.
:::

### 제너레이터로 메모리 아끼기

시간뿐 아니라 메모리도 성능입니다. 메모리가 부족하면 운영체제가 디스크를 메모리처럼 쓰기 시작해 프로그램이 극도로 느려지거나, `MemoryError`로 멈춥니다.

#### sys.getsizeof: 객체 하나의 크기

```python
# memory_size.py
import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))

print(f"리스트: {sys.getsizeof(squares_list):,} 바이트")
print(f"제너레이터: {sys.getsizeof(squares_gen):,} 바이트")
print(sum(squares_gen) == sum(squares_list))
```

```text
리스트: 8,448,728 바이트
제너레이터: 200 바이트
True
```

리스트는 약 8MB, 제너레이터는 200바이트입니다. 제너레이터는 값을 미리 만들지 않고 "다음 값을 만드는 방법"만 들고 있기 때문입니다. 합계는 같습니다.

단, `sys.getsizeof`는 **그 객체 자체의 크기**만 알려 줍니다. 리스트의 8MB는 정수 100만 개를 가리키는 "주소 목록"의 크기이고, 정수 객체들이 차지하는 메모리는 포함되지 않습니다. 실제 사용량은 더 큽니다. 프로그램 전체의 메모리 사용을 보려면 `tracemalloc`을 씁니다.

#### tracemalloc: 실제로 할당된 메모리 추적

```python
# trace_memory.py
import tracemalloc

def with_list(n):
    return sum([i * i for i in range(n)])

def with_generator(n):
    return sum(i * i for i in range(n))

for func in (with_list, with_generator):
    tracemalloc.start()
    func(1_000_000)
    current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(f"{func.__name__:15} 최대 메모리 {peak / 1024 / 1024:.2f} MB")
```

```text
with_list       최대 메모리 38.57 MB
with_generator  최대 메모리 0.00 MB
```

- `tracemalloc.start()`부터 `stop()`까지 파이썬이 할당한 메모리를 추적합니다.
- `get_traced_memory()`는 `(현재, 최대)`를 바이트로 돌려줍니다. 리스트 방식은 정수 객체까지 포함해 **최대 38MB**를 썼고, 제너레이터 방식은 거의 쓰지 않았습니다(0.00MB로 표시될 만큼 작음).
- 01 레슨에서 `sum([...])`의 대괄호를 빼라고 한 이유가 이것입니다.

#### 큰 파일은 한 줄씩

파일 객체는 그 자체가 한 줄씩 꺼내 주는 이터레이터입니다. `readlines()`로 전부 읽지 말고 `for line in f:`로 순회합니다. 이 레슨 끝의 문제 5에서 직접 재 봅니다.

### 그 밖의 개선 방법(간단히)

| 방법 | 언제 | 어디서 배우나 |
|---|---|---|
| 지역 변수 활용, 반복문 밖으로 계산 빼기 | 반복문 안에서 같은 계산을 반복할 때 | 이 레슨 |
| `concurrent.futures` 스레드 | 네트워크·파일 대기(I/O)가 많을 때 | [threading과 concurrent.futures](../part8-advanced/02-threading) |
| `multiprocessing`, 프로세스 풀 | 순수 계산(CPU)이 많을 때 | [multiprocessing과 free-threaded 빌드](../part8-advanced/03-multiprocessing) |
| `asyncio` | 동시에 수천 개 연결을 기다릴 때 | [asyncio 기초](../part8-advanced/04-asyncio-basics) |
| pandas·NumPy 벡터 연산 | 표·숫자 데이터를 한꺼번에 계산할 때 | [pandas 데이터 분석 입문](../part10-practice/04-pandas) |
| 최신 Python으로 올리기 | 코드 수정 없이 | 04 레슨 |

### CPython의 JIT: 지금 어디까지 왔나

**JIT**(Just-In-Time 컴파일러)는 프로그램을 실행하는 도중에 자주 실행되는 부분을 기계어로 바꿔 빠르게 만드는 기술입니다. 공식 Python(CPython)에도 3.13부터 실험적 JIT가 들어오고 있습니다. 아래는 각 버전의 공식 What's New 문서에서 확인한 내용입니다.

| 버전 | 상태(공식 문서 기준) |
|---|---|
| 3.13 | PEP 744. 소스에서 `--enable-experimental-jit` 옵션으로 빌드해야 하고, **기본으로 꺼져 있습니다.** 성능 향상은 "modest"(크지 않음)라고 적혀 있습니다. python.org 공식 설치 파일로 설치한 3.13에는 JIT를 켜는 기능이 없습니다. |
| 3.14 | Windows·macOS 공식 설치 파일에 실험적 JIT가 **포함**되었고, 환경 변수 `PYTHON_JIT=1`로 켜서 시험해 볼 수 있습니다. 운영 환경에는 권장하지 않으며, 작업에 따라 **10% 느려지거나 20% 빨라질 수 있다**고 적혀 있습니다. `sys._jit.is_available()`, `sys._jit.is_enabled()`로 상태를 확인합니다. free-threaded 빌드에서는 JIT를 쓸 수 없습니다. |
| 3.15 | JIT가 "대폭 개선"되었다고 소개합니다. pyperformance 벤치마크에서 x86-64 Linux 기준 표준 인터프리터 대비 기하평균 7~8%, AArch64 macOS 기준 11~12% 빨라졌고, 작업에 따라 약 15% 느려지는 경우부터 2배 이상 빨라지는 경우까지 편차가 크다고 적혀 있습니다. 여전히 "experimental"(실험적)이라는 이름이 붙어 있습니다. |

이 PC의 3.13에서 확인해 보면 JIT 관련 기능이 없습니다.

```powershell
python -c "import sys; print(hasattr(sys, '_jit'))"
```

```text
False
```

`sys._jit`는 3.14에서 생긴 이름이라 3.13에서는 `False`가 나옵니다. 3.14·3.15의 JIT는 이 위키에서 직접 실행해 보지 못했습니다.

**정리하면:** JIT는 아직 실험 단계이고, 켜는 방법과 효과가 버전·운영체제마다 다릅니다. 지금은 "언젠가 코드 수정 없이 빨라질 수 있다" 정도로 알아 두고, 성능 문제는 이 레슨의 방법(측정 → 자료구조·알고리즘 개선)으로 해결합니다. 시험해 보려면 해당 버전의 What's New 문서를 먼저 확인하세요.

## 자주 하는 실수

### 실수 1: timeit 코드 문자열에서 내 변수를 못 찾음

```python
# timeit_globals.py
import timeit

numbers = list(range(1000))
print(timeit.timeit("500 in numbers", number=1000))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\timeit_globals.py", line 4, in <module>
    print(timeit.timeit("500 in numbers", number=1000))
          ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\timeit.py", line 237, in timeit
    return Timer(stmt, setup, timer, globals).timeit(number)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^
  File "C:\Python313\Lib\timeit.py", line 180, in timeit
    timing = self.inner(it, self.timer)
  File "<timeit-src>", line 6, in inner
NameError: name 'numbers' is not defined. Did you forget to import 'numbers'?
```

**원인:** `timeit`은 코드 문자열을 별도의 공간에서 실행하므로 내 모듈의 변수가 보이지 않습니다. 마지막 줄의 "Did you forget to import 'numbers'?"는 표준 라이브러리에 우연히 `numbers`라는 모듈이 있어서 나온 제안이라 이 경우에는 **엉뚱한 힌트**입니다. "Did you mean" 제안은 참고만 하고, 원인은 직접 판단하세요.

**해결:** `globals=globals()`를 넘기거나, `setup="numbers = list(range(1000))"`로 준비 코드를 따로 줍니다. 함수를 직접 넘기는 방법(`timeit.timeit(lambda: 500 in numbers, number=1000)`)도 있습니다.

### 실수 2: lru_cache 함수에 리스트를 넘김

```python
# cache_list.py
from functools import lru_cache

@lru_cache
def total_price(items):
    return sum(items)

print(total_price((4500, 5000)))
print(total_price([4500, 5000]))
```

```text
9500
Traceback (most recent call last):
  File "C:\py-practice\cache_list.py", line 8, in <module>
    print(total_price([4500, 5000]))
          ~~~~~~~~~~~^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

**원인:** `lru_cache`는 인수를 딕셔너리의 키로 써서 결과를 기억합니다. 리스트는 바뀔 수 있어 해시할 수 없으므로 키가 될 수 없습니다. 튜플은 됩니다(첫 줄).

**해결:** 인수를 튜플로 바꿔 넘기거나(`total_price(tuple(items))`), 캐시가 정말 필요한지 다시 생각합니다.

### 실수 3: 측정하지 않고 고친 뒤 결과가 달라짐

```python
# wrong_opt.py
orders = ["라테", "모카", "라테", "아메리카노"]

# 원래 코드: 처음 나온 순서대로 중복 제거
result = []
for o in orders:
    if o not in result:
        result.append(o)
print(result)

# "set이 빠르다"며 고친 코드
print(list(set(orders)))
```

```text
['라테', '모카', '아메리카노']
['아메리카노', '모카', '라테']
```

**원인:** `set`은 순서를 지키지 않습니다. 둘째 줄의 순서는 실행할 때마다 바뀔 수 있습니다. 빨라졌지만 **결과가 달라졌습니다.**

**해결:** 성능을 고친 뒤에는 반드시 결과가 같은지 확인합니다(테스트가 있으면 테스트를 돌립니다). 순서를 지키며 중복을 없애려면 `list(dict.fromkeys(orders))`를 씁니다. 딕셔너리는 3.7부터 넣은 순서를 지킵니다.

### 실수 4: 프로파일 결과의 절대 시간을 그대로 믿음

**원인:** `cProfile`은 모든 함수 호출을 기록하느라 프로그램을 느리게 만듭니다. 작은 함수를 수십만 번 부르는 코드일수록 더 느려집니다. 앞의 `report.py`도 프로파일러 없이 실행하면 더 빨리 끝납니다.

**해결:** 프로파일 결과는 **어디에 시간이 몰리는지(비율)**를 찾는 데 쓰고, 고친 전후의 실제 시간은 `perf_counter`나 `timeit`으로 프로파일러 없이 다시 잽니다.

## 직접 해 보기

### 문제 1 ⭐ perf_counter로 재기

1부터 300만까지의 수 중 3의 배수의 합을 구하는 코드를 쓰고, `time.perf_counter()`로 걸린 시간을 소수점 셋째 자리까지 출력하세요.

::: details 정답 보기
```python
# ex1_perf.py
import time

start = time.perf_counter()
total = sum(n for n in range(1, 3_000_001) if n % 3 == 0)
elapsed = time.perf_counter() - start
print(total)
print(f"{elapsed:.3f}초")
```

```text
1500001500000
0.108초
```

합계는 언제나 같고, 걸린 시간은 PC와 실행 때마다 다릅니다. `sum(range(3, 3_000_001, 3))`처럼 쓰면 조건 검사 없이 더 빠릅니다.
:::

### 문제 2 ⭐ timeit으로 비교하기

`python -m timeit`으로 `list(range(1000))`의 합을 `sum()`으로 구하는 것과 `for` 반복문으로 구하는 것을 비교하세요. 반복문은 한 줄에 쓰기 어려우니 함수를 정의하는 `-s`(setup) 옵션을 써 보세요.

::: details 정답 보기
```powershell
python -m timeit -s "xs = list(range(1000))" "sum(xs)"
python -m timeit -s "xs = list(range(1000))" -s "def f():" -s "    t = 0" -s "    for x in xs: t += x" -s "    return t" "f()"
```

```text
100000 loops, best of 5: 2.96 usec per loop
20000 loops, best of 5: 14.9 usec per loop
```

`-s`는 측정하지 않는 준비 코드이고 여러 번 줄 수 있습니다(줄마다 하나씩). 이 PC에서는 `sum()`이 약 5배 빨랐습니다. 숫자는 PC마다 다릅니다.
:::

### 문제 3 ⭐⭐ cProfile로 범인 찾기

아래 코드는 중복을 제거하는 두 함수입니다. `cProfile.run()`으로 둘을 각각 프로파일링하고, 왜 차이가 나는지 설명하세요. 두 결과가 같은지도 확인하세요.

```python
# dedupe.py
import cProfile
import random

def make_ids(n):
    random.seed(1)
    return [random.randint(1, n // 2) for _ in range(n)]

def dedupe_slow(ids):
    seen = []
    result = []
    for i in ids:
        if i not in seen:
            seen.append(i)
            result.append(i)
    return result

def dedupe_fast(ids):
    seen = set()
    result = []
    for i in ids:
        if i not in seen:
            seen.add(i)
            result.append(i)
    return result

ids = make_ids(20_000)
cProfile.run("dedupe_slow(ids)", sort="tottime")
cProfile.run("dedupe_fast(ids)", sort="tottime")
print(dedupe_slow(ids) == dedupe_fast(ids) == list(dict.fromkeys(ids)))
```

::: details 정답 보기
```text
         17336 function calls in 0.408 seconds

   Ordered by: internal time

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.406    0.406    0.408    0.408 dedupe.py:9(dedupe_slow)
    17332    0.002    0.000    0.002    0.000 {method 'append' of 'list' objects}
        1    0.000    0.000    0.408    0.408 {built-in method builtins.exec}
        1    0.000    0.000    0.408    0.408 <string>:1(<module>)
        1    0.000    0.000    0.000    0.000 {method 'disable' of '_lsprof.Profiler' objects}


         17336 function calls in 0.004 seconds

   Ordered by: internal time

   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.003    0.003    0.004    0.004 dedupe.py:18(dedupe_fast)
     8666    0.001    0.000    0.001    0.000 {method 'add' of 'set' objects}
     8666    0.001    0.000    0.001    0.000 {method 'append' of 'list' objects}
        1    0.000    0.000    0.004    0.004 <string>:1(<module>)
        1    0.000    0.000    0.004    0.004 {built-in method builtins.exec}
        1    0.000    0.000    0.000    0.000 {method 'disable' of '_lsprof.Profiler' objects}


True
```

- 호출 횟수는 둘 다 17336번으로 같은데 시간은 약 100배 차이 납니다.
- 시간 대부분이 `dedupe_slow` **자체**(`tottime` 0.406초)에 있습니다. `i not in seen`은 함수 호출이 아니라 연산자라서 따로 줄에 나오지 않고 `dedupe_slow`의 자체 시간에 들어갑니다. `seen`이 리스트라 이 검사가 O(n)이고, 반복문 안이므로 전체는 O(n²)입니다.
- `seen`을 집합으로 바꾸면 검사가 O(1)이 됩니다.
- 마지막 줄 `True`로 세 방식의 결과(순서까지)가 같음을 확인했습니다.
:::

### 문제 4 ⭐⭐ lru_cache 적용하기

지역별 배송비를 느린 외부 시스템에서 조회한다고 가정합니다(0.2초 걸림). `lru_cache`를 적용해 같은 지역은 다시 조회하지 않게 하고, `cache_info()`로 적중 횟수를 확인하세요. 마지막에 `cache_clear()`로 캐시를 비워 보세요.

::: details 정답 보기
```python
# shipping.py
import time
from functools import lru_cache

@lru_cache(maxsize=128)
def shipping_fee(region):
    time.sleep(0.2)  # 느린 외부 조회를 흉내 냅니다
    return {"서울": 3000, "부산": 3500}.get(region, 5000)

start = time.perf_counter()
for region in ["서울", "부산", "서울", "서울", "제주", "부산"]:
    shipping_fee(region)
print(f"{time.perf_counter() - start:.2f}초")
print(shipping_fee.cache_info())
shipping_fee.cache_clear()
print(shipping_fee.cache_info())
```

```text
0.60초
CacheInfo(hits=3, misses=3, maxsize=128, currsize=3)
CacheInfo(hits=0, misses=0, maxsize=128, currsize=0)
```

6번 조회 중 실제 조회(`misses`)는 서울·부산·제주 3번뿐이라 0.2초 × 3 = 약 0.6초가 걸렸습니다. 캐시가 없다면 약 1.2초입니다. 실제 배송비가 바뀔 수 있다면 주기적으로 `cache_clear()`를 불러야 합니다.
:::

### 문제 5 ⭐⭐⭐ 큰 파일의 메모리 비교

30만 줄짜리 로그 파일을 만든 뒤, `readlines()`로 전부 읽어서 `ERROR` 줄을 세는 함수와 `for line in f:`로 한 줄씩 세는 함수의 최대 메모리를 `tracemalloc`으로 비교하세요.

::: details 정답 보기
```python
# big_file.py
import tracemalloc

with open("big_log.txt", "w", encoding="utf-8") as f:
    for i in range(300_000):
        level = "ERROR" if i % 50 == 0 else "INFO"
        f.write(f"2026-11-30 10:00:{i % 60:02d} {level} 주문 처리 {i}\n")

def count_errors_readlines(path):
    with open(path, encoding="utf-8") as f:
        lines = f.readlines()
    return sum(1 for line in lines if " ERROR " in line)

def count_errors_stream(path):
    with open(path, encoding="utf-8") as f:
        return sum(1 for line in f if " ERROR " in line)

for func in (count_errors_readlines, count_errors_stream):
    tracemalloc.start()
    n = func("big_log.txt")
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(f"{func.__name__:24} 오류 {n}건, 최대 메모리 {peak / 1024 / 1024:.2f} MB")
```

```text
count_errors_readlines   오류 6000건, 최대 메모리 40.64 MB
count_errors_stream      오류 6000건, 최대 메모리 0.05 MB
```

결과(6000건)는 같고 메모리는 약 800배 차이 납니다. 파일이 10GB라면 `readlines()` 방식은 PC 메모리를 넘어 멈추지만, 한 줄씩 읽는 방식은 파일 크기와 관계없이 적은 메모리로 끝납니다. 실습 후 `big_log.txt`(약 12MB)는 지워도 됩니다.
:::

## 확인 퀴즈

1. 성능을 고치는 네 단계를 순서대로 말해 보세요.
2. `timeit` 결과의 `best of 5`는 무슨 뜻이고, 왜 평균이 아니라 가장 빠른 값을 쓰나요?
3. `cProfile` 출력에서 `tottime`과 `cumtime`의 차이는 무엇인가요?
4. 반복문 안에서 리스트에 `in`을 쓰면 왜 위험한가요? 빅오 표기로 설명해 보세요.
5. `lru_cache`를 쓰면 안 되는 함수의 예를 두 가지 드세요.

::: details 정답 보기
1. 측정 → 프로파일링(어디가 느린지) → 한 곳 고치기 → 다시 측정(빨라졌는지, 결과가 같은지).
2. 5번 재서 가장 빠른 값을 골랐다는 뜻입니다. 느려지는 이유는 대부분 다른 프로그램의 방해이므로, 가장 빠른 값이 코드 자체의 속도에 가장 가깝습니다.
3. `tottime`은 그 함수 자체에서 쓴 시간, `cumtime`은 그 함수가 부른 다른 함수의 시간까지 합친 누적 시간입니다.
4. 리스트 `in`은 O(n)이고 반복문이 n번 돌면 전체가 O(n²)가 됩니다. 데이터가 10배 늘면 시간이 100배 늡니다. `set`으로 바꾸면 검사가 O(1)이 됩니다.
5. 현재 시각·난수·파일 내용처럼 결과가 바뀌는 함수, 이메일 발송·파일 쓰기처럼 부작용이 있는 함수, 리스트처럼 해시할 수 없는 인수를 받는 함수.
:::

## 정리

- 성능 작업은 **측정 → 프로파일링 → 한 곳 고치기 → 다시 측정** 순서입니다. 감으로 고치지 않습니다.
- 짧은 코드 비교는 `timeit`, 구간 시간은 `time.perf_counter`, 느린 곳 찾기는 `cProfile` + `pstats`.
- 가장 큰 효과는 **자료구조·알고리즘**에서 나옵니다. 반복문 안의 리스트 `in`을 `set`으로 바꾸면 수십 배 빨라집니다.
- 내장 함수와 `join`은 직접 쓴 반복문보다 빠르고, `lru_cache`는 같은 계산을 다시 하지 않게 합니다.
- 제너레이터와 한 줄씩 읽기로 메모리를 아끼고, `tracemalloc`으로 확인합니다.
- CPython JIT는 3.13~3.15에서 아직 실험 단계입니다. 수치는 PC마다 다르다는 것을 잊지 마세요.

## 다음 단계

[오류 메시지 사전](./03-error-dictionary)에서 지금까지 만난 오류와 앞으로 만날 오류를 이름별로 찾아보는 법을 익힙니다.
