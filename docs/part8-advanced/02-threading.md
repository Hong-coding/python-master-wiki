---
title: threading과 concurrent.futures
---

# threading과 concurrent.futures

<LessonMeta level="고급" :minutes="50" prev="동시성과 병렬성, 프로세스와 스레드, I/O 바운드와 CPU 바운드, GIL을 측정과 함께 정리했습니다." />

## 이번에 배울 것

- `threading.Thread`로 스레드를 만들고 `start()` · `join()`으로 실행하고 기다리기
- 스레드에 인수 넘기기, 이름 붙이기, **데몬 스레드**
- 여러 스레드가 같은 값을 고칠 때 생기는 **경쟁 상태**(race condition)를 직접 재현하기
- `threading.Lock`과 `with lock:`으로 경쟁 상태 고치기, 같은 Lock을 두 번 잡는 함정
- `queue.Queue`로 스레드끼리 안전하게 일감 주고받기(생산자-소비자 패턴)
- `concurrent.futures.ThreadPoolExecutor`의 `map` · `submit` · `Future` · `as_completed`
- 스레드 안에서 난 예외를 메인 스레드에서 받는 법

## 먼저 알아 둘 것

- I/O 바운드 · CPU 바운드 · GIL의 의미([동시성 개념: 프로세스 · 스레드 · GIL](./01-concurrency-intro))
- `global` 문([스코프](../part2-flow/07-scope))
- 예외 처리 `try` · `except` · `else`([예외 처리](../part4-files-errors/01-exceptions))
- `with` 문([컨텍스트 매니저와 with](../part7-intermediate/03-context-manager))

이 레슨의 예제는 모두 표준 라이브러리만 씁니다. 실행 시간과 출력 순서는 실행할 때마다 조금씩 달라질 수 있습니다.

## 비유로 이해하기

한빛 카페 매장 하나(프로세스)에 바리스타 여러 명(스레드)이 일합니다.

- `Thread(target=brew, args=("아메리카노",))`는 바리스타에게 **주문서를 건네는 것**, `start()`는 "시작하세요"라고 말하는 것, `join()`은 **그 바리스타가 끝낼 때까지 카운터에서 기다리는 것**입니다.
- 경쟁 상태는 두 바리스타가 칠판의 "오늘 판매 잔 수: 10"을 동시에 보고, 각자 머릿속으로 11을 계산해 둘 다 11이라고 고쳐 쓰는 상황입니다. 두 잔을 팔았는데 한 잔만 기록됩니다.
- `Lock`은 칠판 앞에 걸린 **분필 한 자루**입니다. 분필을 든 사람만 칠판을 고칠 수 있으니, 읽고 계산하고 쓰는 동안 아무도 끼어들지 못합니다.
- `queue.Queue`는 **주문서 꽂이**입니다. 계산대(생산자)는 주문서를 꽂기만 하고, 바리스타(소비자)는 하나씩 빼 갑니다. 꽂이가 알아서 순서를 지키고 둘이 동시에 같은 주문서를 빼 가는 일도 막아 줍니다.
- `ThreadPoolExecutor`는 **인력 사무소**입니다. "이 일을 해 주세요"라고 맡기면 사무소가 놀고 있는 직원에게 배정하고, 결과가 나오면 받아 오는 **교환권**(`Future`)을 줍니다.

## 개념 설명

### 스레드 만들고 실행하기

```python
# thread_basic.py
import threading
import time


def brew(menu, seconds):
    name = threading.current_thread().name
    print(f"[{name}] {menu} 만들기 시작")
    time.sleep(seconds)
    print(f"[{name}] {menu} 완성 ({seconds}초)")


t1 = threading.Thread(target=brew, args=("아메리카노", 2), name="바리스타1")
t2 = threading.Thread(target=brew, args=("카페라테", 1), name="바리스타2")

start = time.perf_counter()
t1.start()
t2.start()
print("[MainThread] 주문 두 개를 바리스타에게 넘겼습니다")
t1.join()
t2.join()
print(f"[MainThread] 모두 완성, 걸린 시간 {time.perf_counter() - start:.1f}초")
```

```text
[바리스타1] 아메리카노 만들기 시작
[바리스타2] 카페라테 만들기 시작
[MainThread] 주문 두 개를 바리스타에게 넘겼습니다
[바리스타2] 카페라테 완성 (1초)
[바리스타1] 아메리카노 완성 (2초)
[MainThread] 모두 완성, 걸린 시간 2.0초
```

한 줄씩 봅니다.

| 코드 | 뜻 |
|---|---|
| `threading.Thread(...)` | 스레드 객체를 **만들기만** 합니다. 아직 실행되지 않습니다. |
| `target=brew` | 새 스레드에서 실행할 함수. **괄호 없이** 함수 이름만 넘깁니다. |
| `args=("아메리카노", 2)` | 함수에 넘길 위치 인수 **튜플**. 키워드 인수는 `kwargs={"menu": "녹차"}`로 넘깁니다. |
| `name="바리스타1"` | 스레드 이름. 생략하면 `Thread-1 (brew)`처럼 자동으로 붙습니다. 로그를 읽을 때 도움이 됩니다. |
| `t1.start()` | 새 스레드에서 `brew("아메리카노", 2)` 실행을 **시작**하고 곧바로 돌아옵니다. |
| `t1.join()` | `t1`이 끝날 때까지 지금 스레드(메인)를 멈추고 기다립니다. |

