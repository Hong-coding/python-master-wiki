---
title: 'asyncio 기초: async와 await'
---

# asyncio 기초: async와 await

<LessonMeta level="고급" :minutes="55" prev="ProcessPoolExecutor로 CPU 작업을 나누고, Windows의 main 검사 이유와 free-threaded 빌드의 현재 상태를 살펴봤습니다." />

## 이번에 배울 것

- **코루틴**(coroutine)이 무엇이고 `async def`로 어떻게 만드는지
- `await`가 하는 일: "여기서 기다리는 동안 다른 일에 차례를 넘긴다"
- `asyncio.run()`으로 **이벤트 루프**를 띄워 코루틴 실행하기
- `asyncio.sleep()`과 `time.sleep()`의 결정적인 차이
- `asyncio.gather()`로 여러 코루틴을 동시에 기다리기
- `asyncio.create_task()`로 코루틴을 **태스크**로 만들어 미리 출발시키기, 태스크 취소 맛보기
- **이벤트 루프 블로킹 함정**: 코루틴 안의 `time.sleep` · `requests.get`이 모든 것을 멈추는 이유
- `asyncio.to_thread()`로 막는(blocking) 함수를 루프 밖에서 실행하기
- 스레드와 asyncio를 고르는 기준

## 먼저 알아 둘 것

- I/O 바운드와 CPU 바운드의 차이, 스레드가 I/O에서 빨라지는 이유([동시성 개념](./01-concurrency-intro))
- `ThreadPoolExecutor`와 `Future`([threading과 concurrent.futures](./02-threading))
- 제너레이터의 "멈췄다가 이어서 실행" 개념을 알면 코루틴이 훨씬 쉽게 이해됩니다([이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)).

asyncio는 표준 라이브러리라 설치할 것이 없습니다. 이 레슨의 예제는 실제 네트워크 대신 `asyncio.sleep()`으로 "응답 기다리기"를 흉내 냅니다. 실제 HTTP 요청은 다음 레슨에서 다룹니다.

## 비유로 이해하기

스레드 방식이 "바리스타를 여러 명 두는 것"이었다면, asyncio는 **바리스타 한 명이 아주 영리하게 일하는 것**입니다.

바리스타 한 명이 주문 세 개를 받았습니다.

1. 아메리카노: 에스프레소 머신에 원두를 넣고 **추출 버튼을 누릅니다**(2초 걸림). 기다리지 않고 바로 다음 일로 갑니다.
2. 카페라테: 우유 스팀기를 **켜 둡니다**(1초 걸림). 역시 바로 다음 일로.
3. 녹차: 포트에 물을 **올려 둡니다**(1.5초 걸림).
4. 이제 할 일이 없으니 "먼저 끝나는 기계"를 지켜봅니다. 스팀기가 먼저 "띵!" 하면 라테를 마무리하고, 다음에 포트, 마지막에 에스프레소를 마무리합니다.

세 음료가 4.5초가 아니라 2초 만에 나왔습니다. 바리스타는 **한 명**이고 한순간에 한 가지 일만 했지만, 기계를 기다리는 동안 손을 놓지 않았기 때문입니다.

- 바리스타 = **이벤트 루프**(event loop, 할 일 목록을 돌며 준비된 일을 실행하는 관리자)
- 주문 하나를 처리하는 절차 = **코루틴**
- "버튼 누르고 다음 일로 가기" = **`await`**
- 기계 = 네트워크 · 디스크 같은 바깥 I/O

중요한 규칙이 하나 있습니다. 바리스타가 **기계 앞에 서서 멍하니 기다리면**(`time.sleep`) 그동안 다른 주문은 전혀 진행되지 않습니다. 이것이 뒤에서 볼 "이벤트 루프 블로킹 함정"입니다.

## 개념 설명

### 첫 코루틴: async def · await · asyncio.run

```python
# coro_basic.py
import asyncio


async def greet(name):
    print(f"{name}님, 어서 오세요")
    await asyncio.sleep(1)
    print(f"{name}님, 주문하신 음료 나왔습니다")
    return f"{name}의 아메리카노"


result = asyncio.run(greet("김하나"))
print("결과:", result)
```

```text
김하나님, 어서 오세요
김하나님, 주문하신 음료 나왔습니다
결과: 김하나의 아메리카노
```

두 줄 사이에 1초 쉬었습니다. 새로 나온 것은 세 가지입니다.

