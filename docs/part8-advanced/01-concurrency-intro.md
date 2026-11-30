---
title: '동시성 개념: 프로세스 · 스레드 · GIL'
---

# 동시성 개념: 프로세스 · 스레드 · GIL

<LessonMeta level="고급" :minutes="45" prev="map · filter · functools · itertools로 반복 처리를 짧고 분명하게 쓰는 법을 배웠습니다." />

## 이번에 배울 것

- **동시성**(concurrency)과 **병렬성**(parallelism)이 어떻게 다른지
- **프로세스**(process)와 **스레드**(thread)가 무엇이고, 무엇을 나눠 쓰고 무엇을 따로 갖는지
- **I/O 바운드** 작업과 **CPU 바운드** 작업을 구별하는 법
- `time.perf_counter()`로 실행 시간을 정확하게 재는 법
- **GIL**(Global Interpreter Lock)이 무엇이고, 왜 CPU 작업을 스레드로 나눠도 빨라지지 않는지(직접 측정)
- 그런데도 I/O 작업은 스레드로 빨라지는 이유(직접 측정)
- 스레드 · 프로세스 · asyncio 중 무엇을 고를지 정하는 기준

이 레슨은 개념 레슨입니다. 스레드를 만드는 코드는 짧게만 쓰고, 자세한 사용법은 다음 레슨 [threading과 concurrent.futures](./02-threading)에서 다룹니다.

## 먼저 알아 둘 것

- 함수 정의와 호출([함수 만들기](../part2-flow/05-functions))
- 모듈 import([import와 모듈 만들기](../part5-modules/01-import))
- `time` 모듈을 써 본 경험이 있으면 좋습니다([표준 라이브러리 투어](../part5-modules/03-stdlib-tour)).
- 컨텍스트 매니저를 직접 만드는 법은 직접 해 보기 5번에서 씁니다([컨텍스트 매니저와 with](../part7-intermediate/03-context-manager)).

## 비유로 이해하기

한빛 카페의 주방을 떠올려 봅니다.

- **프로세스**는 **매장 하나**입니다. 매장마다 자기 주방 · 냉장고 · 금고가 따로 있습니다. 강남점 냉장고의 우유를 판교점 바리스타가 바로 꺼내 쓸 수는 없습니다. 주고받으려면 배달(프로세스 간 통신)이 필요합니다.
- **스레드**는 **한 매장 안에서 일하는 바리스타**입니다. 같은 주방과 냉장고를 함께 씁니다. 그래서 재료를 주고받기는 편하지만, 두 사람이 같은 우유 통을 동시에 집으면 부딪힙니다.
- **동시성**은 바리스타 **한 명**이 커피 머신에 에스프레소를 걸어 두고, 기다리는 동안 우유를 데우고, 그사이 주문을 받는 것입니다. 한순간에는 한 가지만 하지만, 기다리는 시간을 버리지 않으니 여러 주문이 **겹쳐서 진행**됩니다.
- **병렬성**은 바리스타 **여러 명**이 각자 다른 음료를 **정말로 같은 순간에** 만드는 것입니다.
- **GIL**은 파이썬 주방에만 있는 특별한 규칙입니다. "**주방 칼은 한 자루뿐이고, 칼을 든 사람만 재료를 손질할 수 있다**." 바리스타를 네 명 둬도 손질(파이썬 코드 실행)은 한 번에 한 사람만 합니다. 다만 커피 머신이 도는 동안(기다리는 동안)에는 칼을 내려놓으므로, 그사이 다른 사람이 칼을 들 수 있습니다.

이 비유 하나로 이 레슨의 결론이 거의 다 나옵니다. 칼질(계산)이 대부분인 일은 사람을 늘려도 빨라지지 않고, 기다림이 대부분인 일은 사람을 늘리면 빨라집니다.

## 개념 설명

### 동시성과 병렬성

두 단어는 자주 섞어 쓰지만 뜻이 다릅니다.

