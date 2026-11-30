---
title: 'Part 7. 중급 문법'
---

# Part 7. 중급 문법

Python을 "쓸 줄 아는" 단계에서 "Python답게 쓰는" 단계로 넘어가는 파트입니다. `for` 문 뒤에서 일하는 **이터레이터**와 직접 만드는 **제너레이터**, 함수를 고치지 않고 기능을 덧입히는 **데코레이터**, 준비와 정리를 짝지어 주는 **컨텍스트 매니저**(`with`), 실행 전에 실수를 잡아 주는 **타입 힌트와 mypy**, 정해진 값을 묶는 **enum**, 그리고 반복과 데이터 가공을 짧게 해 주는 **함수형 도구**(`map` · `filter` · `functools` · `itertools`)를 다룹니다.

이 파트의 문법은 표준 라이브러리와 유명 라이브러리 곳곳에 쓰입니다. FastAPI의 `@app.get(...)`은 데코레이터, `with open(...)`과 `with lock:`은 컨텍스트 매니저, pandas·FastAPI 문서의 `def f(x: int) -> str`은 타입 힌트입니다. 이 파트를 마치면 그런 코드를 "외워서 따라 쓰는" 대신 "원리를 알고 직접 만드는" 수준이 됩니다.

## 이 파트가 왜 필요한가요?

- **큰 데이터를 다룰 수 있게 됩니다.** 제너레이터와 지연 평가를 알면 수 GB짜리 로그 파일도 메모리에 다 올리지 않고 한 줄씩 처리합니다.
- **같은 코드를 반복하지 않게 됩니다.** 실행 시간 측정, 재시도, 캐시, 권한 확인처럼 여러 함수에 공통으로 붙는 기능을 데코레이터 하나로 해결합니다.
- **자원을 새지 않게 관리합니다.** 파일·잠금·임시 설정을 `with`로 감싸면 예외가 나도 정리가 보장됩니다.
- **버그를 실행 전에 잡습니다.** 타입 힌트와 mypy는 `None` 처리 누락, 잘못된 인수 타입, 딕셔너리 키 오타를 손님 앞이 아니라 코드를 쓰는 순간 알려 줍니다.
- **코드가 짧고 정확해집니다.** enum은 오타를, `itertools`는 손으로 쓴 복잡한 반복문을 줄여 줍니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 이터레이터와 제너레이터<br/>iter · next · yield · 지연 평가"] --> l2["02 데코레이터<br/>일급 함수 · 클로저 · wraps"]
  l1 --> l3["03 컨텍스트 매니저<br/>__enter__ · __exit__ · contextmanager"]
  l2 --> l3
  l3 --> l4["04 타입 힌트와 mypy<br/>Optional · TypedDict · 제네릭"]
  l4 --> l5["05 enum<br/>Enum · IntEnum · StrEnum"]
  l5 --> l6["06 함수형 도구<br/>map · filter · functools · itertools"]
```

01의 제너레이터(`yield`)와 02의 데코레이터(`@`)가 03에서 만납니다. `@contextmanager`는 "제너레이터 함수에 데코레이터를 붙여 컨텍스트 매니저를 만드는" 도구이기 때문입니다. 그래서 01 · 02를 먼저 봅니다. 04의 타입 힌트는 05 · 06의 예제에도 쓰이고, 06은 01의 이터레이터 지식과 02의 캐시 데코레이터를 다시 사용합니다.

세 문법(제너레이터 · 데코레이터 · 컨텍스트 매니저)이 공통으로 기대는 생각은 "함수와 객체가 정해진 약속(프로토콜)을 지키면 Python 문법이 그것을 알아서 부른다"입니다.

```mermaid
flowchart LR
  f1["for x in obj"] -->|"__iter__ / __next__"| it["이터레이터 프로토콜"]
  a1["@deco"] -->|"f = deco(f)"| dc["함수를 받아 함수를 돌려줌"]
  w1["with obj"] -->|"__enter__ / __exit__"| cm["컨텍스트 매니저 프로토콜"]
  y1["yield"] --> it
  y1 -->|"@contextmanager"| cm