| 코드 | 뜻 |
|---|---|
| `async def greet(...)` | **코루틴 함수**를 정의합니다. 부르면 바로 실행되지 않고 **코루틴 객체**를 돌려줍니다. |
| `await asyncio.sleep(1)` | 1초 기다립니다. 기다리는 동안 이벤트 루프는 다른 코루틴을 실행할 수 있습니다. `await`는 `async def` 안에서만 쓸 수 있습니다. |
| `asyncio.run(greet("김하나"))` | 이벤트 루프를 새로 만들고, 코루틴을 끝까지 실행하고, 반환값을 돌려준 뒤 루프를 닫습니다. 프로그램의 **입구**에서 한 번만 부릅니다. |

### 코루틴 함수를 부르면 실행되지 않습니다

일반 함수와 코루틴 함수를 나란히 불러 봅니다.

```python
# coro_object.py
import asyncio


async def greet(name):
    return f"{name}님, 어서 오세요"


def normal(name):
    return f"{name}님, 어서 오세요"


print(normal("김하나"))
c = greet("김하나")
print(c)
print(type(c))
print(asyncio.run(c))
```

```text
김하나님, 어서 오세요
<coroutine object greet at 0x000002447458E8C0>
<class 'coroutine'>
김하나님, 어서 오세요
```

(`0x...` 메모리 주소는 실행마다 다릅니다.)

- `normal("김하나")`는 바로 실행되어 문자열을 돌려줍니다.
- `greet("김하나")`는 함수 본문을 **한 줄도 실행하지 않고** `coroutine` 객체만 돌려줍니다. "실행할 준비가 된 작업"이라고 생각하면 됩니다. 제너레이터 함수를 부르면 제너레이터 객체만 생기는 것과 비슷합니다.
- 이 객체를 `asyncio.run()`에 넘기거나, 다른 코루틴 안에서 `await`해야 비로소 실행됩니다.

### 이벤트 루프가 하는 일

```mermaid
flowchart TD
  run["asyncio.run(main())"] --> loop["이벤트 루프 시작"]
  loop --> pick["실행 준비된 태스크 하나 고르기"]
  pick --> exec["다음 await까지 실행"]
  exec --> q{"await에서<br/>기다려야 하나?"}
  q -->|"예: sleep · 네트워크"| park["기다리는 목록에 올려 두고<br/>'끝나면 깨워 줘' 등록"]
  q -->|"아니오: 코루틴 끝"| done["결과 저장"]
  park --> pick
  done --> more{"남은 태스크가 있나?"}
  more -->|"예"| pick
  more -->|"아니오"| close["루프 종료, 결과 반환"]
```

이벤트 루프는 **한 스레드 안에서** 다음을 반복합니다. 준비된 태스크를 하나 골라 다음 `await`까지 실행하고, 기다려야 하면 기다리는 목록에 올려 두고 다른 태스크로 넘어갑니다. 기다리던 일(1초 경과, 응답 도착)이 끝나면 그 태스크를 다시 "준비됨"으로 옮깁니다.

여기서 꼭 기억할 점은 **태스크가 스스로 `await`로 차례를 내놓아야만** 다른 태스크로 넘어간다는 것입니다. 운영체제가 강제로 바꾸는 스레드와 달리, asyncio는 **협력형**(cooperative) 멀티태스킹입니다.

차례가 넘어가는 모습을 직접 봅니다. `await asyncio.sleep(0)`은 "0초 쉬기", 곧 "다른 코루틴에 차례를 한 번 양보하기"입니다.

```python
# loop_order.py
import asyncio


async def worker(name, steps):
    for i in range(1, steps + 1):
        print(f"{name}: {i}단계")
        await asyncio.sleep(0)   # 0초 쉬기 = 차례를 한 번 양보
    return name


async def main():
    await asyncio.gather(worker("A", 3), worker("B", 3))


asyncio.run(main())
```

```text
A: 1단계
B: 1단계
A: 2단계
B: 2단계
A: 3단계
B: 3단계
```

A와 B가 `await`할 때마다 정확히 번갈아 실행되었습니다. 차례가 넘어가는 지점이 `await`뿐이라서 순서가 예측 가능합니다. 그래서 asyncio에서는 스레드처럼 "아무 줄에서나 끼어드는" 경쟁 상태가 훨씬 적습니다(`await`를 사이에 둔 읽기 · 쓰기에서는 여전히 생길 수 있습니다).