`start()`는 기다리지 않고 바로 돌아오므로 `[MainThread] 주문 두 개를 넘겼습니다`가 음료 완성보다 먼저 찍혔습니다. 2초짜리와 1초짜리를 동시에 진행했으므로 전체 시간은 3초가 아니라 2초입니다.

```mermaid
sequenceDiagram
  participant M as 메인 스레드
  participant B1 as 바리스타1
  participant B2 as 바리스타2
  M->>B1: start()
  M->>B2: start()
  Note over M: 안내 문구 출력
  M->>B1: join() 으로 기다림
  B2-->>M: 1초 뒤 완성
  B1-->>M: 2초 뒤 완성, join() 끝
  M->>B2: join() 은 이미 끝났으므로 바로 통과
```

메인 스레드는 두 스레드를 시작시킨 뒤 `t1.join()`에서 기다립니다. `t2`는 그사이 먼저 끝났으므로 `t2.join()`은 기다리지 않고 바로 통과합니다.

::: info 출력 순서는 보장되지 않습니다
여러 스레드가 동시에 `print`하면 어느 줄이 먼저 찍힐지는 운영체제가 스레드를 어떤 순서로 돌리느냐에 달렸습니다. 위 예제는 `sleep` 시간이 달라서 순서가 거의 일정하지만, 같은 시간이면 실행할 때마다 순서가 바뀔 수 있습니다.
:::

### join을 빼먹으면

```python
# no_join.py
import threading
import time


def brew(menu):
    time.sleep(1)
    print(f"{menu} 완성")


t = threading.Thread(target=brew, args=("아메리카노",))
t.start()
print("영업 종료!")  # join 없이 바로 다음 줄로 넘어갑니다
```

```text
영업 종료!
아메리카노 완성
```

"영업 종료!"가 먼저 찍혔습니다. 메인 스레드가 마지막 줄까지 실행했지만, 파이썬은 **일반 스레드가 모두 끝날 때까지 프로세스를 끝내지 않고 기다립니다**. 그래서 1초 뒤 "아메리카노 완성"이 찍히고 나서야 프로그램이 끝났습니다. 결과를 모으거나 "전부 끝났다"고 알리려면 반드시 `join()`으로 기다립니다.

### 데몬 스레드

**데몬 스레드**(daemon thread)는 "메인이 끝나면 함께 끝나도 되는" 보조 스레드입니다. 연결 상태 확인, 주기적인 상태 출력처럼 끝없이 도는 일에 씁니다.

```python
# daemon_demo.py
import threading
import time


def heartbeat():
    while True:
        print("포스기 연결 확인 중...")
        time.sleep(0.4)


t = threading.Thread(target=heartbeat, daemon=True)  # 데몬 스레드
t.start()
time.sleep(1)
print("메인 스레드 종료 → 데몬 스레드도 함께 끝납니다")
```

```text
포스기 연결 확인 중...
포스기 연결 확인 중...
포스기 연결 확인 중...
메인 스레드 종료 → 데몬 스레드도 함께 끝납니다
```

`daemon=True`가 없으면 `while True` 때문에 프로그램이 영원히 끝나지 않습니다. 반대로 데몬 스레드는 **하던 일 중간에 갑자기 끊깁니다.** 파일을 쓰는 중이었다면 파일이 반쯤 쓰인 채 남을 수 있으므로, 저장 · 전송처럼 끝까지 마쳐야 하는 일은 데몬으로 만들지 않습니다.

### 스레드의 반환값은 어디로 가나요?

`Thread`는 `target` 함수의 반환값을 버립니다. 결과가 필요하면 공유 자료구조에 담습니다.

```python
# thread_return.py
import threading

results = {}


def get_price(menu):
    prices = {"아메리카노": 4500, "카페라테": 5000}
    results[menu] = prices[menu]   # 반환값 대신 공유 딕셔너리에 담습니다


threads = [threading.Thread(target=get_price, args=(m,)) for m in ["아메리카노", "카페라테"]]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(results)
```

```text
{'아메리카노': 4500, '카페라테': 5000}
```

스레드마다 **서로 다른 키**에 한 번씩만 쓰므로 이 정도는 안전합니다. 하지만 이런 방식은 금방 번거로워집니다. 반환값과 예외를 깔끔하게 받으려면 뒤에서 배울 `ThreadPoolExecutor`를 씁니다. 실무에서는 `Thread`를 직접 만드는 일보다 `ThreadPoolExecutor`를 쓰는 일이 훨씬 많습니다.

### 경쟁 상태 재현하기

스레드는 메모리를 함께 쓰므로, 여러 스레드가 **같은 값을 읽고 고치면** 문제가 생깁니다. 적립 도장 수를 네 스레드가 100만 번씩 1 늘리는 코드입니다.

```python
# race.py
import threading

stamps = 0  # 한빛 카페 적립 도장 수


def plus_one(value):
    # 실제 업무라면 할인 계산, 로그 기록 같은 일이 들어가는 자리입니다
    return value + 1


def add_stamps(times):
    global stamps
    for _ in range(times):
        stamps = plus_one(stamps)  # 읽기 → 함수 호출 → 쓰기


threads = [threading.Thread(target=add_stamps, args=(1_000_000,)) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()

print("기대한 값:", 4 * 1_000_000)
print("실제 값  :", stamps)
```

두 번 실행한 결과입니다.

```text
기대한 값: 4000000
실제 값  : 2586753
```

```text
기대한 값: 4000000
실제 값  : 2357339
```

400만이 되어야 하는데 실행할 때마다 다른 값으로 **모자랍니다**. 오류 메시지도 없이 조용히 틀립니다. 이것이 경쟁 상태입니다.