```

`for`는 이터레이터 프로토콜을, `@`는 "함수를 받아 함수를 돌려주는 함수"를, `with`는 컨텍스트 매니저 프로토콜을 씁니다. `yield`는 이터레이터를 짧게 만드는 데도, `@contextmanager`와 함께 컨텍스트 매니저를 만드는 데도 쓰입니다.

## 레슨 목록

<PartLessons dir="part7-intermediate" />

## 이 파트를 마치면 할 수 있는 것

- 이터러블과 이터레이터를 구별하고, `iter` · `next` · `StopIteration`으로 `for`의 동작을 설명할 수 있습니다.
- `yield`와 `yield from`으로 제너레이터를 만들고, 제너레이터 파이프라인으로 큰 파일을 한 줄씩 처리할 수 있습니다.
- 클로저를 이해하고, `functools.wraps`를 쓴 데코레이터와 인수를 받는 데코레이터(실행 시간 · 재시도 · 캐시)를 만들 수 있습니다.
- `__enter__`/`__exit__` 클래스와 `@contextmanager`로 컨텍스트 매니저를 만들고, `suppress` · `ExitStack`을 쓸 수 있습니다.
- `list[int]`, `X | None`, `Callable`, `TypedDict`, 제네릭(`def f[T]`), `type` 별칭으로 타입을 적고, mypy 오류를 읽고 고칠 수 있습니다.
- `Enum` · `auto` · `IntEnum` · `StrEnum`으로 정해진 값을 묶고 순회할 수 있습니다.
- `map` · `filter` · `any` · `all` · `reduce` · `partial` · `lru_cache`와 `itertools`의 `chain` · `groupby` · `islice` · `product` · `batched`를 상황에 맞게 고를 수 있습니다.

## 시작하기 전에

- 클래스 · 특수 메서드 · dataclass · Protocol([Part 6](../part6-oop/))을 알고 있어야 합니다. 특히 `__iter__`, `__len__`과 dataclass가 자주 나옵니다.
- 함수 인수 `*args` · `**kwargs`와 `nonlocal`([인수 심화](../part2-flow/06-arguments), [스코프](../part2-flow/07-scope))을 복습해 두면 02 레슨이 훨씬 수월합니다.
- 04 · 05 레슨은 가상 환경에 mypy를 설치해 씁니다([pip와 가상 환경](../part5-modules/06-pip-venv)). 출력은 mypy 2.4.1 기준입니다.
- 모든 예제는 Python 3.13에서 실행해 확인했습니다. 버전에 따라 다른 기능에는 지원 버전을 적었습니다(`X | None` 3.10+, `StrEnum` · `contextlib.chdir` 3.11+, `def f[T]` · `type` 별칭 · `itertools.batched` 3.12+, 주석 지연 평가 3.14+). 3.14 전용 동작은 이 위키에서 직접 실행해 확인하지 못했다고 본문에 밝혀 두었습니다.
- 실습 폴더는 `C:\py-practice`(macOS/Linux는 `~/py-practice`)입니다.

## 막힐 때 팁

- **두 번째 `sum`이나 `list`가 비어 있어요.** `map` · `filter` · `zip` · 파일 · 제너레이터는 한 번만 쓸 수 있는 이터레이터입니다. 여러 번 쓸 값은 `list(...)`로 바꿔 둡니다.
- **제너레이터 함수를 불렀는데 아무 일도 안 일어나요.** `yield`가 있는 함수는 부르기만 하면 실행되지 않습니다. `for`나 `list()`로 꺼내야 실행됩니다.
- **데코레이터를 붙였더니 함수가 `None`을 돌려줘요.** wrapper 안에서 `return func(*args, **kwargs)`의 `return`을 빠뜨렸는지 확인합니다.
- **`@retry`에서 `missing 1 required positional argument: 'func'`가 나요.** 인수를 받는 데코레이터는 `@retry()`처럼 괄호를 붙입니다.
- **`@contextmanager`의 정리 코드가 예외 때 실행되지 않아요.** `yield`를 `try:` / `finally:`로 감쌉니다.
- **mypy가 `Item "None" of "X | None" has no attribute`라고 해요.** `None`일 수 있는 값을 쓰기 전에 `if 값 is None:`으로 먼저 처리합니다.
- **`groupby` 결과에 같은 키가 여러 번 나와요.** 같은 키로 먼저 `sorted`합니다.

## 다음 단계

[이터레이터와 제너레이터](./01-iterator-generator)부터 시작합니다.
