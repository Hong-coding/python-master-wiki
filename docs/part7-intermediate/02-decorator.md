---
title: 데코레이터
---

# 데코레이터

<LessonMeta level="중급" :minutes="55" prev="이터레이터 프로토콜, 제너레이터 함수와 yield, 지연 평가 파이프라인을 배웠습니다." />

## 이번에 배울 것

- 함수는 **일급 객체**: 변수에 담고, 인수로 넘기고, 반환값으로 돌려줄 수 있다는 뜻
- 함수 안에서 함수를 만들어 돌려주는 **클로저(closure)** 와, 클로저가 바깥 변수를 기억하는 원리
- **데코레이터(decorator)** 의 정체: "함수를 받아 새 함수를 돌려주는 함수"와 `@` 문법
- `functools.wraps`로 원래 함수의 이름·설명 지키기
- **인수를 받는 데코레이터**(`@retry(times=3)`) 만들기
- 실전 데코레이터 세 가지: **실행 시간 재기 · 재시도 · 캐시**
- 데코레이터 여러 개를 겹쳐 쓸 때의 순서, 메서드에 쓰기

## 먼저 알아 둘 것

- 함수 · 매개변수 · `return`([함수 만들기](../part2-flow/05-functions))
- `*args`, `**kwargs`로 아무 인수나 받기([인수 심화](../part2-flow/06-arguments)) — 이번 레슨의 핵심 도구입니다.
- 지역 · 바깥 함수 스코프와 `nonlocal`([스코프](../part2-flow/07-scope))
- `@classmethod`, `@property`처럼 이미 데코레이터를 **써 본** 경험([메서드](../part6-oop/02-methods), [property](../part6-oop/05-property))

## 비유로 이해하기

데코레이터는 **선물 포장**입니다.

- 선물(원래 함수)은 그대로 둡니다. 상자를 열면 같은 선물이 들어 있습니다.
- 포장지(데코레이터)는 선물을 감싸서, 건네기 전후에 무언가를 더합니다. "받는 사람 이름표 붙이기", "배달 시각 기록하기", "포장 상태 확인하기" 같은 일입니다.
- 같은 포장 방식을 어떤 선물에든 쓸 수 있고, 포장을 여러 겹 할 수도 있습니다.

한빛 카페의 함수 `make_latte()`, `make_tea()`, `make_cake()`에 모두 "만드는 데 걸린 시간 기록"을 붙이고 싶다면, 세 함수를 하나하나 고치는 대신 `@timer` 포장지 하나를 만들어 씌우면 됩니다.

## 개념 설명

### 함수는 일급 객체

Python에서 함수는 숫자나 문자열처럼 **값**입니다. 이것을 "함수는 일급 객체(first-class object)"라고 합니다. 그래서 다음이 모두 됩니다.

```python
# first_class.py
def greet(name):
    return f"{name}님, 어서 오세요"


# 1. 변수에 담기 (괄호 없이 = 부르지 않고 함수 자체를)
say = greet
print(say("김하나"))
print(say is greet, greet.__name__)


# 2. 인수로 넘기기
def apply_all(func, names):
    return [func(n) for n in names]


print(apply_all(greet, ["이두리", "박세나"]))
print(apply_all(str.upper, ["latte", "tea"]))


# 3. 자료구조에 담기
actions = {"인사": greet, "길이": len}
print(actions["인사"]("최한결"), actions["길이"]("아메리카노"))


# 4. 함수 안에서 만들어 돌려주기
def make_greeter(shop):
    def greeter(name):
        return f"{shop}입니다. {name}님, 어서 오세요"
    return greeter


hanbit = make_greeter("한빛 카페")
bada = make_greeter("바다 서점")
print(hanbit("김하나"))
print(bada("이두리"))
```

```text
김하나님, 어서 오세요
True greet
['이두리님, 어서 오세요', '박세나님, 어서 오세요']
['LATTE', 'TEA']
최한결님, 어서 오세요 5
한빛 카페입니다. 김하나님, 어서 오세요
바다 서점입니다. 이두리님, 어서 오세요
```

`greet`(괄호 없음)는 함수 객체 자체이고, `greet("김하나")`(괄호 있음)는 함수를 불러 얻은 결과입니다. 데코레이터를 이해하려면 이 차이를 분명히 해야 합니다. [정렬의 `key=`](../part3-collections/06-sorting)에 함수를 넘겼던 것도 2번의 예입니다.