왜 모자랄까요? `stamps = plus_one(stamps)`는 한 줄이지만 실제로는 세 단계입니다.

```mermaid
sequenceDiagram
  participant A as 스레드 A
  participant S as stamps (공유)
  participant B as 스레드 B
  A->>S: 읽기: 10
  Note over A: plus_one 호출 중에 GIL이 B로 넘어감
  B->>S: 읽기: 10
  B->>S: 쓰기: 11
  Note over A: 다시 A 차례
  A->>S: 쓰기: 11
  Note over S: 두 번 늘렸는데 11
```

스레드 A가 10을 읽고 계산하는 도중 GIL이 B에게 넘어갑니다. B도 10을 읽어 11을 씁니다. A가 다시 실행되어 자기가 계산한 11을 씁니다. 1을 두 번 더했는데 한 번만 반영되었습니다. GIL은 "바이트코드 하나"를 실행하는 동안만 다른 스레드를 막을 뿐, **여러 단계로 된 작업 전체를 지켜 주지는 않습니다.**

::: warning "제 PC에서는 안 틀리던데요?"
함수 호출 없이 `stamps += 1`만 반복하면 3.10 이후 CPython에서는 스레드가 전환되는 지점이 줄어서, 여러 번 돌려도 400만이 정확히 나오는 경우가 많습니다(필자 PC에서도 그랬습니다). 그렇다고 안전한 것이 아닙니다. 버전 · 운영체제 · 코드 모양이 바뀌면 언제든 틀릴 수 있고, GIL이 없는 free-threaded 빌드에서는 훨씬 쉽게 틀립니다. **여러 스레드가 같은 값을 고치면 항상 Lock으로 지킨다**고 기억합니다.
:::

### Lock으로 고치기

`threading.Lock`은 한 번에 한 스레드만 잡을 수 있는 자물쇠입니다. `with lock:` 블록에 들어갈 때 잡고, 블록을 나갈 때(예외가 나도) 자동으로 풉니다.

```python
# race_lock.py
import threading

stamps = 0
stamps_lock = threading.Lock()  # 도장 수를 고칠 때 쓰는 자물쇠


def plus_one(value):
    return value + 1


def add_stamps(times):
    global stamps
    for _ in range(times):
        with stamps_lock:              # 자물쇠를 잡은 스레드만 들어옵니다
            stamps = plus_one(stamps)  # 읽기 → 계산 → 쓰기가 한 덩어리로 끝납니다


threads = [threading.Thread(target=add_stamps, args=(1_000_000,)) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()

print("기대한 값:", 4 * 1_000_000)
print("실제 값  :", stamps)
```

```text
기대한 값: 4000000
실제 값  : 4000000
```

이제 정확합니다. 다른 스레드가 자물쇠를 들고 있으면 `with stamps_lock:` 줄에서 풀릴 때까지 기다립니다. 이렇게 한 번에 한 스레드만 들어가야 하는 코드 구간을 **임계 구역**(critical section)이라고 부릅니다.

Lock을 쓸 때 지킬 것:

- **임계 구역은 짧게** 둡니다. 자물쇠를 든 채 `time.sleep`이나 네트워크 요청을 하면 다른 스레드가 모두 줄 서서 기다리게 되어 스레드를 쓴 의미가 없어집니다.
- `lock.acquire()` · `lock.release()`를 직접 부를 수도 있지만, 중간에 예외가 나면 `release()`가 실행되지 않아 영원히 잠깁니다. 항상 `with lock:`을 씁니다.
- 공유 값마다 어떤 Lock이 지키는지 이름으로 드러냅니다(`stamps_lock`처럼).

### 같은 Lock을 두 번 잡으면 멈춥니다

```python
# lock_twice.py
import threading

lock = threading.Lock()

with lock:
    print("첫 번째 잠금 성공")
    got = lock.acquire(timeout=2)   # 같은 스레드가 한 번 더 잡으려 함
    print("두 번째 잠금:", got)
```

```text
첫 번째 잠금 성공
두 번째 잠금: False
```

`Lock`은 이미 잡은 스레드라도 다시 잡을 수 없습니다. 여기서는 `timeout=2`를 줘서 2초 뒤 `False`를 받고 넘어갔지만, `timeout` 없이 `with lock:`을 겹쳐 쓰면 **영원히 멈춥니다.** 이렇게 서로(또는 자기 자신을) 기다리다 아무도 진행하지 못하는 상태를 **교착 상태**(deadlock)라고 합니다.

함수 A가 Lock을 잡은 채 같은 Lock을 쓰는 함수 B를 부르는 구조라면 `threading.RLock`(재진입 가능 잠금, 같은 스레드는 여러 번 잡을 수 있음)을 씁니다. 하지만 그보다 먼저 "Lock 안에서 Lock을 잡지 않도록" 구조를 바꾸는 편이 좋습니다.

### queue.Queue: 스레드끼리 일감 주고받기

공유 리스트에 Lock을 걸어 일감을 주고받는 대신, 이미 안전하게 만들어진 `queue.Queue`를 씁니다. 일을 만드는 쪽을 **생산자**(producer), 처리하는 쪽을 **소비자**(consumer)라고 부릅니다.