### await를 차례로 쓰면 차례로 실행됩니다

`await`를 두 번 쓰면 동시에 실행될 것 같지만 그렇지 않습니다.

```python
# seq_await.py
import asyncio
import time


async def brew(menu, seconds):
    print(f"{menu} 시작")
    await asyncio.sleep(seconds)
    print(f"{menu} 완성")
    return menu


async def main():
    start = time.perf_counter()
    a = await brew("아메리카노", 2)
    b = await brew("카페라테", 1)
    print(a, b, f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
아메리카노 시작
아메리카노 완성
카페라테 시작
카페라테 완성
아메리카노 카페라테 3.0초
```

`await brew("아메리카노", 2)`는 "아메리카노가 **끝날 때까지** main은 여기서 기다린다"는 뜻입니다. 기다리는 동안 루프는 다른 태스크를 돌릴 수 있지만, 지금은 다른 태스크가 없으므로 아무 일도 일어나지 않습니다. 카페라테는 아메리카노가 끝난 뒤에야 **시작**합니다. 그래서 2 + 1 = 3초입니다.

동시에 진행하려면 두 코루틴을 **함께 루프에 올려야** 합니다. 방법이 `gather`와 `create_task`입니다.

### asyncio.gather: 여러 개를 함께 기다리기

```python
# gather_basic.py
import asyncio
import time


async def brew(menu, seconds):
    print(f"{menu} 시작")
    await asyncio.sleep(seconds)
    print(f"{menu} 완성")
    return menu


async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        brew("아메리카노", 2),
        brew("카페라테", 1),
        brew("녹차", 1.5),
    )
    print(results, f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
아메리카노 시작
카페라테 시작
녹차 시작
카페라테 완성
녹차 완성
아메리카노 완성
['아메리카노', '카페라테', '녹차'] 2.0초
```

- 세 코루틴이 모두 **먼저 시작**하고, 짧은 것부터 끝났습니다. 비유의 바리스타가 한 일과 똑같습니다.
- 전체 시간은 가장 긴 2초입니다.
- 결과 리스트는 **넘긴 순서대로**입니다(끝난 순서가 아님). `ThreadPoolExecutor.map`과 같습니다.

코루틴이 리스트에 들어 있으면 별표(`*`)로 풀어서 넘깁니다.

```python
coros = [brew(m, 1) for m in ["아메리카노", "카페라테", "녹차"]]
results = await asyncio.gather(*coros)
```

`gather`에서 하나가 예외를 내면 어떻게 되는지, `return_exceptions=True`는 무엇인지는 다음 레슨에서 다룹니다.

### asyncio.create_task: 미리 출발시키기

`create_task`는 코루틴을 **태스크**(Task, 이벤트 루프가 관리하는 실행 단위)로 감싸 **지금 바로 일정에 올립니다**. 태스크는 `await`하지 않아도 루프가 돌 때마다 진행됩니다.

```python
# task_basic.py
import asyncio
import time


async def brew(menu, seconds):
    await asyncio.sleep(seconds)
    print(f"{menu} 완성")
    return menu


async def main():
    start = time.perf_counter()
    t1 = asyncio.create_task(brew("아메리카노", 2))  # 지금 바로 일정에 올립니다
    t2 = asyncio.create_task(brew("카페라테", 1))
    print("태스크 두 개를 만들었습니다. 그사이 주문을 더 받습니다")
    await asyncio.sleep(0.5)
    print("0.5초 동안 다른 일을 했습니다")
    a = await t1
    b = await t2
    print(a, b, f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
태스크 두 개를 만들었습니다. 그사이 주문을 더 받습니다
0.5초 동안 다른 일을 했습니다
카페라테 완성
아메리카노 완성
아메리카노 카페라테 2.0초
```

- `create_task`를 부른 순간 두 음료가 "출발"했고, main은 그사이 다른 일(0.5초 sleep)을 했습니다.
- `await t1`은 "t1이 끝날 때까지 기다리고 결과를 받는다"입니다. 이미 진행 중이었으므로 전체 2초에 끝났습니다.
- `seq_await.py`와 비교하면 차이가 분명합니다. **코루틴을 바로 `await`하면 순서대로**, **태스크로 만들어 두고 나중에 `await`하면 동시에** 진행됩니다.