### 클로저: 바깥 변수를 기억하는 함수

4번 예제를 다시 봅니다. `make_greeter("한빛 카페")`가 끝나면 지역 변수 `shop`은 사라져야 정상인데, 나중에 `hanbit("김하나")`를 부르면 여전히 `"한빛 카페"`를 씁니다. 안쪽 함수 `greeter`가 **자기가 만들어질 때의 바깥 변수를 붙잡아 두기** 때문입니다. 이렇게 바깥 변수를 기억하는 함수를 **클로저(closure)** 라고 합니다.

```python
# closure.py
def make_counter():
    count = 0                     # 바깥 함수의 지역 변수

    def counter():
        nonlocal count            # 바깥 변수를 '바꾸려면' nonlocal
        count += 1
        return count

    return counter


c1 = make_counter()
c2 = make_counter()
print(c1(), c1(), c1())
print(c2())                       # c2는 자기만의 count를 가짐
print(c1.__closure__[0].cell_contents)   # c1이 붙잡은 값 들여다보기
```

```text
1 2 3
1
3
```

- `c1`과 `c2`는 각자 따로 만들어진 `count`를 기억합니다. 클래스 인스턴스가 각자 속성을 갖는 것과 비슷합니다.
- 바깥 변수를 **읽기만** 할 때는 아무 표시가 필요 없지만, **대입**(`count += 1`)하려면 [`nonlocal`](../part2-flow/07-scope)을 선언해야 합니다. 빠뜨리면 `count`가 안쪽 함수의 새 지역 변수로 취급되어 `UnboundLocalError`가 납니다.

데코레이터는 이 클로저 위에 만들어집니다.

### 데코레이터 손으로 만들기

"함수를 받아서, 앞뒤에 일을 더한 **새 함수**를 돌려주는 함수"가 데코레이터입니다.

```python
# deco_by_hand.py
def announce(func):                       # 함수를 받는다
    def wrapper():                        # 감싸는 새 함수
        print(f"→ {func.__name__} 시작")
        result = func()                   # 원래 함수 실행
        print(f"← {func.__name__} 끝")
        return result
    return wrapper                        # 새 함수를 돌려준다


def make_latte():
    print("  라테를 만듭니다")
    return "라테"


make_latte = announce(make_latte)         # 원래 이름에 감싼 함수를 다시 대입
print(make_latte())
```

```text
→ make_latte 시작
  라테를 만듭니다
← make_latte 끝
라테
```

`make_latte = announce(make_latte)` 한 줄이 핵심입니다. 이제 `make_latte`라는 이름은 원래 함수가 아니라 `wrapper`를 가리키고, `wrapper`는 클로저로 원래 함수(`func`)를 기억합니다.

### `@` 문법

`이름 = 데코레이터(이름)`을 매번 쓰는 대신 함수 정의 위에 `@데코레이터`를 붙입니다. 완전히 같은 뜻입니다.

```python
# deco_at.py
def announce(func):
    def wrapper():
        print(f"→ {func.__name__} 시작")
        result = func()
        print(f"← {func.__name__} 끝")
        return result
    return wrapper


@announce                                  # make_tea = announce(make_tea) 와 같음
def make_tea():
    print("  녹차를 우립니다")
    return "녹차"


print(make_tea())
```

```text
→ make_tea 시작
  녹차를 우립니다
← make_tea 끝
녹차
```

```mermaid
flowchart LR
  def1["def make_tea(): ...<br/>원래 함수"] --> deco["announce(make_tea)"]
  deco --> w["wrapper<br/>(func = 원래 함수를 기억)"]
  w --> name["이름 make_tea가<br/>wrapper를 가리킴"]
  call["make_tea() 호출"] --> name
  name -->|"앞뒤 작업 + func()"| orig["원래 함수 실행"]
```

`@announce`는 함수를 정의하는 순간 **딱 한 번** `announce(make_tea)`를 실행하고, 그 결과(`wrapper`)를 `make_tea`라는 이름에 넣습니다. 이후 `make_tea()`를 부를 때마다 실행되는 것은 `wrapper`입니다.

### 아무 인수나 받는 wrapper: `*args`, `**kwargs`