| 구분 | 동시성(concurrency) | 병렬성(parallelism) |
|---|---|---|
| 뜻 | 여러 작업이 **겹치는 기간에 진행 중**인 상태 | 여러 작업이 **같은 순간에 실제로 실행**되는 상태 |
| 필요한 것 | 작업을 번갈아 돌리는 방법 | CPU 코어 여러 개 |
| 카페 비유 | 바리스타 한 명이 여러 주문을 번갈아 처리 | 바리스타 여러 명이 각자 처리 |
| 효과가 큰 작업 | 기다림이 많은 작업(I/O 바운드) | 계산이 많은 작업(CPU 바운드) |
| 파이썬 도구 | 스레드, asyncio | 프로세스(multiprocessing), free-threaded 빌드의 스레드 |

시간 축으로 그려 보면 차이가 분명해집니다.

```mermaid
flowchart LR
  subgraph con["동시성: 코어 1개가 번갈아 실행"]
    c1["A 작업"] --> c2["B 작업"] --> c3["A 작업"] --> c4["B 작업"]
  end
  subgraph par["병렬성: 코어 2개가 같은 순간에 실행"]
    p1["코어1: A 작업 → A 작업"]
    p2["코어2: B 작업 → B 작업"]
  end
```

위쪽은 코어 하나가 A와 B를 잘게 번갈아 실행합니다. 사람 눈에는 둘 다 진행 중인 것처럼 보이지만, 어느 한순간을 잘라 보면 하나만 실행 중입니다. 아래쪽은 코어 두 개가 A와 B를 정말 같은 시간에 실행합니다. 병렬성은 동시성의 한 형태이지만, 동시성이 있다고 병렬성이 있는 것은 아닙니다.

### 프로세스: 따로 사는 프로그램

**프로세스**(process)는 실행 중인 프로그램 하나입니다. `python hello.py`를 실행하면 운영체제가 프로세스를 하나 만들고, 그 안에 파이썬 인터프리터를 올립니다. 프로세스마다 다음을 따로 갖습니다.

- **메모리 공간**: 변수 · 리스트 · 딕셔너리가 사는 곳. 다른 프로세스는 이곳을 직접 볼 수 없습니다.
- **PID**(Process ID): 운영체제가 붙인 번호
- 열린 파일 목록, 환경 변수 등

따로 살기 때문에 안전합니다. 한 프로세스가 오류로 죽어도 다른 프로세스는 멀쩡합니다. 대신 데이터를 주고받으려면 **직렬화**(serialization, 객체를 바이트로 바꿔 보내는 것)를 거쳐야 하므로 비용이 듭니다. 프로세스를 새로 띄우는 것 자체도 수십~수백 밀리초가 걸리는 무거운 일입니다.

### 스레드: 같은 집에 사는 일꾼

**스레드**(thread)는 프로세스 안에서 코드를 실행하는 **실행 흐름** 하나입니다. 모든 프로세스는 처음에 스레드 하나(**메인 스레드**)를 갖고 시작하고, 필요하면 스레드를 더 만듭니다.

- 같은 프로세스의 스레드들은 **메모리를 함께 씁니다**. 전역 변수 · 리스트를 서로 바로 읽고 고칠 수 있습니다.
- 스레드마다 따로 갖는 것은 "지금 어느 줄을 실행 중인지"와 함수 호출 기록(스택), 지역 변수 정도입니다.
- 만드는 비용이 프로세스보다 훨씬 쌉니다.

함께 쓰기 때문에 편하지만, 두 스레드가 같은 값을 동시에 고치면 값이 엉키는 **경쟁 상태**(race condition)가 생길 수 있습니다. 이것은 다음 레슨에서 직접 재현합니다.

```mermaid
flowchart TB
  subgraph p1["프로세스 A (PID 1001)"]
    m1["메모리: 전역 변수 · 객체"]
    t1["메인 스레드"]
    t2["스레드 2"]
    t3["스레드 3"]
    t1 --> m1
    t2 --> m1
    t3 --> m1
  end
  subgraph p2["프로세스 B (PID 1002)"]
    m2["메모리: 따로 있음"]
    t4["메인 스레드"]
    t4 --> m2
  end
  p1 -.->|"파이프 · 큐로만 주고받음"| p2
```

프로세스 A 안의 세 스레드는 같은 메모리를 가리킵니다. 프로세스 B는 자기 메모리를 따로 갖고, A와는 파이프나 큐 같은 통로로만 데이터를 주고받습니다.

### 내 프로그램의 프로세스와 스레드 확인하기