| 구분 | 코루틴 객체 | 태스크 |
|---|---|---|
| 만드는 법 | `brew(...)` | `asyncio.create_task(brew(...))` |
| 언제 실행되나 | `await`하는 순간부터 | 만드는 순간 일정에 올라감 |
| 결과 받기 | `await coro` | `await task`, `task.result()` |
| 상태 확인 · 취소 | 불가 | `task.done()`, `task.cancel()` |

::: warning 태스크는 변수에 담아 두세요
`asyncio.create_task(...)`의 반환값을 버리면, 이벤트 루프는 태스크를 약하게만 참조하므로 실행 도중 쓰레기 수거(garbage collection)로 사라질 수 있다고 공식 문서가 경고합니다. 태스크는 변수나 집합에 담아 두고 나중에 `await`합니다. 여러 태스크를 안전하게 관리하는 `TaskGroup`은 다음 레슨에서 배웁니다.
:::

### asyncio.sleep과 time.sleep: 이벤트 루프 블로킹 함정

asyncio에서 가장 흔하고 치명적인 실수입니다. 코루틴 안에서 `time.sleep`을 쓰면 어떻게 될까요?

```python
# block_loop.py
import asyncio
import time


async def brew_bad(menu):
    time.sleep(1)              # 이벤트 루프 전체를 멈추는 함수
    return menu


async def brew_good(menu):
    await asyncio.sleep(1)     # 기다리는 동안 다른 코루틴에 차례를 넘김
    return menu


async def main():
    start = time.perf_counter()
    await asyncio.gather(*(brew_bad(m) for m in ["아메리카노", "라테", "녹차"]))
    print(f"time.sleep 사용   : {time.perf_counter() - start:.1f}초")

    start = time.perf_counter()
    await asyncio.gather(*(brew_good(m) for m in ["아메리카노", "라테", "녹차"]))
    print(f"asyncio.sleep 사용: {time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
time.sleep 사용   : 3.0초
asyncio.sleep 사용: 1.0초
```

`gather`로 묶었는데도 `time.sleep` 쪽은 3초가 걸렸습니다.

- `time.sleep(1)`은 `await`가 아니므로 차례를 넘기지 않습니다. 이벤트 루프가 도는 **유일한 스레드**를 1초 동안 통째로 재워 버립니다. 그동안 다른 코루틴은 한 줄도 진행되지 않습니다.
- `await asyncio.sleep(1)`은 "1초 뒤에 깨워 달라"고 루프에 등록하고 바로 차례를 넘깁니다.

```mermaid
sequenceDiagram
  participant L as 이벤트 루프
  participant A as 코루틴 A
  participant B as 코루틴 B
  L->>A: 실행
  Note over A: time.sleep(1) — 루프도 함께 멈춤
  A-->>L: 1초 뒤 돌아옴
  L->>B: 이제야 실행
  Note over B: time.sleep(1) — 또 멈춤
  B-->>L: 1초 뒤 돌아옴
```

`time.sleep`만의 문제가 아닙니다. **async를 지원하지 않는 모든 I/O 함수**가 같은 문제를 일으킵니다.

| 루프를 막는 함수(쓰면 안 됨) | asyncio에서 대신 쓸 것 |
|---|---|
| `time.sleep()` | `await asyncio.sleep()` |
| `requests.get()` | `httpx.AsyncClient`, `aiohttp` |
| `open().read()`로 큰 파일 | `await asyncio.to_thread(...)`, `aiofiles` |
| 동기 DB 드라이버(`psycopg2`, `pymysql` 등) | 비동기 드라이버(`asyncpg`, `aiomysql` 등) 또는 `to_thread` |
| 무거운 CPU 계산 | `loop.run_in_executor`에 `ProcessPoolExecutor` 넘기기 |

코루틴 안에 무거운 CPU 계산(예: 0.5초짜리 반복문)이 있어도 그동안 루프가 멈춥니다. asyncio는 I/O용이라는 것을 잊지 않습니다.

::: tip 디버그 모드로 막는 코드 찾기
`asyncio.run(main(), debug=True)`로 실행하면 한 번에 0.1초 넘게 루프를 붙잡은 코드를 경고로 알려 줍니다.

```python
# debug_slow.py
import asyncio
import time


async def slow():
    time.sleep(0.3)   # 루프를 막는 코드


async def main():
    await slow()


asyncio.run(main(), debug=True)
```

```text
Executing <Task finished name='Task-1' coro=<main() done, defined at C:\py-practice\debug_slow.py:10> result=None created at C:\Python313\Lib\asyncio\runners.py:100> took 0.316 seconds
```