위의 `wrapper()`는 인수를 받지 않아서, 인수가 있는 함수에 씌우면 깨집니다.

```python
# deco_args_bug.py
def announce(func):
    def wrapper():
        print(f"→ {func.__name__} 시작")
        return func()
    return wrapper


@announce
def make_coffee(menu, shots=1):
    return f"{menu} (샷 {shots})"


make_coffee("아메리카노", shots=2)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\deco_args_bug.py", line 14, in <module>
    make_coffee("아메리카노", shots=2)
    ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
TypeError: announce.<locals>.wrapper() got an unexpected keyword argument 'shots'
```

어떤 함수에든 씌울 수 있게 하려면 wrapper가 **받은 인수를 그대로 넘기도록** `*args`, `**kwargs`를 씁니다.

```python
# deco_args_ok.py
def announce(func):
    def wrapper(*args, **kwargs):          # 위치 인수는 튜플, 키워드 인수는 딕셔너리로 받아
        print(f"→ {func.__name__} 시작 args={args} kwargs={kwargs}")
        result = func(*args, **kwargs)     # 그대로 풀어서 넘김
        print(f"← {func.__name__} 결과={result!r}")
        return result                      # 결과도 그대로 돌려줌
    return wrapper


@announce
def make_coffee(menu, shots=1):
    return f"{menu} (샷 {shots})"


@announce
def ping():
    return "pong"


make_coffee("아메리카노", shots=2)
ping()
```

```text
→ make_coffee 시작 args=('아메리카노',) kwargs={'shots': 2}
← make_coffee 결과='아메리카노 (샷 2)'
→ ping 시작 args=() kwargs={}
← ping 결과='pong'
```

이 모양이 **데코레이터의 기본 틀**입니다. `return result`를 빠뜨리면 감싼 함수가 항상 `None`을 돌려주게 되니 주의합니다(아래 "자주 하는 실수 1").

### `functools.wraps`: 원래 함수의 정체 지키기

감싼 뒤의 함수 이름을 확인해 봅니다.

```python
# wraps_problem.py
def announce(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper


@announce
def make_coffee(menu):
    """메뉴 이름을 받아 커피를 만든다"""
    return menu


print(make_coffee.__name__)
print(make_coffee.__doc__)
```

```text
wrapper
None
```

이름이 `wrapper`가 되고 설명(docstring)이 사라졌습니다. 로그·오류 메시지·`help()`·테스트 도구·디버거가 모두 엉뚱한 이름을 보여 주게 됩니다. 표준 라이브러리 `functools.wraps`를 wrapper 위에 붙이면 원래 함수의 이름·설명·모듈 정보를 복사해 줍니다.

```python
# wraps_ok.py
from functools import wraps


def announce(func):
    @wraps(func)                          # 원래 함수의 정보를 wrapper에 복사
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper


@announce
def make_coffee(menu):
    """메뉴 이름을 받아 커피를 만든다"""
    return menu


print(make_coffee.__name__)
print(make_coffee.__doc__)
print(make_coffee.__wrapped__)            # 감싸기 전 원래 함수에도 접근 가능
```

```text
make_coffee
메뉴 이름을 받아 커피를 만든다
<function make_coffee at 0x00000148AB473C40>
```

이름과 설명이 원래대로 돌아왔고, `__wrapped__`로 감싸기 전 함수도 꺼낼 수 있습니다(출력의 `0x...` 주소는 실행할 때마다 달라집니다).

::: tip 데코레이터 기본 틀 (외워 둘 것)
```python
from functools import wraps

def my_decorator(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        # 함수 실행 전에 할 일
        result = func(*args, **kwargs)
        # 함수 실행 후에 할 일
        return result
    return wrapper
```
:::

### 실전 1: 실행 시간 재기

```python
# timer.py
import time
from functools import wraps


def timer(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()               # 고정밀 시계
        try:
            return func(*args, **kwargs)
        finally:                                  # 예외가 나도 시간은 찍음
            elapsed = time.perf_counter() - start
            print(f"[timer] {func.__name__}: {elapsed:.3f}초")
    return wrapper


@timer
def brew(seconds):
    time.sleep(seconds)                           # 추출하는 척
    return "추출 완료"


@timer
def total_sales(n):
    return sum(range(n))


print(brew(0.2))
print(total_sales(5_000_000))
```