```python
# who_am_i.py
import os
import threading

print("CPU 코어(논리) 수:", os.cpu_count())
print("이 프로세스 번호(PID):", os.getpid())
print("지금 스레드 이름:", threading.current_thread().name)
print("살아 있는 스레드 수:", threading.active_count())
```

```text
CPU 코어(논리) 수: 12
이 프로세스 번호(PID): 42464
지금 스레드 이름: MainThread
살아 있는 스레드 수: 1
```

- `os.cpu_count()`: 운영체제가 보는 **논리 코어** 수입니다. 하이퍼스레딩(코어 하나를 둘처럼 쓰는 기술)이 켜진 CPU는 물리 코어의 두 배로 나옵니다. 이 값은 PC마다 다릅니다.
- `os.getpid()`: 실행할 때마다 다른 번호가 나옵니다.
- 아무 스레드도 만들지 않았으므로 메인 스레드(`MainThread`) 하나뿐입니다.

### I/O 바운드와 CPU 바운드

프로그램이 시간을 어디에 쓰는지에 따라 두 종류로 나눕니다.

| 구분 | I/O 바운드 | CPU 바운드 |
|---|---|---|
| 시간을 쓰는 곳 | 바깥의 응답을 **기다리는** 시간 | CPU가 **계산하는** 시간 |
| 예 | 웹 API 호출, DB 조회, 파일 다운로드, 영수증 프린터 응답 대기 | 큰 수 계산, 이미지 크기 변환, 압축, 대량 데이터 집계 |
| 실행 중 CPU 사용률 | 낮음(대부분 놀고 있음) | 높음(코어 하나를 100% 가까이 씀) |
| 빨라지는 방법 | 기다리는 동안 다른 일을 시킴(스레드 · asyncio) | 코어 여러 개에 나눔(프로세스) |

I/O는 Input/Output(입출력)의 줄임말입니다. "바운드(bound)"는 "~에 묶였다"는 뜻으로, 속도를 결정하는 병목이 어디에 있는지를 말합니다.

내 작업이 어느 쪽인지 모르겠으면 실행하는 동안 작업 관리자(Windows: `Ctrl+Shift+Esc` → 성능 탭, macOS: 활성 상태 보기)에서 CPU 사용률을 봅니다. 프로그램이 오래 도는데 CPU가 거의 놀고 있으면 I/O 바운드, 코어 하나가 꽉 차 있으면 CPU 바운드입니다.

### 실행 시간 재기: time.perf_counter

속도를 비교하려면 먼저 정확하게 재야 합니다. 시간을 재는 함수는 `time.time()`과 `time.perf_counter()` 두 가지가 많이 쓰입니다.

```python
# perf_vs_time.py
import time

print("time.time()        :", time.time())
print("time.perf_counter():", time.perf_counter())
```

```text
time.time()        : 1796026293.814977
time.perf_counter(): 268290.2591747
```

두 값 모두 실행할 때마다 달라집니다.

- `time.time()`은 1970-01-01부터 지난 초, 곧 **벽시계 시각**입니다. 사용자가 시계를 바꾸거나 인터넷 시간 동기화가 일어나면 값이 앞뒤로 튈 수 있습니다.
- `time.perf_counter()`는 **기준점이 정해지지 않은 고정밀 스톱워치**입니다. 값 하나만으로는 의미가 없고, **두 번 잰 값의 차이**만 의미가 있습니다. 시계를 바꿔도 거꾸로 가지 않습니다.

그래서 "얼마나 걸렸나"를 잴 때는 `perf_counter()`를 씁니다. 모양은 항상 같습니다.

```python
import time

start = time.perf_counter()
# ... 재고 싶은 코드 ...
elapsed = time.perf_counter() - start
print(f"{elapsed:.2f}초")
```

::: tip 측정할 때 지킬 것
- 같은 측정을 **여러 번** 해 봅니다. 백신 검사, 브라우저, 다른 프로그램 때문에 한 번 잰 값은 크게 흔들립니다.
- 노트북은 전원을 연결하고 잽니다. 배터리 모드에서는 CPU 속도가 낮아집니다.
- 수치 자체보다 **비교**(몇 배인지, 줄었는지)를 봅니다. 이 위키의 수치도 필자 PC에서 잰 한 예일 뿐이며, 여러분 PC에서는 다르게 나옵니다.
:::