"Task-1(main)이 0.316초 동안 실행되었다"는 경고입니다. 측정 시간은 실행마다 조금씩 다릅니다. 이런 경고가 보이면 그 태스크 안에 막는 함수가 있는지 찾습니다.
:::

### asyncio.to_thread: 막는 함수를 스레드로 보내기

바꿀 수 없는 동기 라이브러리(옛 프린터 드라이버, 동기 SDK)를 써야 할 때는 `asyncio.to_thread()`(3.9부터)로 **별도 스레드에서 실행**시키고, 코루틴은 그 결과를 `await`합니다.

```python
# to_thread_demo.py
import asyncio
import time


def print_receipt(no):
    # async를 지원하지 않는 옛 프린터 라이브러리라고 가정합니다(막는 함수)
    time.sleep(1)
    return f"영수증 {no}번 출력 완료"


async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        asyncio.to_thread(print_receipt, 1),
        asyncio.to_thread(print_receipt, 2),
        asyncio.to_thread(print_receipt, 3),
    )
    print(results)
    print(f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
['영수증 1번 출력 완료', '영수증 2번 출력 완료', '영수증 3번 출력 완료']
1.0초
```

- `asyncio.to_thread(함수, 인수...)`는 함수를 기본 스레드 풀(02 레슨의 `ThreadPoolExecutor`)에서 실행하고, 결과를 기다릴 수 있는 코루틴을 돌려줍니다. `submit`처럼 **함수와 인수를 따로** 넘깁니다.
- 막는 함수가 스레드에서 도는 동안 이벤트 루프는 자유롭게 다른 코루틴을 실행합니다. 세 번의 1초짜리 출력이 1초에 끝났습니다.
- 스레드에서 실행되므로 GIL의 제약은 그대로입니다. I/O 대기에는 효과가 있지만 CPU 계산은 빨라지지 않습니다.

### 스레드와 asyncio, 무엇을 고를까요?

둘 다 I/O 바운드용입니다.

| 기준 | ThreadPoolExecutor | asyncio |
|---|---|---|
| 기존 코드 | 동기 코드를 거의 그대로 씀 | `async`/`await`로 바꿔야 함 |
| 라이브러리 | 아무 라이브러리나(`requests` 등) | async를 지원하는 라이브러리 필요(`httpx`, `asyncpg` 등) |
| 동시 작업 수 | 수십~수백 개(스레드마다 메모리 사용) | 수천~수만 개도 가능(태스크는 가벼움) |
| 차례가 바뀌는 곳 | 아무 데서나(운영체제가 결정) | `await`에서만(예측 가능) |
| 대표적인 쓰임 | 스크립트에서 API 수십 개 호출 | 웹 서버(FastAPI), 채팅 · 웹소켓, 대량 크롤링 |

처음에는 이렇게 고르면 충분합니다.

- 기존 동기 코드를 빨리 병렬로 돌리고 싶다 → `ThreadPoolExecutor`
- 새로 만드는 프로그램이고, 동시 연결이 아주 많거나 FastAPI 같은 async 프레임워크를 쓴다 → `asyncio`

Part 10의 [FastAPI로 웹 API 만들기](../part10-practice/05-fastapi)에서 `async def`로 요청을 처리하는 모습을 다시 만납니다.

## 자주 하는 실수

### 실수 1: await를 빠뜨리기

```python
# coro_no_await.py
import asyncio


async def save_order(menu):
    await asyncio.sleep(0.1)
    print(f"{menu} 주문 저장 완료")


async def main():
    save_order("아메리카노")      # await를 빠뜨렸습니다
    print("main 끝")


asyncio.run(main())
```

```text
C:\py-practice\coro_no_await.py:11: RuntimeWarning: coroutine 'save_order' was never awaited
  save_order("아메리카노")      # await를 빠뜨렸습니다
RuntimeWarning: Enable tracemalloc to get the object allocation traceback
main 끝
```

"주문 저장 완료"가 찍히지 않았습니다. 오류가 아니라 **경고**라서 프로그램은 정상 종료한 것처럼 보이므로 더 위험합니다.

- **원인**: `save_order("아메리카노")`는 코루틴 객체만 만들고 실행하지 않습니다. 아무도 `await`하지 않은 채 버려지자 파이썬이 "한 번도 await되지 않았다"고 경고했습니다.
- **해결**: `await save_order("아메리카노")`로 고칩니다. 동시에 돌리고 싶으면 `asyncio.create_task(...)`로 만들고 나중에 `await`합니다. 경고 메시지의 파일 이름과 줄 번호(`:11`)가 빠뜨린 곳입니다.