```text
[timer] brew: 0.200초
추출 완료
[timer] total_sales: 0.050초
12499997500000
```

`time.perf_counter()`는 시간 측정용 고정밀 시계입니다. 걸린 시간은 **컴퓨터와 실행할 때마다 달라집니다.** `finally`를 써서 함수가 예외로 끝나도 시간이 기록되게 했습니다([try · finally](../part4-files-errors/01-exceptions)). 실무에서는 `print` 대신 [logging](../part5-modules/05-logging)으로 남깁니다.

### 인수를 받는 데코레이터

`@timer`는 설정할 것이 없었지만, 재시도 데코레이터라면 "몇 번까지 재시도할지"를 정하고 싶습니다. `@retry(times=3)`처럼 쓰려면 **한 겹을 더** 감쌉니다.

```python
# deco_factory.py
from functools import wraps


def tag(label):                                   # 1층: 설정 값을 받는다
    def decorator(func):                          # 2층: 함수를 받는다 (보통 데코레이터)
        @wraps(func)
        def wrapper(*args, **kwargs):             # 3층: 실제로 실행될 함수
            return f"[{label}] {func(*args, **kwargs)}"
        return wrapper
    return decorator


@tag("추천")                                      # make_menu = tag("추천")(make_menu)
def make_menu(name):
    return name


@tag("신메뉴")
def make_new(name):
    return name


print(make_menu("아메리카노"))
print(make_new("흑임자 라테"))
```

```text
[추천] 아메리카노
[신메뉴] 흑임자 라테
```

`@tag("추천")`은 두 단계로 실행됩니다. 먼저 `tag("추천")`이 불려 **데코레이터**(`decorator`)를 돌려주고, 그 데코레이터가 `make_menu`를 감쌉니다. 그래서 함수가 세 겹입니다.

```mermaid
flowchart LR
  a["tag(#quot;추천#quot;)"] -->|"label 기억"| b["decorator"]
  b -->|"decorator(make_menu)"| c["wrapper<br/>(label, func 기억)"]
  c --> d["make_menu 이름에 대입"]
```

| 쓰는 모양 | 실제 동작 | 겹 수 |
|---|---|---|
| `@timer` | `f = timer(f)` | 2겹 (decorator → wrapper) |
| `@retry(times=3)` | `f = retry(times=3)(f)` | 3겹 (factory → decorator → wrapper) |

### 실전 2: 재시도

네트워크 요청처럼 가끔 실패하는 작업은 몇 번 다시 시도하면 성공하기도 합니다. 실패를 흉내 내는 함수로 재시도 데코레이터를 만들어 봅니다.

```python
# retry.py
import time
from functools import wraps


def retry(times=3, delay=0.1, exceptions=(Exception,)):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    print(f"[retry] {func.__name__} {attempt}/{times}회 실패: {e}")
                    if attempt == times:
                        raise                     # 마지막 실패는 그대로 올려 보냄
                    time.sleep(delay)
        return wrapper
    return decorator


calls = {"n": 0}


@retry(times=3, exceptions=(ConnectionError,))
def fetch_menu():
    calls["n"] += 1
    if calls["n"] < 3:                            # 처음 두 번은 실패하는 척
        raise ConnectionError("서버 응답 없음")
    return ["아메리카노", "라테"]


print(fetch_menu())


@retry(times=2, exceptions=(ConnectionError,))
def always_fail():
    raise ConnectionError("점검 중")


always_fail()
```

```text
[retry] fetch_menu 1/3회 실패: 서버 응답 없음
[retry] fetch_menu 2/3회 실패: 서버 응답 없음
['아메리카노', '라테']
[retry] always_fail 1/2회 실패: 점검 중
[retry] always_fail 2/2회 실패: 점검 중
Traceback (most recent call last):
  File "C:\py-practice\retry.py", line 41, in <module>
    always_fail()
    ~~~~~~~~~~~^^
  File "C:\py-practice\retry.py", line 12, in wrapper
    return func(*args, **kwargs)
  File "C:\py-practice\retry.py", line 38, in always_fail
    raise ConnectionError("점검 중")
ConnectionError: 점검 중
```