정밀한 측정 도구(`timeit`, 프로파일러)는 [성능: 측정 · 프로파일링 · 개선](../part11-master/02-performance)에서 다룹니다.

### 측정 1: 기다리는 작업은 스레드로 빨라집니다

네트워크에서 파일 네 개를 받는 상황을 `time.sleep(1)`로 흉내 냅니다. `time.sleep`은 "아무것도 하지 않고 기다리기"이므로 I/O 대기와 성격이 같습니다.

```python
# io_threads.py
import threading
import time


def download(name):
    # 네트워크 응답을 기다리는 상황을 time.sleep(1)로 흉내 냅니다
    time.sleep(1)


names = ["메뉴.json", "재고.json", "매출.json", "회원.json"]

start = time.perf_counter()
for name in names:
    download(name)
print(f"차례대로: {time.perf_counter() - start:.2f}초")

start = time.perf_counter()
threads = [threading.Thread(target=download, args=(n,)) for n in names]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"스레드 4개: {time.perf_counter() - start:.2f}초")
```

```text
차례대로: 4.05초
스레드 4개: 1.02초
```

- 차례대로 받으면 1초 × 4 = 약 4초입니다.
- 스레드 4개가 **동시에 기다리면** 약 1초에 끝납니다. 네 배 가까이 빨라졌습니다.

`threading.Thread(target=함수, args=(인수,))`는 "이 함수를 새 스레드에서 실행할 준비"를 하고, `start()`가 실제로 실행을 시작하며, `join()`은 그 스레드가 끝날 때까지 기다립니다. 자세한 것은 다음 레슨에서 배웁니다.

### 측정 2: 계산 작업은 스레드로 빨라지지 않습니다

이번에는 숫자를 하나씩 줄이기만 하는 순수 계산 작업입니다. 같은 양의 일을 한 스레드로 할 때와, 네 스레드가 4분의 1씩 나눠 할 때를 비교합니다.

```python
# cpu_threads.py
import threading
import time


def count_down(n):
    # 숫자를 하나씩 줄이기만 하는 순수 계산(CPU 바운드) 작업
    while n > 0:
        n -= 1


N = 20_000_000

# 1) 한 스레드로 전부 처리
start = time.perf_counter()
count_down(N)
print(f"스레드 1개: {time.perf_counter() - start:.2f}초")

# 2) 같은 양을 스레드 4개가 나눠서 처리
start = time.perf_counter()
threads = [threading.Thread(target=count_down, args=(N // 4,)) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"스레드 4개: {time.perf_counter() - start:.2f}초")
```

필자 PC(논리 코어 12개, Python 3.13.3 일반 빌드)에서 세 번 실행한 결과입니다.

```text
스레드 1개: 2.18초
스레드 4개: 2.41초
```

```text
스레드 1개: 3.41초
스레드 4개: 2.64초
```

```text
스레드 1개: 2.77초
스레드 4개: 2.61초
```

코어가 12개나 있는데도 네 스레드로 나눈 쪽이 네 배 빨라지기는커녕 **거의 같거나 오히려 느린** 때도 있습니다. 회차마다 수치가 1초 가까이 흔들리는 것은 측정하는 동안 PC에서 돌던 다른 프로그램 때문입니다. 여러분 PC에서는 수치가 다르게 나오지만, "스레드 4개가 1개보다 뚜렷하게 빨라지지 않는다"는 경향은 일반 빌드 파이썬이라면 같게 나옵니다.

이 차이를 만드는 것이 바로 GIL입니다.

### GIL: 파이썬 코드는 한 번에 한 스레드만

**GIL**(Global Interpreter Lock, 전역 인터프리터 잠금)은 CPython(python.org에서 받는 표준 파이썬)에 들어 있는 자물쇠입니다. 규칙은 하나입니다.

> 한 프로세스 안에서 **파이썬 바이트코드를 실행할 수 있는 스레드는 한순간에 하나뿐**이다.

바이트코드(bytecode)는 파이썬이 소스 코드를 실행하기 쉽게 바꿔 둔 중간 명령입니다. 스레드가 파이썬 코드를 실행하려면 먼저 GIL을 잡아야 하고, 일정 시간(기본 5밀리초)마다 또는 기다리는 작업을 만나면 GIL을 내려놓아 다른 스레드에게 넘깁니다.