### 실수 2: 일반 함수 안에서 await 쓰기

```python
# await_outside.py
import asyncio


def main():
    await asyncio.sleep(1)


main()
```

```text
  File "C:\py-practice\await_outside.py", line 6
    await asyncio.sleep(1)
    ^^^^^^^^^^^^^^^^^^^^^^
SyntaxError: 'await' outside async function
```

- **원인**: `await`는 `async def`로 정의한 함수 안에서만 쓸 수 있습니다. 문법 오류라서 프로그램이 아예 시작되지 않습니다.
- **해결**: `async def main():`으로 바꾸고 `asyncio.run(main())`으로 실행합니다. 참고로 `python -m asyncio`로 여는 asyncio 전용 REPL에서는 맨 바깥에서도 `await`를 쓸 수 있습니다.

### 실수 3: 코루틴 안에서 asyncio.run을 또 부르기

```python
# run_twice.py
import asyncio


async def inner():
    return 1


async def main():
    return asyncio.run(inner())   # 이미 돌고 있는 루프 안에서 또 run


asyncio.run(main())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\run_twice.py", line 13, in <module>
    asyncio.run(main())
    ~~~~~~~~~~~^^^^^^^^
  File "C:\Python313\Lib\asyncio\runners.py", line 195, in run
    return runner.run(main)
           ~~~~~~~~~~^^^^^^
  File "C:\Python313\Lib\asyncio\runners.py", line 118, in run
    return self._loop.run_until_complete(task)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
  File "C:\Python313\Lib\asyncio\base_events.py", line 719, in run_until_complete
    return future.result()
           ~~~~~~~~~~~~~^^
  File "C:\py-practice\run_twice.py", line 10, in main
    return asyncio.run(inner())   # 이미 돌고 있는 루프 안에서 또 run
           ~~~~~~~~~~~^^^^^^^^^
  File "C:\Python313\Lib\asyncio\runners.py", line 191, in run
    raise RuntimeError(
        "asyncio.run() cannot be called from a running event loop")
RuntimeError: asyncio.run() cannot be called from a running event loop
<sys>:0: RuntimeWarning: coroutine 'inner' was never awaited
```

- **원인**: `asyncio.run()`은 새 이벤트 루프를 만드는 함수인데, 이미 루프가 돌고 있는 코루틴 안에서 불렀습니다.
- **해결**: 코루틴 안에서는 `await inner()`로 부릅니다. `asyncio.run()`은 프로그램 입구(`if __name__ == "__main__":` 아래)에서 **한 번만** 씁니다. Jupyter 노트북은 이미 루프가 돌고 있으므로 셀에서 `asyncio.run()` 대신 바로 `await main()`을 씁니다.

### 실수 4: 코루틴 안에서 막는 함수 쓰기

```text
time.sleep 사용   : 3.0초
asyncio.sleep 사용: 1.0초
```

- **원인**: `time.sleep`, `requests.get`, 동기 DB 드라이버처럼 `await`가 아닌 I/O 함수는 이벤트 루프 스레드 전체를 멈춥니다. 오류도 경고도 없이 "asyncio를 썼는데 하나도 안 빨라졌다"로만 드러납니다.
- **해결**: async 버전(`asyncio.sleep`, `httpx.AsyncClient`)으로 바꾸거나, 바꿀 수 없으면 `await asyncio.to_thread(함수, 인수)`로 감쌉니다. 찾기 어려우면 `asyncio.run(main(), debug=True)`로 느린 지점을 찾습니다.

## 직접 해 보기

### 문제 1 ⭐ 첫 코루틴

매장 이름을 받아 "한빛 카페 문 여는 중..."을 찍고 0.5초 기다린 뒤 "한빛 카페 영업 시작"을 **반환**하는 코루틴 함수 `open_store`를 만들고, `asyncio.run`으로 실행해 반환값을 찍으세요.

::: details 정답 보기
```python
# ex4_hello.py
import asyncio


async def open_store(name):
    print(f"{name} 문 여는 중...")
    await asyncio.sleep(0.5)
    return f"{name} 영업 시작"


print(asyncio.run(open_store("한빛 카페")))
```