- `exceptions`로 **재시도할 예외만** 고릅니다. `ValueError`처럼 다시 해도 똑같이 실패할 오류(코드 버그, 잘못된 입력)까지 재시도하면 시간만 낭비합니다.
- 마지막 시도까지 실패하면 `raise`로 원래 예외를 그대로 올려 보내, 호출한 쪽이 실패를 알 수 있게 합니다. 예외를 삼키고 `None`을 돌려주면 안 됩니다.
- 실무에서는 재시도 사이 대기 시간을 점점 늘리는 방식(지수 백오프)을 많이 씁니다. 외부 라이브러리(tenacity 등)도 있지만 도입 전에 신뢰성과 라이선스를 확인합니다.

### 실전 3: 캐시(메모이제이션)

같은 인수로 여러 번 불리는 무거운 함수는 **결과를 기억해 두면** 두 번째부터 계산을 건너뛸 수 있습니다. 이것을 메모이제이션(memoization)이라고 합니다. 직접 만들어 보고, 표준 라이브러리 버전과 비교합니다.

```python
# memo.py
from functools import wraps


def memoize(func):
    cache = {}                                    # 클로저가 기억하는 저장소

    @wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]

    wrapper.cache = cache                         # 밖에서 들여다볼 수 있게
    return wrapper


call_count = 0


@memoize
def fib(n):
    global call_count
    call_count += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)


print(fib(80))
print("실제 계산 횟수:", call_count)
print("저장된 결과 수:", len(fib.cache))
```

```text
23416728348467685
실제 계산 횟수: 81
저장된 결과 수: 81
```

캐시가 없다면 `fib(80)`은 같은 계산을 수없이 반복해 사실상 끝나지 않지만, 캐시 덕분에 81번만 계산했습니다. 이런 데코레이터는 표준 라이브러리에 이미 있습니다.

```python
# lru_cache_demo.py
from functools import lru_cache, cache


@lru_cache(maxsize=128)                 # 최근 128개 결과만 기억
def shipping_fee(region, weight_kg):
    print(f"  (요금표 계산: {region}, {weight_kg}kg)")
    return 3000 + (2000 if region == "제주" else 0) + 500 * max(weight_kg - 2, 0)


print(shipping_fee("서울", 3))
print(shipping_fee("서울", 3))          # 계산 없이 바로
print(shipping_fee("제주", 1))
print(shipping_fee.cache_info())


@cache                                  # 3.9+: 크기 제한 없는 캐시
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)


print(fib(200))
```

```text
  (요금표 계산: 서울, 3kg)
3500
3500
  (요금표 계산: 제주, 1kg)
5000
CacheInfo(hits=1, misses=2, maxsize=128, currsize=2)
280571172992510140037611932413038677189525
```

`lru_cache`, `cache`는 [함수형 도구](./06-functional)에서 조금 더 다룹니다. 직접 만든 `memoize`와 마찬가지로 **인수가 해시 가능해야** 하고(리스트를 넘기면 `TypeError`), **같은 인수면 항상 같은 결과**인 함수(현재 시각·파일 내용·DB 상태에 따라 결과가 바뀌지 않는 함수)에만 써야 합니다.

### 데코레이터 겹쳐 쓰기

데코레이터는 여러 개를 쌓을 수 있습니다. **아래(함수에 가까운 것)부터** 감쌉니다.

```python
# stacking.py
from functools import wraps


def bold(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return f"**{func(*args, **kwargs)}**"
    return wrapper


def bracket(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return f"[{func(*args, **kwargs)}]"
    return wrapper


@bracket          # 2. 그 결과를 bracket이 감쌈 (바깥)
@bold             # 1. 먼저 bold가 감쌈 (안쪽)
def menu_name():
    return "라테"


@bold
@bracket
def menu_name2():
    return "라테"


print(menu_name())     # bracket(bold(menu_name))
print(menu_name2())    # bold(bracket(menu_name2))
```

```text
[**라테**]
**[라테]**
```

`@bracket @bold def f`는 `f = bracket(bold(f))`입니다. 실행할 때는 바깥 포장(`bracket`)부터 들어가 안쪽(`bold`)을 거쳐 원래 함수에 닿고, 결과는 안쪽부터 포장되어 나옵니다. 그래서 순서를 바꾸면 결과가 달라집니다. `@timer`와 `@retry`를 함께 쓸 때도 "재시도 전체 시간"을 잴지 "한 번 시도 시간"을 잴지에 따라 순서를 정합니다.