```mermaid
sequenceDiagram
  participant T1 as 스레드 1
  participant G as GIL
  participant T2 as 스레드 2
  T1->>G: GIL 잡기
  Note over T1: 파이썬 코드 실행
  T1->>G: 5ms 지남, 내려놓기
  T2->>G: GIL 잡기
  Note over T2: 파이썬 코드 실행
  T2->>G: sleep · 네트워크 대기, 내려놓기
  T1->>G: GIL 잡기
  Note over T1,T2: 스레드 2는 GIL 없이 응답을 기다림
```

스레드 1과 2는 GIL을 주고받으며 번갈아 실행합니다. 계산만 하는 스레드는 GIL이 있어야 일할 수 있으므로 넷이 있어도 한 명씩 차례로 일합니다. 거기에 GIL을 주고받는 비용까지 더해져 측정 2처럼 오히려 느려지기도 합니다.

반대로 `time.sleep`, 파일 읽기, 소켓(네트워크) 통신처럼 **기다리는 동작은 GIL을 내려놓고** 기다립니다. 기다리는 동안에는 파이썬 코드를 실행하지 않으니 GIL이 필요 없기 때문입니다. 그래서 측정 1처럼 네 스레드가 동시에 기다릴 수 있었습니다.

**GIL은 왜 있을까요?** CPython은 객체마다 "몇 군데에서 이 객체를 쓰고 있는지"를 세는 **참조 카운트**로 메모리를 관리합니다. 여러 스레드가 이 숫자를 동시에 고치면 값이 엉켜 메모리가 망가집니다. 객체마다 자물쇠를 다는 대신 인터프리터 전체에 큰 자물쇠 하나를 둔 것이 GIL입니다. 덕분에 단일 스레드 프로그램이 빠르고, C로 만든 확장 모듈을 쓰기 쉬웠습니다. 그 대가가 "CPU 작업은 스레드로 병렬화되지 않는다"입니다.

::: info GIL을 피해 가는 경우
- **numpy · pandas 같은 C 확장 모듈**은 무거운 계산을 C 코드에서 하는 동안 GIL을 내려놓는 경우가 많습니다. 이런 라이브러리 함수는 스레드로 나눠도 빨라질 수 있습니다.
- `hashlib`(해시 계산), `zlib`(압축)도 큰 데이터를 처리할 때 GIL을 내려놓습니다.
- **free-threaded 빌드**는 GIL 자체를 끈 파이썬입니다. 3.13에서 실험적으로 나왔고, 3.14부터 공식 지원 단계가 되었습니다. [multiprocessing과 free-threaded 빌드](./03-multiprocessing)에서 자세히 다룹니다.
:::

### 지금 쓰는 파이썬의 GIL 상태 확인하기

```python
# gil_check.py
import sys
import sysconfig

print("버전:", sys.version)
print("free-threaded 빌드인가:", bool(sysconfig.get_config_var("Py_GIL_DISABLED")))
print("GIL이 켜져 있는가:", sys._is_gil_enabled())
```

```text
버전: 3.13.3 (tags/v3.13.3:6280bb5, Apr  8 2025, 14:47:33) [MSC v.1943 64 bit (AMD64)]
free-threaded 빌드인가: False
GIL이 켜져 있는가: True
```

- `sysconfig.get_config_var("Py_GIL_DISABLED")`: free-threaded로 빌드된 파이썬이면 `1`, 일반 빌드면 `0`(또는 `None`)입니다.
- `sys._is_gil_enabled()`: **지금 실행 중에** GIL이 켜져 있는지 알려 줍니다. 3.13에서 추가되었습니다. 이름이 밑줄로 시작하는 것은 "내부용에 가까운 함수"라는 표시입니다. 3.12 이하에는 이 함수가 없어서 `AttributeError`가 납니다.

python.org에서 받은 일반 설치판은 위처럼 `False` / `True`가 나옵니다.

### 세 가지 도구 한눈에 보기

파이썬이 제공하는 동시 실행 도구를 정리하면 이렇습니다.