```python
# queue_demo.py
import queue
import threading
import time

orders = queue.Queue()  # 주문서를 꽂아 두는 꽂이(스레드끼리 안전하게 주고받는 통)


def barista(name):
    while True:
        menu = orders.get()          # 주문이 들어올 때까지 기다렸다가 하나 꺼냅니다
        if menu is None:             # None은 "오늘 영업 끝" 신호로 약속합니다
            orders.task_done()
            break
        time.sleep(0.5)              # 음료 만드는 시간
        print(f"{name}: {menu} 완성")
        orders.task_done()           # 이 주문은 처리했다고 알립니다


workers = [threading.Thread(target=barista, args=(f"바리스타{i}",)) for i in (1, 2)]
for w in workers:
    w.start()

start = time.perf_counter()
for menu in ["아메리카노", "카페라테", "바닐라라테", "녹차", "유자차", "콜드브루"]:
    orders.put(menu)                 # 계산대(생산자)가 주문을 넣습니다

orders.join()                        # 넣은 주문이 모두 task_done 될 때까지 기다립니다
print(f"주문 6건 처리: {time.perf_counter() - start:.1f}초")

for _ in workers:
    orders.put(None)                 # 바리스타 수만큼 종료 신호
for w in workers:
    w.join()
print("영업 종료")
```

```text
바리스타1: 카페라테 완성
바리스타2: 아메리카노 완성
바리스타2: 녹차 완성
바리스타1: 바닐라라테 완성
바리스타2: 유자차 완성
바리스타1: 콜드브루 완성
주문 6건 처리: 1.5초
영업 종료
```

주문 6건 × 0.5초를 바리스타 2명이 나눠 1.5초에 끝냈습니다. 어느 바리스타가 어느 주문을 맡는지는 실행할 때마다 다릅니다.

| 메서드 | 뜻 |
|---|---|
| `q.put(item)` | 넣기 |
| `q.get()` | 꺼내기. **비어 있으면 들어올 때까지 기다립니다.** |
| `q.get(timeout=1)` | 1초 기다려도 없으면 `queue.Empty` 예외 |
| `q.task_done()` | 꺼낸 일감 하나를 다 처리했다고 알림 |
| `q.join()` | 넣은 일감이 모두 `task_done()` 될 때까지 기다림 |
| `queue.Queue(maxsize=10)` | 10개가 차면 `put()`이 자리가 날 때까지 기다림(생산자가 너무 앞서가는 것 방지) |

종료 신호로 쓰는 특별한 값(여기서는 `None`)을 **보초 값**(sentinel)이라고 부릅니다. 소비자 스레드 수만큼 넣어야 모두 빠져나옵니다. 하나만 넣으면 나머지 바리스타는 `get()`에서 영원히 기다려 프로그램이 끝나지 않습니다.

`queue.Queue` 말고도 `queue.LifoQueue`(나중에 넣은 것부터), `queue.PriorityQueue`(작은 값부터)가 있습니다.

### ThreadPoolExecutor: 스레드를 빌려 쓰는 풀

**스레드 풀**(thread pool)은 스레드를 미리 몇 개 만들어 두고 일감을 차례로 배정하는 방식입니다. `concurrent.futures` 모듈의 `ThreadPoolExecutor`가 스레드 생성 · 배정 · 결과 수집 · 예외 전달 · 정리를 모두 해 줍니다.

```python
# pool_map.py
import time
from concurrent.futures import ThreadPoolExecutor


def fetch_stock(store):
    # 매장 서버에 재고를 물어보는 상황을 흉내 냅니다(응답까지 1초)
    time.sleep(1)
    return f"{store}: 원두 {len(store) * 3}kg"


stores = ["한빛 카페 강남점", "한빛 카페 판교점", "한빛 카페 부산점", "한빛 카페 대전점", "한빛 카페 광주점"]

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    for line in pool.map(fetch_stock, stores):  # 결과는 넣은 순서대로 나옵니다
        print(line)
print(f"걸린 시간: {time.perf_counter() - start:.1f}초")
```

```text
한빛 카페 강남점: 원두 27kg
한빛 카페 판교점: 원두 27kg
한빛 카페 부산점: 원두 27kg
한빛 카페 대전점: 원두 27kg
한빛 카페 광주점: 원두 27kg
걸린 시간: 1.0초
```

(매장 이름 길이가 모두 9글자라 원두 양이 같게 나왔습니다. 예제용 가짜 계산입니다.)

- `with ThreadPoolExecutor(...) as pool:` 블록을 나갈 때 맡긴 일이 **모두 끝날 때까지 기다린 뒤** 스레드를 정리합니다. 따로 `join()`할 필요가 없습니다.
- `pool.map(함수, 반복가능객체)`는 내장 `map`처럼 각 원소에 함수를 적용하되, 여러 스레드에서 동시에 실행합니다. **결과는 넣은 순서대로** 돌려줍니다. 앞의 일이 늦게 끝나면 뒤의 결과가 먼저 나왔어도 앞의 것을 기다립니다.
- 반환값을 그대로 받을 수 있습니다. `Thread`처럼 공유 딕셔너리를 쓸 필요가 없습니다.

### max_workers: 일꾼 수

```python
# pool_workers.py
import time
from concurrent.futures import ThreadPoolExecutor


def fetch(no):
    time.sleep(1)
    return no


for workers in (1, 2, 5):
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=workers) as pool:
        list(pool.map(fetch, range(5)))
    print(f"max_workers={workers}: {time.perf_counter() - start:.1f}초")
```

```text
max_workers=1: 5.0초
max_workers=2: 3.0초
max_workers=5: 1.0초
```

1초짜리 일 5개를 일꾼 1명은 5초, 2명은 3초(2+2+1개씩 세 번), 5명은 1초에 끝냈습니다. `max_workers`를 생략하면 `min(32, os.cpu_count() + 4)`개(3.8부터의 기본값)를 씁니다. 외부 서버에 요청할 때 일꾼을 너무 많이 두면 상대 서버에 부담을 주거나 요청 제한(rate limit)에 걸리므로, 상대가 허용하는 수준으로 정합니다.