```text
한빛 카페 문 여는 중...
한빛 카페 영업 시작
```

`asyncio.run()`은 코루틴의 반환값을 그대로 돌려줍니다.
:::

### 문제 2 ⭐⭐ 메뉴 동시에 가져오기

매장 세 곳(강남점 1.2초, 판교점 0.8초, 부산점 1.0초)의 메뉴를 가져오는 `fetch_menu(store, seconds)`를 `gather`로 동시에 실행하고, 결과와 전체 시간을 찍으세요. 결과 순서는 어떻게 나오나요?

::: details 정답 보기
```python
# ex4_gather.py
import asyncio
import time


async def fetch_menu(store, seconds):
    await asyncio.sleep(seconds)
    return f"{store} 메뉴 {int(seconds * 10)}개"


async def main():
    start = time.perf_counter()
    menus = await asyncio.gather(
        fetch_menu("강남점", 1.2),
        fetch_menu("판교점", 0.8),
        fetch_menu("부산점", 1.0),
    )
    for m in menus:
        print(m)
    print(f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
강남점 메뉴 12개
판교점 메뉴 8개
부산점 메뉴 10개
1.2초
```

판교점이 가장 먼저 끝났지만 결과는 **넘긴 순서**(강남 · 판교 · 부산)대로 나옵니다. 전체 시간은 가장 긴 1.2초입니다.
:::

### 문제 3 ⭐⭐ 빵 굽는 동안 커피 팔기

1초 걸리는 `bake_bread()`를 태스크로 출발시킨 뒤, 기다리는 동안 0.3초 간격으로 "빵 굽는 동안 커피 N잔 판매"를 세 번 찍고, 마지막에 빵 결과와 `task.done()`을 찍으세요.

::: details 정답 보기
```python
# ex4_task.py
import asyncio


async def bake_bread():
    await asyncio.sleep(1)
    return "식빵"


async def main():
    task = asyncio.create_task(bake_bread())
    for i in range(3):
        print(f"빵 굽는 동안 커피 {i + 1}잔 판매")
        await asyncio.sleep(0.3)
    bread = await task
    print(f"{bread} 완성, 태스크 끝났나요? {task.done()}")


asyncio.run(main())
```

```text
빵 굽는 동안 커피 1잔 판매
빵 굽는 동안 커피 2잔 판매
빵 굽는 동안 커피 3잔 판매
식빵 완성, 태스크 끝났나요? True
```

커피를 파는 0.9초 동안 빵은 이미 굽히고 있었으므로, `await task`는 0.1초만 더 기다리면 됩니다. `create_task` 대신 `bread = await bake_bread()`를 맨 앞에 쓰면 빵이 다 구워진 뒤에야 커피를 팔기 시작합니다.
:::

### 문제 4 ⭐⭐ 막는 함수 섞어 쓰기

1초 걸리는 async 함수 `notify(no)`와, 바꿀 수 없는 동기 함수 `legacy_print(no)`(안에서 `time.sleep(1)`)가 있습니다. `notify(1)`, `notify(2)`, `legacy_print(3)`, `legacy_print(4)`를 **모두 합쳐 약 1초**에 끝나도록 `gather`로 실행하세요.

::: details 정답 보기
```python
# ex4_fix.py
import asyncio
import time


def legacy_print(no):
    time.sleep(1)  # 바꿀 수 없는 옛 라이브러리 함수
    return no


async def notify(no):
    await asyncio.sleep(1)
    return no


async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        notify(1),
        notify(2),
        asyncio.to_thread(legacy_print, 3),
        asyncio.to_thread(legacy_print, 4),
    )
    print(results, f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
[1, 2, 3, 4] 1.0초
```

동기 함수는 `asyncio.to_thread(함수, 인수)`로 감싸서 스레드에서 실행합니다. `legacy_print(3)`처럼 그냥 부르면 `gather`에 넘기기도 전에 메인 스레드에서 1초씩 실행되어 버립니다(02 레슨의 "target에 함수를 호출해서 넘기기" 실수와 같은 원리).
:::

### 문제 5 ⭐⭐⭐ 진행 표시 태스크와 취소

주문 처리(`process_orders()`, 1초)가 끝날 때까지 0.3초마다 "주문 처리 중..."을 찍는 `spinner()` 태스크를 돌리고, 처리가 끝나면 스피너를 취소한 뒤 결과를 찍으세요. 취소된 태스크를 `await`하면 `asyncio.CancelledError`가 나므로 잡아서 "스피너 취소됨"을 찍습니다.