### 메서드에 데코레이터 쓰기

`*args`로 받는 wrapper는 메서드에도 그대로 씁니다. 메서드의 첫 인수 `self`가 `args[0]`으로 함께 넘어가기 때문입니다.

```python
# method_deco.py
from functools import wraps


def require_open(func):
    """매장이 열려 있을 때만 메서드를 실행"""
    @wraps(func)
    def wrapper(self, *args, **kwargs):
        if not self.is_open:
            raise RuntimeError(f"{self.name}은(는) 영업 전입니다: {func.__name__} 불가")
        return func(self, *args, **kwargs)
    return wrapper


class Cafe:
    def __init__(self, name):
        self.name = name
        self.is_open = False

    def open(self):
        self.is_open = True

    @require_open
    def sell(self, menu):
        return f"{menu} 판매"


cafe = Cafe("한빛 카페")
try:
    cafe.sell("라테")
except RuntimeError as e:
    print(e)
cafe.open()
print(cafe.sell("라테"))
```

```text
한빛 카페은(는) 영업 전입니다: sell 불가
라테 판매
```

웹 프레임워크에서 보는 `@login_required`(로그인한 사용자만 허용) 같은 데코레이터가 바로 이 모양입니다. [FastAPI](../part10-practice/05-fastapi)의 `@app.get("/menu")`도 인수를 받는 데코레이터입니다.

### 데코레이터를 쓰기 좋은 곳과 아닌 곳

| 잘 맞음 | 맞지 않음 |
|---|---|
| 여러 함수에 똑같이 붙는 부가 기능(로그, 시간 측정, 권한 확인, 재시도, 캐시) | 함수 하나에만 필요한 처리 |
| 함수 본문과 관계없는 "앞뒤" 작업 | 함수 내부 로직을 바꿔야 하는 일 |
| 등록(라우팅, 플러그인 목록에 추가) | 디버깅이 어려워질 만큼 겹겹이 쌓기 |

## 자주 하는 실수

### 1. wrapper에서 `return`을 빠뜨렸다

```python
# mistake_no_return.py
def log(func):
    def wrapper(*args, **kwargs):
        print("호출:", func.__name__)
        func(*args, **kwargs)              # 결과를 돌려주지 않음
    return wrapper


@log
def price_of(menu):
    return {"라테": 5000}.get(menu, 0)


total = price_of("라테") * 2
```

```text
호출: price_of
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_return.py", line 14, in <module>
    total = price_of("라테") * 2
            ~~~~~~~~~~~~~~~~~^~~
TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'
```

**원인**: wrapper가 원래 함수의 결과를 돌려주지 않아 항상 `None`이 나옵니다. 감싸기 전에는 잘 되던 함수가 데코레이터를 붙인 뒤 갑자기 `None`을 돌려주면 이것부터 의심합니다.

**해결**: `return func(*args, **kwargs)`.

### 2. `@decorator()`와 `@decorator`를 헷갈렸다

```python
# mistake_paren.py
from functools import wraps


def retry(times=3):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            return func(*args, **kwargs)
        return wrapper
    return decorator


@retry                       # 괄호를 빠뜨림
def fetch():
    return "ok"


print(fetch())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_paren.py", line 19, in <module>
    print(fetch())
          ~~~~~^^
TypeError: retry.<locals>.decorator() missing 1 required positional argument: 'func'
```

**원인**: `@retry`는 `fetch = retry(fetch)`가 되어 `times`에 함수가 들어가고, `fetch`에는 함수 대신 `decorator`가 담깁니다. `fetch()`를 부르면 `decorator()`가 불려 `func` 인수가 없다는 오류가 납니다.

**해결**: 인수를 받는 데코레이터는 기본값만 쓸 때도 `@retry()`처럼 괄호를 붙입니다. 반대로 보통 데코레이터에 `@timer()`처럼 괄호를 붙이면 `timer()`가 `func` 없이 불려 `TypeError`가 납니다.

### 3. `nonlocal` 없이 클로저 변수를 바꿨다