### submit과 Future, as_completed

`map`은 "같은 함수를 여러 값에" 적용할 때 편합니다. 일감마다 함수나 인수가 다르거나, **끝나는 순서대로** 결과를 처리하고 싶으면 `submit`을 씁니다.

```python
# pool_future.py
import time
from concurrent.futures import ThreadPoolExecutor


def slow_add(a, b):
    time.sleep(1)
    return a + b


with ThreadPoolExecutor() as pool:
    future = pool.submit(slow_add, 4500, 500)
    print("제출 직후 done():", future.done())
    print("결과:", future.result())   # 끝날 때까지 기다립니다
    print("결과를 받은 뒤 done():", future.done())
```

```text
제출 직후 done(): False
결과: 5000
결과를 받은 뒤 done(): True
```

`pool.submit(함수, 인수...)`는 일을 맡기고 곧바로 **`Future`**(미래에 나올 결과의 교환권) 객체를 돌려줍니다.

| `Future` 메서드 | 뜻 |
|---|---|
| `future.result()` | 결과를 받습니다. 아직이면 끝날 때까지 기다립니다. 함수가 예외를 냈으면 **그 예외가 여기서 다시 발생**합니다. |
| `future.result(timeout=3)` | 3초 안에 안 끝나면 `TimeoutError` |
| `future.done()` | 끝났으면 `True` |
| `future.exception()` | 함수가 낸 예외 객체(없으면 `None`) |
| `future.cancel()` | 아직 시작하지 않은 일이면 취소 |

`as_completed(futures)`는 Future 묶음을 받아 **끝나는 순서대로** 하나씩 내줍니다.

```python
# pool_submit.py
import random
import time
from concurrent.futures import ThreadPoolExecutor, as_completed


def fetch_sales(store):
    seconds = random.uniform(0.2, 1.0)  # 매장마다 응답 시간이 다릅니다
    time.sleep(seconds)
    return store, seconds


stores = ["강남점", "판교점", "부산점", "대전점"]

with ThreadPoolExecutor(max_workers=4) as pool:
    futures = {pool.submit(fetch_sales, s): s for s in stores}  # Future → 매장 이름
    for future in as_completed(futures):                         # 끝난 순서대로
        store, seconds = future.result()
        print(f"{store} 응답 도착 ({seconds:.2f}초)")
```

```text
부산점 응답 도착 (0.67초)
대전점 응답 도착 (0.78초)
강남점 응답 도착 (0.85초)
판교점 응답 도착 (0.90초)
```

응답 시간이 난수라서 실행할 때마다 순서와 수치가 바뀝니다. 넣은 순서(강남 · 판교 · 부산 · 대전)와 상관없이 **빨리 끝난 것부터** 찍힌 것을 확인합니다.

`{pool.submit(...): s for s in stores}`처럼 **Future를 키, 원래 입력을 값**으로 하는 딕셔너리를 만들어 두는 것이 관용구입니다. 결과를 받을 때 "이 결과가 어느 매장 것인지"를 `futures[future]`로 찾을 수 있습니다.

| 상황 | 쓸 것 |
|---|---|
| 같은 함수, 입력 순서대로 결과 | `pool.map(f, items)` |
| 끝나는 대로 바로 처리(진행률 표시, 빠른 것부터 저장) | `submit` + `as_completed` |
| 일감마다 함수가 다름 | `submit` |
| 하나라도 실패하면 개별 처리 | `submit` + `as_completed` + `try`/`except` |

### 스레드 안의 예외 다루기

`Thread`로 직접 만든 스레드에서 예외가 나면 그 스레드만 죽고 **메인 스레드는 모릅니다**(자주 하는 실수 2에서 봅니다). `ThreadPoolExecutor`는 예외를 Future에 담아 두었다가 `result()`를 부를 때 다시 일으켜 줍니다.

```python
# pool_error.py
from concurrent.futures import ThreadPoolExecutor, as_completed

PRICES = {"아메리카노": 4500, "카페라테": 5000}


def get_price(menu):
    return PRICES[menu]   # 없는 메뉴면 KeyError


menus = ["아메리카노", "민트초코", "카페라테"]

with ThreadPoolExecutor() as pool:
    futures = {pool.submit(get_price, m): m for m in menus}
    for future in as_completed(futures):
        menu = futures[future]
        try:
            print(menu, future.result())
        except KeyError as e:
            print(menu, "→ 가격표에 없음:", e)
```

```text
카페라테 5000
민트초코 → 가격표에 없음: '민트초코'
아메리카노 4500
```

하나가 실패해도 나머지 결과를 모두 받았습니다(끝나는 순서라 출력 순서는 실행마다 다를 수 있습니다). `map`을 쓰면 실패한 지점에서 반복이 멈춥니다.