::: details 정답 보기
```python
# ex4_spinner.py
import asyncio


async def spinner():
    while True:
        print("주문 처리 중...")
        await asyncio.sleep(0.3)


async def process_orders():
    await asyncio.sleep(1)
    return "주문 12건 처리 완료"


async def main():
    spin = asyncio.create_task(spinner())
    result = await process_orders()
    spin.cancel()                  # 더 이상 필요 없는 태스크를 취소합니다
    try:
        await spin
    except asyncio.CancelledError:
        print("스피너 취소됨")
    print(result)


asyncio.run(main())
```

```text
주문 처리 중...
주문 처리 중...
주문 처리 중...
주문 처리 중...
스피너 취소됨
주문 12건 처리 완료
```

0초 · 0.3초 · 0.6초 · 0.9초에 한 번씩 네 번 찍혔습니다. `task.cancel()`은 태스크가 다음에 멈춰 있는 `await` 지점(`asyncio.sleep(0.3)`)에 `CancelledError`를 던져 넣습니다. 취소와 타임아웃은 다음 레슨에서 더 자세히 다룹니다.
:::

## 확인 퀴즈

1. `async def`로 정의한 함수를 `f()`처럼 부르기만 하면 무엇이 일어나나요?
2. `await brew(a)` 다음 줄에 `await brew(b)`를 쓰면 두 작업이 동시에 진행되나요? 동시에 진행하려면 어떻게 해야 하나요?
3. 코루틴 안에서 `time.sleep(1)`을 쓰면 왜 다른 코루틴까지 멈추나요?
4. `asyncio.to_thread()`는 어떤 상황에서 쓰나요?
5. asyncio가 "협력형" 멀티태스킹이라는 말은 무슨 뜻인가요?

::: details 정답 보기
1. 본문은 실행되지 않고 코루틴 객체만 만들어집니다. `await`하거나 `asyncio.run()`에 넘겨야 실행됩니다. 버려지면 `RuntimeWarning: coroutine ... was never awaited`가 납니다.
2. 아닙니다. 첫 `await`가 끝나야 두 번째가 시작되므로 차례로 실행됩니다. 동시에 하려면 `asyncio.gather(brew(a), brew(b))`를 쓰거나, `create_task`로 둘 다 태스크로 만든 뒤 `await`합니다.
3. 이벤트 루프는 스레드 하나에서 돌고, 차례는 `await`에서만 넘어가는데 `time.sleep`은 `await`가 아니라서 그 스레드 전체를 재워 버리기 때문입니다.
4. async를 지원하지 않는 막는(blocking) 동기 함수를 코루틴에서 불러야 할 때, 그 함수를 별도 스레드에서 실행해 이벤트 루프가 멈추지 않게 할 때 씁니다.
5. 태스크가 `await`로 스스로 차례를 내놓아야만 다른 태스크로 넘어간다는 뜻입니다. 운영체제가 아무 때나 강제로 바꾸는 스레드와 다릅니다.
:::

## 정리

- `async def`는 코루틴 함수를 만들고, 부르면 코루틴 객체만 생깁니다. `await`하거나 `asyncio.run()`에 넘겨야 실행됩니다.
- `asyncio.run(main())`은 이벤트 루프를 띄워 코루틴을 끝까지 실행합니다. 프로그램 입구에서 한 번만 씁니다.
- `await`는 "끝날 때까지 기다리되, 그동안 루프가 다른 일을 하게 한다"입니다. 차례로 `await`하면 차례로 실행됩니다.
- 여러 작업을 동시에 진행하려면 `asyncio.gather()`로 묶거나 `asyncio.create_task()`로 미리 출발시킵니다.
- 코루틴 안에서 `time.sleep` · `requests.get` 같은 막는 함수를 쓰면 루프 전체가 멈춥니다. async 버전을 쓰거나 `asyncio.to_thread()`로 감쌉니다.
- 기존 동기 코드는 `ThreadPoolExecutor`, 동시 연결이 많은 새 프로그램은 asyncio가 잘 맞습니다.

## 다음 단계

[asyncio 실전: gather · TaskGroup · 타임아웃](./05-asyncio-practice)에서 예외 처리, `TaskGroup`, `asyncio.timeout`, `Semaphore`로 동시 수 제한, 실제 HTTP 요청까지 다룹니다.