```python
# mistake_nonlocal.py
def count_calls(func):
    count = 0

    def wrapper(*args, **kwargs):
        count += 1                         # 바깥 변수에 대입
        print(f"{func.__name__} {count}번째 호출")
        return func(*args, **kwargs)
    return wrapper


@count_calls
def order():
    return "주문 완료"


order()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_nonlocal.py", line 17, in <module>
    order()
    ~~~~~^^
  File "C:\py-practice\mistake_nonlocal.py", line 6, in wrapper
    count += 1                         # 바깥 변수에 대입
    ^^^^^
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

**원인**: 함수 안에서 이름에 대입하면 Python은 그 이름을 지역 변수로 봅니다. 그런데 `count += 1`은 대입 전에 값을 읽어야 하므로 "지역 변수 `count`를 값이 정해지기 전에 읽었다"는 오류가 납니다.

**해결**: wrapper 첫 줄에 `nonlocal count`. 또는 `wrapper.count = 0`처럼 함수 객체의 속성에 저장합니다.

### 4. 해시할 수 없는 인수에 캐시를 썼다

```python
# mistake_cache_list.py
from functools import lru_cache


@lru_cache
def total(prices):
    return sum(prices)


print(total((4500, 5000)))
print(total([4500, 5000]))
```

```text
9500
Traceback (most recent call last):
  File "C:\py-practice\mistake_cache_list.py", line 11, in <module>
    print(total([4500, 5000]))
          ~~~~~^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

**원인**: 캐시는 인수를 딕셔너리 키로 쓰기 때문에 리스트·딕셔너리처럼 해시할 수 없는 인수는 받을 수 없습니다.

**해결**: 튜플·`frozenset`으로 바꿔 넘기거나, 그런 인수를 받는 함수에는 캐시를 쓰지 않습니다.

## 직접 해 보기

### 문제 1 ⭐ 함수 넘기기

`apply_discount(prices, rule)` 함수를 만드세요. `rule`은 가격 하나를 받아 할인된 가격을 돌려주는 함수입니다. 10% 할인 함수와 1000원 할인 함수를 각각 만들어 넘겨 보세요.

::: details 정답 보기
```python
# ex1_rule.py
def apply_discount(prices, rule):
    return [rule(p) for p in prices]


def ten_percent(p):
    return round(p * 0.9)


def minus_1000(p):
    return max(p - 1000, 0)


prices = [4500, 5000, 800]
print(apply_discount(prices, ten_percent))
print(apply_discount(prices, minus_1000))
```

```text
[4050, 4500, 720]
[3500, 4000, 0]
```
:::

### 문제 2 ⭐ 배수 만들기 클로저

`make_multiplier(n)`이 "받은 수에 n을 곱하는 함수"를 돌려주게 하세요. `double = make_multiplier(2)`, `triple = make_multiplier(3)`.

::: details 정답 보기
```python
# ex2_multiplier.py
def make_multiplier(n):
    def multiply(x):
        return x * n
    return multiply


double = make_multiplier(2)
triple = make_multiplier(3)
print(double(4500), triple(4500))
```

```text
9000 13500
```
:::

### 문제 3 ⭐⭐ 호출 기록 데코레이터

`@log_call` 데코레이터를 만드세요. 함수를 부를 때 `"호출: 함수이름(인수들)"`을, 끝나면 `"반환: 결과"`를 출력합니다. 인수는 `repr`로 쉼표 구분해 보여 주고, `functools.wraps`를 쓰세요.

::: details 정답 보기
```python
# ex3_log_call.py
from functools import wraps


def log_call(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        parts = [repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()]
        print(f"호출: {func.__name__}({', '.join(parts)})")
        result = func(*args, **kwargs)
        print(f"반환: {result!r}")
        return result
    return wrapper


@log_call
def order(menu, qty=1, takeout=False):
    return f"{menu} x{qty}" + (" (포장)" if takeout else "")


order("라테", 2, takeout=True)
print(order.__name__)
```

```text
호출: order('라테', 2, takeout=True)
반환: '라테 x2 (포장)'
order
```
:::

### 문제 4 ⭐⭐ 인수 검증 데코레이터

`@positive_args`를 만드세요. 위치 인수 중 숫자(int, float)가 0 이하이면 `ValueError`를 일으키고, 아니면 원래 함수를 실행합니다.