```python
# pool_map_error.py
from concurrent.futures import ThreadPoolExecutor

PRICES = {"아메리카노": 4500, "카페라테": 5000}


def get_price(menu):
    return PRICES[menu]


with ThreadPoolExecutor() as pool:
    for price in pool.map(get_price, ["아메리카노", "민트초코", "카페라테"]):
        print(price)
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\pool_map_error.py", line 12, in <module>
    for price in pool.map(get_price, ["아메리카노", "민트초코", "카페라테"]):
                 ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\concurrent\futures\_base.py", line 619, in result_iterator
    yield _result_or_cancel(fs.pop())
          ~~~~~~~~~~~~~~~~~^^^^^^^^^^
  File "C:\Python313\Lib\concurrent\futures\_base.py", line 317, in _result_or_cancel
    return fut.result(timeout)
           ~~~~~~~~~~^^^^^^^^^
  File "C:\Python313\Lib\concurrent\futures\_base.py", line 449, in result
    return self.__get_result()
           ~~~~~~~~~~~~~~~~~^^
  File "C:\Python313\Lib\concurrent\futures\_base.py", line 401, in __get_result
    raise self._exception
  File "C:\Python313\Lib\concurrent\futures\thread.py", line 59, in run
    result = self.fn(*self.args, **self.kwargs)
  File "C:\py-practice\pool_map_error.py", line 8, in get_price
    return PRICES[menu]
           ~~~~~~^^^^^^
KeyError: '민트초코'
```

(표준 라이브러리 경로 `C:\Python313\Lib\...`는 파이썬을 설치한 위치에 따라 다르게 찍힙니다.)

트레이스백을 아래에서부터 읽으면, 실제 원인은 맨 아래 `get_price`의 `PRICES[menu]`이고, 그 예외가 풀 내부(`_base.py`)를 거쳐 메인 스레드의 `for` 줄까지 올라왔다는 것을 알 수 있습니다. 첫 번째 결과 4500은 찍혔고, 실패한 두 번째에서 멈췄으므로 세 번째 결과는 받지 못했습니다.

### 언제 무엇을 쓰나요?

| 하고 싶은 것 | 도구 |
|---|---|
| I/O 작업 여러 개를 동시에 돌리고 결과 받기 | `ThreadPoolExecutor` (가장 먼저 고려) |
| 끝없이 도는 보조 작업(상태 확인) | `Thread(daemon=True)` |
| 생산자와 소비자가 계속 일감을 주고받기 | `Thread` + `queue.Queue` |
| 공유 값 고치기 | `Lock`으로 지키기(또는 공유하지 않도록 설계) |
| CPU 계산 나누기 | 스레드가 아니라 [ProcessPoolExecutor](./03-multiprocessing) |

## 자주 하는 실수

### 실수 1: `args`에 쉼표 빠뜨리기

```python
# thread_args_mistake.py
import threading


def brew(menu):
    print(menu, "완성")


t = threading.Thread(target=brew, args=("아메리카노"))  # 쉼표가 빠졌습니다
t.start()
t.join()
```

```text
Exception in thread Thread-1 (brew):
Traceback (most recent call last):
  File "C:\Python313\Lib\threading.py", line 1041, in _bootstrap_inner
    self.run()
    ~~~~~~~~^^
  File "C:\Python313\Lib\threading.py", line 992, in run
    self._target(*self._args, **self._kwargs)
    ~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: brew() takes 1 positional argument but 5 were given
```

- **원인**: `("아메리카노")`는 튜플이 아니라 괄호로 감싼 문자열입니다. `args`는 풀어서 넘기므로 문자열의 글자 5개(아 · 메 · 리 · 카 · 노)가 각각 인수가 되어 "5개를 받았다"는 오류가 났습니다.
- **해결**: 원소가 하나인 튜플은 `("아메리카노",)`처럼 끝에 쉼표를 붙입니다. 리스트 `["아메리카노"]`로 넘겨도 됩니다.

### 실수 2: 스레드 안의 예외를 놓치기

위 실수 1의 출력을 다시 보면 맨 위에 `Exception in thread Thread-1 (brew):`가 있습니다. 이 예외는 **스레드 안에서만** 났고, 메인 스레드는 아무 일 없다는 듯이 계속 실행되어 정상 종료(종료 코드 0)합니다. 로그를 보지 않으면 실패한 줄도 모릅니다.

- **원인**: `Thread`의 예외는 그 스레드에서 끝나고 `join()`으로 전달되지 않습니다.
- **해결**: 결과와 예외를 받아야 하는 일은 `ThreadPoolExecutor`로 실행하고 `future.result()`로 받습니다. `Thread`를 꼭 써야 하면 `target` 함수 안에서 `try`/`except`로 잡아 로그를 남기거나 결과 큐에 담습니다.

### 실수 3: `target`에 함수를 호출해서 넘기기

```python
# thread_call_mistake.py
import threading
import time


def brew(menu):
    time.sleep(1)
    print(menu, "완성")


start = time.perf_counter()
threads = [threading.Thread(target=brew("아메리카노")) for _ in range(3)]  # 괄호를 붙여 버렸습니다
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"{time.perf_counter() - start:.1f}초")
```

```text
아메리카노 완성
아메리카노 완성
아메리카노 완성
3.0초
```

오류는 없는데 1초가 아니라 3초가 걸렸습니다.

- **원인**: `target=brew("아메리카노")`는 스레드를 만들기 **전에 메인 스레드에서 `brew`를 실행**하고, 그 반환값 `None`을 `target`에 넘깁니다. 스레드는 아무것도 하지 않습니다.
- **해결**: `target=brew, args=("아메리카노",)`처럼 함수 이름과 인수를 따로 넘깁니다. `ThreadPoolExecutor`의 `submit(brew, "아메리카노")`도 같은 규칙입니다.

### 실수 4: 비어 있는 큐에서 `get(timeout=...)`

```python
# queue_empty.py
import queue

q = queue.Queue()
q.put("아메리카노")
print(q.get())
print(q.get(timeout=1))
```