| 도구 | 실행 단위 | 병렬 실행 | 잘 맞는 작업 | 주의할 점 | 배우는 곳 |
|---|---|---|---|---|---|
| `threading`, `ThreadPoolExecutor` | 스레드 | GIL 때문에 파이썬 코드는 안 됨 | I/O 바운드(기존 동기 코드 그대로) | 경쟁 상태, Lock 필요 | [02 레슨](./02-threading) |
| `multiprocessing`, `ProcessPoolExecutor` | 프로세스 | 됨(코어마다 파이썬이 하나씩) | CPU 바운드 | 시작 비용, 데이터 직렬화, Windows main 검사 | [03 레슨](./03-multiprocessing) |
| `asyncio` | 코루틴(한 스레드 안) | 안 됨 | I/O 바운드, 연결 수가 아주 많을 때 | async 지원 라이브러리 필요, 블로킹 함정 | [04](./04-asyncio-basics) · [05 레슨](./05-asyncio-practice) |

**코루틴**(coroutine)은 중간에 멈췄다가 이어서 실행할 수 있는 함수입니다. 04 레슨에서 자세히 배웁니다.

```mermaid
flowchart TD
  start["느린 작업이 있다"] --> measure["perf_counter로 재고<br/>CPU 사용률을 본다"]
  measure --> q{"CPU가 놀고 있나?"}
  q -->|"예: 기다림이 대부분"| io["I/O 바운드"]
  q -->|"아니오: 코어 하나가 꽉 참"| cpu["CPU 바운드"]
  io --> a1["스레드 풀 또는 asyncio"]
  cpu --> a2["프로세스 풀"]
  cpu --> a3["알고리즘 개선 · numpy 먼저 검토"]
```

느린 작업을 만나면 먼저 재고, CPU 사용률을 보고, 성격에 맞는 도구를 고릅니다. CPU 바운드라면 병렬화보다 **알고리즘을 바꾸거나 numpy 같은 라이브러리를 쓰는 것**이 훨씬 큰 효과를 내는 경우가 많으니 함께 검토합니다.

## 자주 하는 실수

### 실수 1: CPU 작업을 스레드로 나누면 빨라질 거라고 기대하기

```python
# 숫자 계산을 스레드 4개로 나눔
threads = [threading.Thread(target=count_down, args=(N // 4,)) for _ in range(4)]
```

```text
스레드 1개: 2.18초
스레드 4개: 2.41초
```

- **원인**: GIL 때문에 파이썬 코드는 한순간에 한 스레드만 실행합니다. 일을 나눠도 차례로 처리하는 것과 같고, GIL을 주고받는 비용이 더해집니다.
- **해결**: CPU 바운드 작업은 `ProcessPoolExecutor`(03 레슨)로 프로세스에 나눕니다. 그 전에 알고리즘이나 라이브러리로 계산량 자체를 줄일 수 있는지 먼저 봅니다.

### 실수 2: `time.time()`으로 짧은 시간을 재기

```python
start = time.time()
# ... 짧은 코드 ...
print(time.time() - start)
```

- **원인**: `time.time()`은 벽시계라서 시간 동기화가 일어나면 값이 튈 수 있고, 운영체제에 따라 짧은 구간을 재는 정밀도도 낮습니다. 드물게 음수 경과 시간이 찍히기도 합니다.
- **해결**: 경과 시간은 항상 `time.perf_counter()`의 차이로 잽니다. "지금 몇 시인가"가 필요할 때만 `time.time()`이나 `datetime.now()`를 씁니다.

### 실수 3: 한 번 잰 숫자로 결론 내기

같은 `cpu_threads.py`를 세 번 실행했더니 "스레드 1개"가 2.18초, 3.41초, 2.77초로 나왔습니다.

- **원인**: 측정하는 동안 다른 프로그램이 CPU를 쓰거나, CPU 클럭이 바뀌면 값이 흔들립니다.
- **해결**: 여러 번 재서 경향을 봅니다. 차이가 작으면(10~20%) "차이가 없다"고 보는 편이 안전합니다. 정밀하게 비교하려면 `timeit` 모듈을 씁니다.

### 실수 4: 3.12 이하에서 `sys._is_gil_enabled()` 부르기

```python
import sys
print(sys._is_gil_enabled())
```

3.12 이하에서 실행하면 "`sys` 모듈에 `_is_gil_enabled`라는 속성이 없다"는 `AttributeError`가 납니다. 이 위키는 3.13에서 실행하므로 이 오류는 직접 재현하지 않았습니다.