::: details 정답 보기
```python
# ex4_positive.py
from functools import wraps


def positive_args(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        for a in args:
            if isinstance(a, (int, float)) and a <= 0:
                raise ValueError(f"{func.__name__}: 양수가 아닌 인수 {a!r}")
        return func(*args, **kwargs)
    return wrapper


@positive_args
def line_total(menu, price, qty):
    return price * qty


print(line_total("라테", 5000, 2))
try:
    line_total("라테", 5000, 0)
except ValueError as e:
    print(e)
```

```text
10000
line_total: 양수가 아닌 인수 0
```

`isinstance(True, int)`가 `True`라는 점(불리언이 정수의 자식 클래스)도 알아 두면 좋습니다. 엄격히 막으려면 `bool`을 따로 제외합니다.
:::

### 문제 5 ⭐⭐⭐ 호출 횟수 제한 데코레이터

인수를 받는 데코레이터 `@limit_calls(max_calls)`를 만드세요. 함수가 `max_calls`번을 넘게 불리면 `RuntimeError`를 일으킵니다. 함수마다 횟수를 따로 세고, `함수.reset()`으로 횟수를 0으로 돌릴 수 있게 하세요.

::: details 정답 보기
```python
# ex5_limit.py
from functools import wraps


def limit_calls(max_calls):
    def decorator(func):
        count = 0

        @wraps(func)
        def wrapper(*args, **kwargs):
            nonlocal count
            if count >= max_calls:
                raise RuntimeError(f"{func.__name__}: 최대 {max_calls}회까지만 호출할 수 있습니다")
            count += 1
            return func(*args, **kwargs)

        def reset():
            nonlocal count
            count = 0

        wrapper.reset = reset
        return wrapper
    return decorator


@limit_calls(2)
def send_coupon(name):
    return f"{name}님께 쿠폰 발송(흉내)"


print(send_coupon("김하나"))
print(send_coupon("이두리"))
try:
    send_coupon("박세나")
except RuntimeError as e:
    print(e)
send_coupon.reset()
print(send_coupon("박세나"))
```

```text
김하나님께 쿠폰 발송(흉내)
이두리님께 쿠폰 발송(흉내)
send_coupon: 최대 2회까지만 호출할 수 있습니다
박세나님께 쿠폰 발송(흉내)
```
:::

## 확인 퀴즈

1. `greet`와 `greet()`의 차이는?
2. `@timer` 아래에 `def f(): ...`를 쓰면 Python은 어떤 대입을 합니까?
3. 데코레이터의 wrapper가 `*args, **kwargs`를 받고 그대로 넘기는 이유는?
4. `functools.wraps`를 쓰지 않으면 어떤 문제가 생깁니까?
5. `@a` 아래 `@b` 아래 `def f`가 있으면, `f`는 무엇과 같습니까?

::: details 정답 보기
1. `greet`는 함수 객체 자체, `greet()`는 함수를 불러 얻은 결과입니다.
2. `f = timer(f)`.
3. 감쌀 함수의 매개변수 모양을 모르더라도 어떤 함수에든 씌울 수 있게 하려고.
4. 감싼 함수의 `__name__`이 `wrapper`가 되고 docstring이 사라져, 로그·도움말·디버깅에서 원래 정체를 알 수 없습니다.
5. `a(b(f))`.
:::

## 정리

- 함수는 일급 객체라 변수에 담고, 넘기고, 돌려줄 수 있습니다.
- 클로저는 만들어질 때의 바깥 변수를 기억하는 안쪽 함수이며, 바깥 변수를 바꾸려면 `nonlocal`이 필요합니다.
- 데코레이터는 함수를 받아 새 함수를 돌려주는 함수이고, `@deco`는 `f = deco(f)`의 줄임입니다.
- 기본 틀은 `@wraps(func)` + `wrapper(*args, **kwargs)` + `return func(*args, **kwargs)`입니다.
- 인수를 받는 데코레이터는 한 겹 더 감싼 3층 구조이며 `@retry()`처럼 괄호를 붙여 씁니다.
- 실행 시간·재시도·캐시처럼 여러 함수에 공통으로 붙는 기능에 데코레이터를 씁니다.

## 다음 단계

파일을 열면 반드시 닫고, 잠금을 걸면 반드시 풀어야 합니다. "준비와 정리"를 짝지어 실수 없이 처리하는 `with` 문의 원리와, 직접 만드는 법을 [컨텍스트 매니저와 with](./03-context-manager)에서 배웁니다.