```text
아메리카노
Traceback (most recent call last):
  File "C:\py-practice\queue_empty.py", line 7, in <module>
    print(q.get(timeout=1))
          ~~~~~^^^^^^^^^^^
  File "C:\Python313\Lib\queue.py", line 212, in get
    raise Empty
_queue.Empty
```

- **원인**: 하나만 넣고 두 번 꺼냈습니다. `timeout`을 주면 그 시간 동안 기다린 뒤 `queue.Empty`를 냅니다. `timeout`이 없었다면 영원히 기다려 프로그램이 멈췄을 것입니다.
- **해결**: 소비자가 언제 멈출지 약속합니다(보초 값 `None`을 넣거나, `except queue.Empty:`로 잡아 반복을 끝냄). 예외 이름이 `_queue.Empty`로 찍히지만 코드에서는 `queue.Empty`로 잡습니다.

## 직접 해 보기

### 문제 1 ⭐ 직원 세 명

`take_order(table, menu)` 함수가 0.5초 뒤 "1번 테이블: 아메리카노 주문 접수 (직원1)"처럼 찍게 하고, 테이블 3개의 주문을 스레드 3개(이름 `직원1`~`직원3`)로 동시에 처리하세요. 전체 시간도 찍습니다.

::: details 정답 보기
```python
# ex2_hello.py
import threading
import time


def take_order(table, menu):
    time.sleep(0.5)
    print(f"{table}번 테이블: {menu} 주문 접수 ({threading.current_thread().name})")


orders = [(1, "아메리카노"), (2, "카페라테"), (3, "녹차")]
threads = [
    threading.Thread(target=take_order, args=(table, menu), name=f"직원{table}")
    for table, menu in orders
]

start = time.perf_counter()
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"전체 {time.perf_counter() - start:.1f}초")
```

```text
2번 테이블: 카페라테 주문 접수 (직원2)
1번 테이블: 아메리카노 주문 접수 (직원1)
3번 테이블: 녹차 주문 접수 (직원3)
전체 0.5초
```

세 스레드가 동시에 0.5초를 기다렸으므로 전체 0.5초입니다. 줄 순서는 실행할 때마다 바뀔 수 있습니다.
:::

### 문제 2 ⭐⭐ 입금 경쟁 상태 고치기

전역 변수 `balance`에 스레드 3개가 각각 20만 번씩 1000원을 더합니다. 더하는 계산은 `add(amount)` 함수가 `balance + amount`를 돌려주는 방식으로 합니다. Lock을 써서 결과가 정확히 6억 원이 되게 하세요.

::: details 정답 보기
```python
# ex2_lock.py
import threading

balance = 0
lock = threading.Lock()


def add(amount):
    return balance + amount


def deposit(times):
    global balance
    for _ in range(times):
        with lock:
            balance = add(1000)


threads = [threading.Thread(target=deposit, args=(200_000,)) for _ in range(3)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"잔액: {balance:,}원 (기대: {3 * 200_000 * 1000:,}원)")
```

```text
잔액: 600,000,000원 (기대: 600,000,000원)
```

읽기(`add` 안의 `balance`)부터 쓰기(`balance = ...`)까지를 `with lock:` 안에 넣는 것이 핵심입니다. 읽기만 Lock 밖에 두면 다시 틀립니다.
:::

### 문제 3 ⭐⭐ 가격 조회를 map으로

메뉴 5개의 가격을 0.5초씩 걸리는 `lookup(menu)`로 조회해 `(메뉴, 가격)`을 돌려받고, `ThreadPoolExecutor.map`으로 동시에 실행해 딕셔너리로 모은 뒤 합계와 걸린 시간을 찍으세요.

::: details 정답 보기
```python
# ex2_map.py
import time
from concurrent.futures import ThreadPoolExecutor

PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800, "유자차": 5200, "콜드브루": 5500}


def lookup(menu):
    time.sleep(0.5)  # 가격 서버 응답 대기
    return menu, PRICES[menu]


start = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    results = dict(pool.map(lookup, PRICES))
print(results)
print(f"합계 {sum(results.values()):,}원, {time.perf_counter() - start:.1f}초")
```

```text
{'아메리카노': 4500, '카페라테': 5000, '녹차': 4800, '유자차': 5200, '콜드브루': 5500}
합계 25,000원, 0.5초
```

`(키, 값)` 튜플을 내는 반복을 `dict()`에 바로 넘기면 딕셔너리가 됩니다. `map`은 입력 순서를 지키므로 딕셔너리 순서도 입력 순서와 같습니다.
:::

### 문제 4 ⭐⭐ 실패한 매장만 따로 알리기

매장별 매출을 가져오는 `fetch_sales(store)`가 등록되지 않은 매장이면 `ValueError`를 냅니다. `submit` + `as_completed`로 실행해 성공한 매장은 매출을, 실패한 매장은 오류 메시지를 찍고, 성공한 매장의 합계를 내세요. 매장은 `강남점`(0.3초) · `판교점`(0.1초) · `부산점`(0.2초)만 등록되어 있고, 입력에는 `제주점`도 들어 있습니다.

::: details 정답 보기
```python
# ex2_ascomp.py
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

DELAY = {"강남점": 0.3, "판교점": 0.1, "부산점": 0.2}


def fetch_sales(store):
    time.sleep(DELAY.get(store, 0))
    if store not in DELAY:
        raise ValueError(f"등록되지 않은 매장: {store}")
    return int(DELAY[store] * 1_000_000)


stores = ["강남점", "판교점", "제주점", "부산점"]
total = 0
with ThreadPoolExecutor() as pool:
    futures = {pool.submit(fetch_sales, s): s for s in stores}
    for future in as_completed(futures):
        store = futures[future]
        try:
            sales = future.result()
        except ValueError as e:
            print(f"[실패] {e}")
        else:
            total += sales
            print(f"[성공] {store}: {sales:,}원")
print(f"성공한 매장 합계: {total:,}원")
```