- **원인**: 이 함수는 3.13에서 추가되었습니다.
- **해결**: 여러 버전에서 돌 코드라면 `getattr(sys, "_is_gil_enabled", lambda: True)()`처럼 "없으면 GIL이 켜져 있다고 본다"는 기본값을 둡니다.

## 직접 해 보기

### 문제 1 ⭐ 작업 분류하기

다음 작업이 I/O 바운드인지 CPU 바운드인지 적어 보세요.

1. 매장 20곳의 매출 API를 호출해 결과를 모으기
2. 사진 1만 장의 크기를 줄여 저장하기
3. 1억까지의 소수(prime) 개수 세기
4. 웹 페이지 100개를 내려받아 저장하기
5. 대용량 CSV를 읽어 메뉴별 합계 내기(파일은 SSD에 있고 계산이 복잡함)

::: details 정답 보기
1. I/O 바운드: 대부분 API 응답을 기다립니다.
2. CPU 바운드에 가깝습니다: 이미지 디코딩 · 크기 변환 계산이 대부분입니다(디스크 읽기 · 쓰기도 일부 있음).
3. CPU 바운드: 순수 계산입니다.
4. I/O 바운드: 네트워크 응답을 기다립니다.
5. 섞여 있습니다. SSD는 빠르므로 계산이 복잡하면 CPU 바운드 쪽입니다. 확신이 없으면 실행하면서 CPU 사용률을 봅니다.
:::

### 문제 2 ⭐ 내 PC 정보 찍기

`os.cpu_count()`, `os.getpid()`, `threading.current_thread().name`을 찍는 프로그램을 만들고 두 번 실행해, 바뀌는 값과 바뀌지 않는 값을 구별해 보세요.

::: details 정답 보기
본문의 `who_am_i.py`를 그대로 두 번 실행합니다.

```text
CPU 코어(논리) 수: 12
이 프로세스 번호(PID): 42464
지금 스레드 이름: MainThread
살아 있는 스레드 수: 1
```

코어 수와 스레드 이름은 그대로이고, PID는 실행할 때마다 바뀝니다(코어 수는 PC마다 다릅니다). 프로그램을 실행할 때마다 운영체제가 새 프로세스를 만들기 때문입니다.
:::

### 문제 3 ⭐⭐ 기다리는 작업 측정하기

영수증 프린터 응답을 0.5초 기다리는 `wait_receipt(no)` 함수를 만들고, 6번을 차례대로 실행할 때와 스레드 6개로 실행할 때의 시간을 `perf_counter`로 재어 비교하세요.

::: details 정답 보기
```python
# ex1_sleep.py
import threading
import time


def wait_receipt(no):
    time.sleep(0.5)  # 영수증 프린터 응답 대기


start = time.perf_counter()
for no in range(6):
    wait_receipt(no)
print(f"차례대로: {time.perf_counter() - start:.2f}초")

start = time.perf_counter()
threads = [threading.Thread(target=wait_receipt, args=(no,)) for no in range(6)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"스레드 6개: {time.perf_counter() - start:.2f}초")
```

```text
차례대로: 3.00초
스레드 6개: 0.51초
```

0.5초 × 6 = 3초가 0.5초로 줄었습니다. 기다리는 동안 GIL을 내려놓으므로 여섯 스레드가 함께 기다립니다. 수치는 실행할 때마다 조금씩 다릅니다.
:::

### 문제 4 ⭐⭐ 계산 작업 측정하기

`range(start, stop)`의 제곱합을 구하는 `sum_squares(start, stop)`를 만들고, 0부터 1천만까지를 한 스레드로 계산할 때와 두 스레드가 반씩 나눠 계산할 때의 시간을 비교하세요.

::: details 정답 보기
```python
# ex1_cpu.py
import threading
import time


def sum_squares(start, stop):
    total = 0
    for i in range(start, stop):
        total += i * i
    return total


N = 10_000_000

start = time.perf_counter()
sum_squares(0, N)
print(f"스레드 1개: {time.perf_counter() - start:.2f}초")

start = time.perf_counter()
half = N // 2
t1 = threading.Thread(target=sum_squares, args=(0, half))
t2 = threading.Thread(target=sum_squares, args=(half, N))
t1.start()
t2.start()
t1.join()
t2.join()
print(f"스레드 2개: {time.perf_counter() - start:.2f}초")
```