```text
[실패] 등록되지 않은 매장: 제주점
[성공] 판교점: 100,000원
[성공] 부산점: 200,000원
[성공] 강남점: 300,000원
성공한 매장 합계: 600,000원
```

제주점은 기다리지 않고 바로 실패하므로 가장 먼저 찍히고, 나머지는 응답이 빠른 순서로 찍힙니다. `total += sales`는 메인 스레드에서만 실행되므로 Lock이 필요 없습니다. 결과를 메인 스레드로 모아서 처리하면 공유 값을 고칠 일이 없어진다는 점이 풀의 큰 장점입니다.
:::

### 문제 5 ⭐⭐⭐ 작업 큐와 결과 큐

`jobs` 큐에 가격 4개(4500, 5000, 4800, 5200)를 넣고, 소비자 스레드 3개가 꺼내서 부가세 10%를 더한 정수 가격을 `results` 큐에 넣게 하세요. 보초 값으로 스레드를 끝낸 뒤 결과를 정렬해 찍습니다.

::: details 정답 보기
```python
# ex2_queue.py
import queue
import threading

jobs = queue.Queue()
results = queue.Queue()


def worker():
    while True:
        price = jobs.get()
        if price is None:
            break
        results.put(int(price * 1.1))  # 부가세 10% 포함 가격


workers = [threading.Thread(target=worker) for _ in range(3)]
for w in workers:
    w.start()

for price in [4500, 5000, 4800, 5200]:
    jobs.put(price)
for _ in workers:
    jobs.put(None)
for w in workers:
    w.join()

out = []
while not results.empty():
    out.append(results.get())
print(sorted(out))
```

```text
[4950, 5280, 5500, 5720]
```

소비자 3개에게 보초 값 `None`을 3개 넣어 모두 빠져나오게 했습니다. 모든 스레드를 `join()`한 뒤에는 더 넣는 스레드가 없으므로 `results.empty()`로 확인하며 꺼내도 안전합니다. 처리 순서가 실행마다 다르므로 정렬해서 찍었습니다. 실무에서 금액 계산은 부동소수점 오차를 피하려고 `decimal` 모듈이나 정수(원 단위) 계산을 씁니다.
:::

## 확인 퀴즈

1. `t.start()`와 `t.join()`은 각각 무엇을 하나요?
2. `daemon=True` 스레드는 언제 끝나며, 어떤 일에 쓰면 안 되나요?
3. 경쟁 상태가 생기는 조건과, Lock으로 막을 때 임계 구역에 꼭 들어가야 하는 범위는 무엇인가요?
4. `pool.map`과 `submit` + `as_completed`의 결과 순서는 어떻게 다른가요?
5. `Thread`로 만든 스레드의 예외와 `ThreadPoolExecutor`로 실행한 함수의 예외는 메인 스레드에 어떻게 전달되나요?

::: details 정답 보기
1. `start()`는 새 스레드에서 함수 실행을 시작하고 바로 돌아옵니다. `join()`은 그 스레드가 끝날 때까지 지금 스레드를 기다리게 합니다.
2. 메인 스레드(정확히는 데몬이 아닌 모든 스레드)가 끝나면 하던 일 중간이라도 함께 끝납니다. 파일 저장 · 전송처럼 끝까지 마쳐야 하는 일에는 쓰면 안 됩니다.
3. 여러 스레드가 같은 값을 읽고 고칠 때 생깁니다. 값을 **읽는 곳부터 쓰는 곳까지** 전체를 `with lock:` 안에 넣어야 합니다.
4. `map`은 입력 순서대로, `as_completed`는 끝나는 순서대로 내줍니다.
5. `Thread`의 예외는 그 스레드 안에서 끝나고 메인 스레드로 전달되지 않습니다(`Exception in thread ...`만 찍힘). `ThreadPoolExecutor`는 예외를 Future에 담아 두었다가 `future.result()`를 부를 때(또는 `map` 결과를 꺼낼 때) 메인 스레드에서 다시 일으킵니다.
:::

## 정리

- `Thread(target=함수, args=(인수,))` → `start()` → `join()`이 기본 순서입니다. `target`에는 괄호 없이 함수 이름을, `args`에는 튜플을 넘깁니다.
- 일반 스레드가 남아 있으면 프로세스가 끝나지 않고, 데몬 스레드는 메인이 끝날 때 함께 끊깁니다.
- 여러 스레드가 같은 값을 읽고 고치면 경쟁 상태로 조용히 틀립니다. 읽기부터 쓰기까지를 `with lock:`으로 감싸고, 임계 구역은 짧게 둡니다.
- 스레드끼리 일감을 주고받을 때는 `queue.Queue`와 보초 값을 씁니다.
- 실무에서는 `ThreadPoolExecutor`가 기본입니다. `map`은 입력 순서, `submit` + `as_completed`는 끝나는 순서로 결과를 받고, 예외는 `result()`에서 다시 발생합니다.
- 스레드는 I/O 바운드용입니다. CPU 계산은 다음 레슨의 프로세스로 나눕니다.

## 다음 단계

[multiprocessing과 free-threaded 빌드](./03-multiprocessing)에서 CPU 작업을 프로세스로 나눠 실제로 빨라지는 것을 측정하고, Windows의 main 검사 함정과 GIL 없는 파이썬을 살펴봅니다.