```text
스레드 1개: 0.35초
스레드 2개: 0.38초
```

두 스레드로 나눠도 빨라지지 않았습니다. GIL 때문에 계산은 한 번에 한 스레드만 합니다. 수치는 PC마다 다릅니다. 참고로 스레드에서 실행한 함수의 반환값(`total`)은 이 코드에서 버려집니다. 결과를 받는 방법은 다음 레슨에서 배웁니다.
:::

### 문제 5 ⭐⭐⭐ 시간 재는 컨텍스트 매니저

`with timer("이름"):` 블록 안의 코드가 걸린 시간을 `perf_counter`로 재서 "이름: 0.123초"처럼 찍는 컨텍스트 매니저를 `contextlib.contextmanager`로 만드세요. 블록 안에서 예외가 나도 시간은 찍혀야 합니다.

::: details 정답 보기
```python
# ex1_timer.py
import time
from contextlib import contextmanager


@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.3f}초")


with timer("sleep 0.3초"):
    time.sleep(0.3)

with timer("1천만까지 더하기"):
    sum(range(10_000_000))
```

```text
sleep 0.3초: 0.300초
1천만까지 더하기: 0.083초
```

`try: yield finally:` 구조이므로 블록에서 예외가 나도 `finally`가 실행되어 시간이 찍힙니다. 이 `timer`는 다음 레슨들에서 측정할 때 그대로 가져다 써도 됩니다. 수치는 실행할 때마다 다릅니다.
:::

## 확인 퀴즈

1. 동시성과 병렬성 중 CPU 코어가 여러 개 있어야만 가능한 것은 무엇인가요?
2. 같은 프로세스의 스레드끼리 함께 쓰는 것과, 프로세스끼리 따로 갖는 것을 하나씩 말해 보세요.
3. 일반 빌드 CPython에서 CPU 작업을 스레드 4개로 나눠도 빨라지지 않는 이유는 무엇인가요?
4. 그런데 `time.sleep(1)` 네 번은 스레드 4개로 나누면 약 1초에 끝납니다. 왜 그런가요?
5. 경과 시간을 잴 때 `time.time()`보다 `time.perf_counter()`를 쓰는 이유는 무엇인가요?

::: details 정답 보기
1. 병렬성입니다. 동시성은 코어 하나로도 번갈아 실행해서 만들 수 있습니다.
2. 스레드끼리는 메모리(전역 변수 · 객체)를 함께 씁니다. 프로세스는 메모리 공간과 PID를 따로 갖습니다.
3. GIL 때문에 한 프로세스 안에서 파이썬 바이트코드를 실행하는 스레드는 한순간에 하나뿐이기 때문입니다.
4. `time.sleep`처럼 기다리는 동작은 GIL을 내려놓고 기다리므로, 여러 스레드가 동시에 기다릴 수 있기 때문입니다.
5. `perf_counter()`는 시계 변경에 영향받지 않고 거꾸로 가지 않는 고정밀 스톱워치이기 때문입니다. `time.time()`은 벽시계라서 시간 동기화 때 값이 튈 수 있습니다.
:::

## 정리

- **동시성**은 여러 작업이 겹쳐 진행되는 것, **병렬성**은 같은 순간에 실제로 실행되는 것입니다.
- **프로세스**는 메모리를 따로 갖는 실행 중인 프로그램, **스레드**는 프로세스 안에서 메모리를 함께 쓰는 실행 흐름입니다.
- **I/O 바운드**는 기다림이 병목, **CPU 바운드**는 계산이 병목입니다. CPU 사용률로 구별합니다.
- 경과 시간은 `time.perf_counter()`의 차이로 재고, 여러 번 재서 경향을 봅니다. 수치는 PC마다 다릅니다.
- **GIL** 때문에 일반 빌드에서는 파이썬 코드를 한 번에 한 스레드만 실행합니다. CPU 작업은 스레드로 빨라지지 않고, I/O 작업은 빨라집니다.
- I/O 바운드는 스레드나 asyncio, CPU 바운드는 프로세스가 기본 선택입니다.

## 다음 단계

[threading과 concurrent.futures](./02-threading)에서 스레드를 직접 만들고, 기다리고, 결과를 모으고, 경쟁 상태를 재현한 뒤 Lock으로 고쳐 봅니다.
