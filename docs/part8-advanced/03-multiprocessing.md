---
title: multiprocessing과 free-threaded 빌드
---

# multiprocessing과 free-threaded 빌드

<LessonMeta level="고급" :minutes="45" prev="Thread · join · Lock · queue와 ThreadPoolExecutor로 I/O 작업을 동시에 처리하고 경쟁 상태를 고쳤습니다." />

## 이번에 배울 것

- `multiprocessing.Process`로 자식 프로세스를 만들고 PID 확인하기
- 프로세스는 메모리를 **함께 쓰지 않는다**는 것을 눈으로 확인하기
- `ProcessPoolExecutor`로 CPU 작업을 나눠 **실제로 빨라지는 것**을 측정하기
- Windows에서 `if __name__ == "__main__":`이 **꼭 필요한 이유**와 빠뜨렸을 때의 실제 오류
- 프로세스로 넘기는 데이터는 **pickle**로 직렬화된다는 것, 그래서 `lambda`를 넘길 수 없다는 것
- 작은 일을 너무 잘게 나누면 오히려 느려지는 이유와 `chunksize`
- `multiprocessing.Queue`로 프로세스끼리 결과 주고받기
- **free-threaded 빌드**: 3.13 실험적 도입(PEP 703), 3.14 공식 지원(PEP 779), 3.15의 현재 상태, `python3.13t`, `sys._is_gil_enabled()`

## 먼저 알아 둘 것

- 프로세스 · 스레드 · GIL([동시성 개념](./01-concurrency-intro))
- `ThreadPoolExecutor`의 `map` · `submit` · `as_completed`([threading과 concurrent.futures](./02-threading)). `ProcessPoolExecutor`는 사용법이 거의 같습니다.
- `if __name__ == "__main__":`이 무엇인지([실행 진입점(main 검사)과 패키지 구조](../part5-modules/02-main-package))

이 레슨의 실행 결과는 **Windows 11, Python 3.13.3, 논리 코어 12개** PC에서 얻었습니다. 시간 수치와 PID는 PC와 실행 회차마다 다릅니다.

## 비유로 이해하기

01 레슨의 비유를 이어 갑니다. 파이썬 주방에는 칼(GIL)이 한 자루뿐이라 바리스타(스레드)를 늘려도 손질은 한 명씩 했습니다.

**multiprocessing**은 **매장을 하나 더 여는 것**입니다. 새 매장에는 자기 주방과 자기 칼이 따로 있으니, 매장 네 곳은 정말로 동시에 손질할 수 있습니다. 대신 대가가 있습니다.

- 매장을 여는 데 시간이 걸립니다(프로세스 시작 비용).
- 본점 냉장고의 재료를 분점이 바로 꺼내 쓸 수 없어서, **포장해서 배달**해야 합니다. 이 포장이 **pickle**(직렬화)입니다. 포장할 수 없는 물건(이름 없는 `lambda` 함수 등)은 보낼 수 없습니다.
- 양파 한 개 손질을 맡기려고 분점에 배달하면, 배달 시간이 손질 시간보다 깁니다. 일은 **큼직하게 묶어서** 보내야 합니다(`chunksize`).

**free-threaded 빌드**는 아예 **칼을 여러 자루 둔 주방**입니다. 매장을 따로 열지 않아도 바리스타 여럿이 동시에 손질할 수 있습니다. 대신 칼이 여러 자루라 부딪히지 않도록 주방 규칙이 더 꼼꼼해져야 합니다.

## 개념 설명

### Process: 자식 프로세스 만들기

`multiprocessing.Process`는 `threading.Thread`와 모양이 같습니다. `target` · `args` · `start()` · `join()`을 그대로 씁니다.

```python
# proc_basic.py
import multiprocessing
import os


def bake(bread):
    print(f"{bread} 굽는 중 (PID {os.getpid()}, 부모 PID {os.getppid()})")


if __name__ == "__main__":
    print(f"메인 프로세스 PID {os.getpid()}")
    procs = [multiprocessing.Process(target=bake, args=(b,)) for b in ["식빵", "크루아상"]]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    print("모든 빵 완성, 종료 코드:", [p.exitcode for p in procs])
```

```text
식빵 굽는 중 (PID 31812, 부모 PID 26600)
크루아상 굽는 중 (PID 45052, 부모 PID 26600)
메인 프로세스 PID 26600
모든 빵 완성, 종료 코드: [0, 0]
```

- 자식 프로세스마다 **PID가 다르고**, 부모 PID(`os.getppid()`)는 메인 프로세스의 PID와 같습니다. PID 값은 실행할 때마다 바뀝니다.
- "메인 프로세스 PID" 줄이 자식들보다 늦게 찍혔습니다. 여러 프로세스가 같은 터미널에 출력하면 출력 버퍼(화면에 내보내기 전에 모아 두는 곳)를 비우는 시점이 제각각이라 순서가 섞일 수 있습니다. 실행마다 순서가 달라질 수 있습니다.
- `p.exitcode`는 자식 프로세스의 종료 코드입니다. 0이면 정상 종료, 자식에서 예외가 나서 죽으면 1입니다.
- 실행 코드가 모두 `if __name__ == "__main__":` 아래에 있습니다. 이것이 왜 필수인지는 곧 봅니다.

### 프로세스는 메모리를 함께 쓰지 않습니다

같은 함수를 자식 프로세스와 스레드에서 각각 실행해, 전역 리스트가 어떻게 되는지 봅니다.

```python
# proc_memory.py
import multiprocessing
import threading

sales = []  # 전역 리스트


def add_sale():
    sales.append(4500)
    print("함수 안에서 본 sales:", sales)


if __name__ == "__main__":
    p = multiprocessing.Process(target=add_sale)
    p.start()
    p.join()
    print("프로세스 실행 후 메인의 sales:", sales)

    t = threading.Thread(target=add_sale)
    t.start()
    t.join()
    print("스레드 실행 후 메인의 sales  :", sales)
```

```text
함수 안에서 본 sales: [4500]
프로세스 실행 후 메인의 sales: []
함수 안에서 본 sales: [4500]
스레드 실행 후 메인의 sales  : [4500]
```

- 자식 프로세스 안에서는 `[4500]`이 되었지만, 메인 프로세스의 `sales`는 여전히 `[]`입니다. 자식은 **자기 메모리에 있는 복사본**을 고쳤을 뿐입니다.
- 스레드는 같은 메모리를 쓰므로 메인의 `sales`가 바로 바뀌었습니다.

그래서 프로세스에서 결과를 받으려면 **반환값**(`ProcessPoolExecutor`)이나 **큐 · 파이프**(`multiprocessing.Queue`)로 명시적으로 보내 받아야 합니다. 반대로 말하면, 프로세스끼리는 메모리를 공유하지 않으므로 **경쟁 상태가 훨씬 적습니다**. 이것이 프로세스 방식의 장점이기도 합니다.

### ProcessPoolExecutor: CPU 작업이 정말 빨라집니다

01 레슨에서 스레드로는 빨라지지 않았던 `count_down`을 이번에는 프로세스 풀로 나눠 봅니다. `ProcessPoolExecutor`는 `ThreadPoolExecutor`와 사용법이 같고, 스레드 대신 프로세스를 씁니다.

```python
# proc_pool.py
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor


def count_down(n):
    while n > 0:
        n -= 1
    return n


N = 100_000_000
CHUNKS = [N // 4] * 4  # 같은 양을 4조각으로 나눕니다


def main():
    start = time.perf_counter()
    count_down(N)
    print(f"그냥 실행      : {time.perf_counter() - start:.2f}초")

    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(count_down, CHUNKS))
    print(f"스레드 풀 4개  : {time.perf_counter() - start:.2f}초")

    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(count_down, CHUNKS))
    print(f"프로세스 풀 4개: {time.perf_counter() - start:.2f}초")


if __name__ == "__main__":
    main()
```

```text
그냥 실행      : 2.63초
스레드 풀 4개  : 5.35초
프로세스 풀 4개: 1.44초
```

- 스레드 풀은 GIL 때문에 빨라지지 않았고, 이 회차에서는 오히려 두 배 느렸습니다(GIL을 주고받는 비용, 그 순간 PC의 다른 부하가 겹친 결과입니다).
- 프로세스 풀은 그냥 실행보다 빨라졌습니다. 프로세스마다 자기 인터프리터와 자기 GIL을 갖기 때문입니다.
- 이론상으로는 4배(약 0.66초)여야 하지만 1.8배 정도에 그쳤습니다. 프로세스 4개를 띄우는 시간, 측정 중 다른 프로그램의 부하가 섞였기 때문입니다. 여러분 PC에서는 수치가 다르게 나옵니다.

::: tip 일의 양이 작으면 효과가 없습니다
처음에 `N = 20_000_000`(그냥 실행 약 0.4초)으로 같은 측정을 했을 때는 프로세스 풀이 0.5~0.6초로 **더 느렸습니다**. 프로세스를 띄우는 데 드는 고정 비용이 계산 시간보다 컸기 때문입니다. 프로세스 풀은 **한 조각이 최소 수백 밀리초 이상 걸리는 무거운 계산**에서 효과가 납니다.
:::

### 왜 `if __name__ == "__main__":`이 필수인가요?

Windows와 macOS에서는 자식 프로세스를 기본으로 **spawn** 방식으로 만듭니다(Linux는 아래 info 상자 참고).

```python
# start_method.py
import multiprocessing

if __name__ == "__main__":
    print("시작 방식:", multiprocessing.get_start_method())
    print("쓸 수 있는 방식:", multiprocessing.get_all_start_methods())
```

```text
시작 방식: spawn
쓸 수 있는 방식: ['spawn']
```

Windows에는 `spawn` 하나뿐입니다. spawn은 이렇게 동작합니다.

```mermaid
sequenceDiagram
  participant P as 부모 프로세스
  participant C as 자식 프로세스
  P->>P: python main.py 실행 (__name__ == "__main__")
  P->>C: 새 파이썬 인터프리터를 띄움
  C->>C: main.py를 처음부터 다시 import (__name__ == "__mp_main__")
  Note over C: 함수 정의 · 전역 코드가 다시 실행됨
  P->>C: 실행할 함수 이름과 인수를 pickle로 보냄
  C->>C: 함수 실행
  C-->>P: 결과를 pickle로 돌려보냄
```

핵심은 셋째 줄입니다. 자식 프로세스는 **새 파이썬을 띄워 메인 파일을 처음부터 다시 import**합니다. 그래야 `bake` 같은 함수를 찾을 수 있기 때문입니다. 이때 자식 안에서의 `__name__`은 `"__main__"`이 아니라 `"__mp_main__"`입니다.

그런데 메인 파일 맨 위에 "프로세스를 만드는 코드"가 그대로 있으면, 자식이 import하면서 **또 자식을 만들려고** 합니다. 그 자식은 또 import하면서 또 만들고… 끝없이 이어질 것을 막으려고 파이썬이 오류를 냅니다. 직접 빠뜨려 봅니다.

```python
# no_main_guard2.py
import multiprocessing


def work():
    print("자식 프로세스에서 일하는 중")


print("모듈 맨 위 코드 실행")
p = multiprocessing.Process(target=work)
p.start()
p.join()
```

```text
모듈 맨 위 코드 실행
Traceback (most recent call last):
  File "<string>", line 1, in <module>
    from multiprocessing.spawn import spawn_main; spawn_main(parent_pid=31784, pipe_handle=368)
                                                  ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 122, in spawn_main
    exitcode = _main(fd, parent_sentinel)
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 131, in _main
    prepare(preparation_data)
    ~~~~~~~^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 246, in prepare
    _fixup_main_from_path(data['init_main_from_path'])
    ~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 297, in _fixup_main_from_path
    main_content = runpy.run_path(main_path,
                                  run_name="__mp_main__")
  File "<frozen runpy>", line 287, in run_path
  File "<frozen runpy>", line 98, in _run_module_code
  File "<frozen runpy>", line 88, in _run_code
  File "C:\py-practice\no_main_guard2.py", line 11, in <module>
    p.start()
    ~~~~~~~^^
  File "C:\Python313\Lib\multiprocessing\process.py", line 121, in start
    self._popen = self._Popen(self)
                  ~~~~~~~~~~~^^^^^^
  File "C:\Python313\Lib\multiprocessing\context.py", line 224, in _Popen
    return _default_context.get_context().Process._Popen(process_obj)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^
  File "C:\Python313\Lib\multiprocessing\context.py", line 337, in _Popen
    return Popen(process_obj)
  File "C:\Python313\Lib\multiprocessing\popen_spawn_win32.py", line 47, in __init__
    prep_data = spawn.get_preparation_data(process_obj._name)
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 164, in get_preparation_data
    _check_not_importing_main()
    ~~~~~~~~~~~~~~~~~~~~~~~~~^^
  File "C:\Python313\Lib\multiprocessing\spawn.py", line 140, in _check_not_importing_main
    raise RuntimeError('''
    ...<16 lines>...
    ''')
RuntimeError: 
        An attempt has been made to start a new process before the
        current process has finished its bootstrapping phase.

        This probably means that you are not using fork to start your
        child processes and you have forgotten to use the proper idiom
        in the main module:

            if __name__ == '__main__':
                freeze_support()
                ...

        The "freeze_support()" line can be omitted if the program
        is not going to be frozen to produce an executable.

        To fix this issue, refer to the "Safe importing of main module"
        section in https://docs.python.org/3/library/multiprocessing.html
        
모듈 맨 위 코드 실행
```

(경로의 `C:\Python313\Lib`는 파이썬 설치 위치에 따라 다르게, `parent_pid` · `pipe_handle` 값은 실행할 때마다 다르게 찍힙니다. 두 프로세스가 함께 출력하므로 줄 순서도 바뀔 수 있습니다.)

트레이스백을 읽는 법:

- 맨 위 `File "<string>", line 1` · `spawn_main(...)`: 이 트레이스백은 **자식 프로세스**에서 났습니다.
- `runpy.run_path(main_path, run_name="__mp_main__")`: 자식이 메인 파일을 다시 실행하고 있습니다.
- `no_main_guard2.py, line 11` · `p.start()`: 다시 실행된 메인 파일의 11번째 줄에서 또 프로세스를 만들려 했습니다.
- `RuntimeError`의 메시지 요지: "현재 프로세스가 시작 단계(bootstrapping)를 끝내기 전에 새 프로세스를 만들려 했다. fork를 쓰지 않는데 main 모듈에서 올바른 관용구(`if __name__ == '__main__':`)를 잊은 것 같다."
- "모듈 맨 위 코드 실행"이 **두 번** 찍혔습니다. 한 번은 부모가, 한 번은 자식이 파일을 다시 실행하면서 찍었습니다.

`ProcessPoolExecutor`로 같은 실수를 하면 자식들이 위 `RuntimeError`로 죽고, 부모에서는 다음 예외가 납니다(트레이스백이 수십 줄이라 마지막 줄만 옮깁니다).

```text
concurrent.futures.process.BrokenProcessPool: A process in the process pool was terminated abruptly while the future was running or pending.
```

"프로세스 풀의 프로세스가 갑자기 죽었다"는 뜻입니다. 이 메시지를 보면 main 검사를 빠뜨리지 않았는지 가장 먼저 확인합니다.

**해결**은 프로세스를 만드는 코드를 모두 main 검사 아래로 옮기는 것입니다. 관용적으로는 `main()` 함수를 만들고 맨 아래에서 부릅니다.

```python
def main():
    ...  # 프로세스 만들기, 풀 쓰기

if __name__ == "__main__":
    main()
```

자식이 파일을 다시 import할 때는 `__name__`이 `"__mp_main__"`이므로 `main()`이 실행되지 않고, 함수 정의만 읽힙니다.

::: info fork 방식과 3.14의 변화
Linux에서는 오랫동안 기본 시작 방식이 **fork**(부모 프로세스를 통째로 복제)였습니다. fork는 파일을 다시 import하지 않으므로 main 검사를 빠뜨려도 동작하는 경우가 많았고, 그래서 "Linux에서는 되는데 Windows에서는 안 된다"는 일이 흔했습니다. fork는 스레드와 함께 쓰면 교착 상태를 일으킬 수 있어서, Python 3.14부터 Linux의 기본값이 **forkserver**로 바뀌었습니다(macOS는 3.8부터 spawn이 기본). 이 위키는 3.14 환경에서 직접 확인하지는 못했습니다. 운영체제와 상관없이 **항상 main 검사를 쓰는 것**이 가장 안전합니다.
:::

### 넘기는 것은 모두 pickle됩니다

부모와 자식은 메모리를 공유하지 않으므로, 함수 · 인수 · 반환값을 **pickle**(파이썬 객체를 바이트로 바꾸는 표준 직렬화 방식)로 포장해 주고받습니다. pickle할 수 없는 것은 넘길 수 없습니다.

```python
# proc_lambda.py
from concurrent.futures import ProcessPoolExecutor

if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        print(list(pool.map(lambda x: x * 2, [1, 2, 3])))
```

```text
concurrent.futures.process._RemoteTraceback: 
"""
Traceback (most recent call last):
  File "C:\Python313\Lib\multiprocessing\queues.py", line 262, in _feed
    obj = _ForkingPickler.dumps(obj)
  File "C:\Python313\Lib\multiprocessing\reduction.py", line 51, in dumps
    cls(buf, protocol).dump(obj)
    ~~~~~~~~~~~~~~~~~~~~~~~^^^^^
_pickle.PicklingError: Can't pickle <function <lambda> at 0x000001B746FE3C40>: attribute lookup <lambda> on __main__ failed
"""

The above exception was the direct cause of the following exception:

Traceback (most recent call last):
  File "C:\py-practice\proc_lambda.py", line 6, in <module>
    print(list(pool.map(lambda x: x * 2, [1, 2, 3])))
          ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  ...
_pickle.PicklingError: Can't pickle <function <lambda> at 0x000001B746FE3C40>: attribute lookup <lambda> on __main__ failed
```

(가운데 풀 내부 프레임 여러 줄은 `...`로 줄였습니다. `0x000001B746FE3C40`은 메모리 주소라 실행마다 다릅니다.)

- pickle은 함수를 "모듈 이름 + 함수 이름"으로 포장합니다. 자식은 그 이름으로 함수를 다시 찾습니다.
- `lambda`는 이름이 없어서(`<lambda>`) 자식이 찾을 수 없으므로 포장에 실패합니다.
- 함수 안에 정의한 함수(중첩 함수), 열린 파일 객체, 데이터베이스 연결, Lock 객체도 같은 이유로 넘길 수 없습니다.

**해결**은 모듈 맨 위에 이름 있는 함수로 정의하는 것입니다(직접 해 보기 3번).

### 작은 일을 잘게 나누면 느려집니다

1,000원부터 20,999원까지 가격 2만 개에 부가세를 더하는 가벼운 계산을 세 가지 방법으로 비교합니다.

```python
# proc_overhead.py
import time
from concurrent.futures import ProcessPoolExecutor


def add_tax(price):
    return int(price * 1.1)


if __name__ == "__main__":
    prices = list(range(1000, 21000))  # 2만 개

    start = time.perf_counter()
    result1 = [add_tax(p) for p in prices]
    print(f"그냥 반복          : {time.perf_counter() - start:.3f}초")

    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        result2 = list(pool.map(add_tax, prices))
    print(f"프로세스 풀        : {time.perf_counter() - start:.3f}초")

    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        result3 = list(pool.map(add_tax, prices, chunksize=5_000))
    print(f"프로세스 풀+chunk  : {time.perf_counter() - start:.3f}초")
    print("결과 같음:", result1 == result2 == result3)
```

```text
그냥 반복          : 0.002초
프로세스 풀        : 8.497초
프로세스 풀+chunk  : 1.984초
결과 같음: True
```

0.002초면 끝날 일이 프로세스 풀에서는 **8초 넘게** 걸렸습니다(수치는 PC마다 크게 다르지만, 몇천 배 느려지는 경향은 같습니다).

- `ProcessPoolExecutor.map`의 `chunksize` 기본값은 1입니다. 원소 하나마다 pickle → 전송 → 계산 → pickle → 전송이 일어나니, 계산(곱셈 한 번)보다 포장과 배달이 훨씬 오래 걸립니다.
- `chunksize=5_000`으로 5천 개씩 묶어 보내면 전송 횟수가 2만 번에서 4번으로 줄어 크게 빨라집니다. 그래도 여전히 그냥 반복보다 느린 것은 프로세스를 띄우는 고정 비용 때문입니다.

**결론**: 프로세스 풀은 "한 덩어리가 무거운 계산"에만 씁니다. 가벼운 계산은 그냥 반복하거나, 리스트 컴프리헨션 · 내장 함수 · numpy로 빠르게 만드는 편이 낫습니다. `ThreadPoolExecutor.map`의 `chunksize`는 아무 효과가 없고, `ProcessPoolExecutor`에서만 의미가 있습니다.

### multiprocessing.Queue: 프로세스끼리 주고받기

`ProcessPoolExecutor`의 반환값으로 충분한 경우가 대부분이지만, 자식이 결과를 여러 번 보내거나 오래 도는 작업자 프로세스를 직접 관리할 때는 `multiprocessing.Queue`를 씁니다. `queue.Queue`와 사용법은 비슷하고, 안에서 pickle로 프로세스 경계를 넘깁니다.

```python
# proc_queue.py
import multiprocessing


def count_words(lines, out):
    total = sum(len(line.split()) for line in lines)
    out.put(total)  # 결과를 큐에 넣어 부모에게 보냅니다


if __name__ == "__main__":
    reviews = [
        "커피가 정말 맛있어요",
        "직원분이 친절합니다",
        "라테 아트가 예뻐요 또 올게요",
        "자리가 좀 좁아요",
    ]
    out = multiprocessing.Queue()
    half = len(reviews) // 2
    p1 = multiprocessing.Process(target=count_words, args=(reviews[:half], out))
    p2 = multiprocessing.Process(target=count_words, args=(reviews[half:], out))
    p1.start()
    p2.start()
    results = [out.get(), out.get()]   # join 전에 큐를 비웁니다
    p1.join()
    p2.join()
    print("단어 수:", sum(results))
```

```text
단어 수: 13
```

주의할 점: 자식이 큐에 큰 데이터를 넣었는데 부모가 꺼내기 전에 `join()`부터 하면, 자식은 "데이터를 다 보낼 때까지" 끝나지 못하고 부모는 "자식이 끝날 때까지" 기다려 **서로 기다리며 멈출 수 있습니다**. 그래서 위 코드는 `get()`으로 먼저 꺼낸 뒤 `join()`합니다.

`multiprocessing`에는 이 밖에도 `Pool`(구식 프로세스 풀, `ProcessPoolExecutor`와 비슷), `Manager`(프로세스끼리 공유하는 딕셔너리 · 리스트), `shared_memory`(큰 배열 공유) 같은 도구가 있습니다. 새 코드는 `concurrent.futures.ProcessPoolExecutor`부터 쓰고, 부족할 때 이것들을 찾아봅니다.

### free-threaded 빌드: GIL을 끈 파이썬

지금까지 본 대로 일반 CPython에서 CPU 작업을 병렬로 돌리려면 프로세스를 따로 띄워야 했습니다. **free-threaded 빌드**는 GIL을 없앤 CPython으로, 스레드만으로 여러 코어를 동시에 쓸 수 있게 합니다.

| 버전 | 상태 | 근거 |
|---|---|---|
| 3.12 이하 | 없음. GIL은 항상 켜져 있음 | |
| 3.13 (2024-10) | **실험적**(experimental) 기능으로 처음 제공. 일반 빌드와 따로 설치 | PEP 703 |
| 3.14 (2025-10) | **공식 지원**(supported). "실험적" 꼬리표가 빠짐. 단, 여전히 **선택 사항**이고 기본 빌드는 GIL이 있는 쪽 | PEP 779 (2025-06 승인) |
| 3.15 (2026-10) | 여전히 선택 사항. free-threaded 빌드용 안정 ABI(`abi3t`, PEP 803)가 추가되어 C 확장 모듈을 한 번 빌드해 free-threaded 빌드에서도 쓸 수 있게 됨. macOS 공식 설치판은 free-threaded 지원을 기본으로 함께 설치 | 3.15 What's New |

PEP(Python Enhancement Proposal)는 파이썬의 새 기능을 제안하고 결정하는 공식 문서입니다. PEP 703은 "GIL을 선택적으로 만들자", PEP 779는 "free-threaded 빌드를 공식 지원 단계로 올리는 기준"을 다룹니다. PEP 779는 단계를 셋으로 나눕니다.

```mermaid
flowchart LR
  p1["1단계: 실험적<br/>3.13"] --> p2["2단계: 공식 지원 · 선택 사항<br/>3.14 ~ 3.15 (현재)"]
  p2 --> p3["3단계: 기본 빌드<br/>시기 미정 · 별도 PEP로 결정"]
```

2026-11-30 현재 공개 자료로 확인한 바로는 **2단계**에 있습니다. free-threaded 빌드를 기본으로 만드는 3단계는 시기가 정해지지 않았고 별도의 PEP로 결정한다고 PEP 779에 적혀 있습니다. 앞으로 바뀔 수 있으니 실제로 쓰기 전에는 [공식 free-threading 안내](https://docs.python.org/3/howto/free-threading-python.html)를 확인합니다.

**설치와 실행** (화면 설명, 이 위키 환경에는 free-threaded 빌드를 설치하지 않아 직접 실행하지 못했습니다)

- python.org의 **Windows · macOS 공식 설치 프로그램**에서 선택적으로 설치할 수 있습니다(3.13부터). Windows 설치 프로그램은 "Customize installation" 화면의 고급 옵션에서 free-threaded 바이너리 설치를 고르는 체크 상자를 켭니다.
- 설치하면 일반 `python.exe` 옆에 **`python3.13t.exe`**(3.14는 `python3.14t.exe`)처럼 이름 끝에 **`t`**가 붙은 실행 파일이 생깁니다. `t`는 threaded의 약자입니다. macOS · Linux에서는 `python3.13t` 명령입니다.
- 설치 방식(설치 관리자 종류, 패키지 관리자)에 따라 이름과 위치가 다를 수 있으므로, 설치 후 `python3.13t -VV`처럼 실행해 버전 문자열에 "free-threading build"가 들어 있는지 확인합니다.

**확인하는 법**은 01 레슨의 `gil_check.py`와 같습니다.

```python
import sys
import sysconfig

print(sysconfig.get_config_var("Py_GIL_DISABLED"))  # free-threaded 빌드면 1
print(sys._is_gil_enabled())                         # 지금 GIL이 꺼져 있으면 False
```

두 값을 따로 보는 이유가 있습니다. free-threaded 빌드라도 **GIL이 다시 켜질 수 있기** 때문입니다.

- free-threading을 지원한다고 표시하지 않은 C 확장 모듈을 import하면 GIL이 자동으로 다시 켜지고 경고가 찍힙니다.
- 환경 변수 `PYTHON_GIL=1`이나 실행 옵션 `-X gil=1`로 일부러 켤 수도 있습니다.

일반 빌드에서 GIL을 끄라고 하면 어떻게 될까요? 이건 직접 실행해 봤습니다.

```powershell
python -X gil=0 -c "print(1)"
```

```text
Fatal Python error: config_read_gil: Disabling the GIL is not supported by this build
Python runtime state: preinitialized
```

"이 빌드는 GIL 끄기를 지원하지 않는다"며 파이썬이 시작조차 하지 않습니다. GIL을 끄려면 free-threaded 빌드가 따로 필요하다는 뜻입니다.

**free-threaded 빌드에서 달라지는 것**

- 01 레슨의 `cpu_threads.py` 같은 CPU 작업이 스레드 수만큼 빨라질 수 있습니다(이 위키에서는 측정하지 못했습니다).
- 단일 스레드 성능은 조금 손해를 봅니다. 공식 문서(3.15 기준)는 pyperformance 벤치마크 평균으로 macOS aarch64에서 약 1%, x86-64 Linux에서 약 8%의 부담이 있다고 설명합니다.
- **스레드 안전성은 여러분 책임이 더 커집니다.** GIL이 우연히 막아 주던 경쟁 상태가 훨씬 자주 드러납니다. 02 레슨의 Lock 규칙을 반드시 지킵니다.
- C 확장 모듈을 쓰는 라이브러리는 free-threaded용 패키지(wheel)가 따로 있어야 합니다. 지원 현황은 [py-free-threading.github.io](https://py-free-threading.github.io/tracking/)에서 추적합니다.

::: warning 실무에서는
2026-11 현재 free-threaded 빌드는 공식 지원이지만 선택 사항이고, 쓰는 라이브러리가 모두 지원하는지 확인해야 합니다. 회사 서비스에 바로 도입하기보다 **CPU 작업은 `ProcessPoolExecutor`**를 기본으로 쓰고, free-threaded 빌드는 지원 범위를 확인한 뒤 따로 시험해 보는 것을 권합니다.
:::

## 자주 하는 실수

### 실수 1: main 검사 없이 프로세스 만들기

본문의 `no_main_guard2.py`처럼 모듈 맨 위에서 `Process(...).start()`나 `ProcessPoolExecutor`를 쓰면 다음 오류가 납니다.

```text
RuntimeError: 
        An attempt has been made to start a new process before the
        current process has finished its bootstrapping phase.
```

풀을 쓴 경우 부모에서는 이 오류가 납니다.

```text
concurrent.futures.process.BrokenProcessPool: A process in the process pool was terminated abruptly while the future was running or pending.
```

- **원인**: spawn 방식에서 자식은 메인 파일을 다시 import하는데, 맨 위의 프로세스 생성 코드가 자식 안에서도 실행되었습니다.
- **해결**: 실행 코드를 `def main():`에 넣고 `if __name__ == "__main__": main()`으로 부릅니다. 함수 정의 · import · 상수만 모듈 맨 위에 둡니다.

### 실수 2: `lambda`나 중첩 함수를 넘기기

```text
_pickle.PicklingError: Can't pickle <function <lambda> at 0x000001B746FE3C40>: attribute lookup <lambda> on __main__ failed
```

- **원인**: 프로세스로 넘기는 함수는 pickle되어야 하는데, `lambda`와 함수 안의 함수는 이름으로 다시 찾을 수 없습니다.
- **해결**: 모듈 맨 위에 `def`로 이름 있는 함수를 정의해 넘깁니다. 인수를 고정하고 싶으면 `functools.partial(함수, 값)`을 씁니다(`partial` 객체는 원래 함수가 맨 위에 있으면 pickle됩니다).

### 실수 3: 자식에서 고친 전역 변수가 부모에 반영될 거라고 기대하기

```text
함수 안에서 본 sales: [4500]
프로세스 실행 후 메인의 sales: []
```

- **원인**: 프로세스는 메모리를 따로 씁니다. 자식은 자기 복사본을 고쳤습니다.
- **해결**: 결과는 반환값(`ProcessPoolExecutor`)이나 `multiprocessing.Queue`로 돌려받습니다. 전역 변수로 결과를 모으는 방식은 스레드에서만 동작합니다.

### 실수 4: 가벼운 계산을 프로세스 풀에 원소 하나씩 맡기기

```text
그냥 반복          : 0.002초
프로세스 풀        : 8.497초
```

- **원인**: 원소마다 pickle과 전송이 일어나서 계산보다 배달 비용이 훨씬 큽니다. 프로세스 시작 비용도 있습니다.
- **해결**: 무거운 계산에만 프로세스 풀을 쓰고, `map(..., chunksize=...)`로 묶어 보내거나 처음부터 큰 조각으로 나눠 맡깁니다. 가벼운 계산은 그냥 반복합니다.

## 직접 해 보기

### 문제 1 ⭐ 자식 프로세스의 PID

빵 이름을 받아 "식빵 굽는 중 (PID ..., 부모 PID ...)"를 찍는 함수를 자식 프로세스 2개에서 실행하고, 메인 프로세스의 PID와 자식들의 종료 코드도 찍으세요. main 검사를 꼭 씁니다.

::: details 정답 보기
본문의 `proc_basic.py`와 같습니다.

```python
# proc_basic.py
import multiprocessing
import os


def bake(bread):
    print(f"{bread} 굽는 중 (PID {os.getpid()}, 부모 PID {os.getppid()})")


if __name__ == "__main__":
    print(f"메인 프로세스 PID {os.getpid()}")
    procs = [multiprocessing.Process(target=bake, args=(b,)) for b in ["식빵", "크루아상"]]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    print("모든 빵 완성, 종료 코드:", [p.exitcode for p in procs])
```

```text
식빵 굽는 중 (PID 31812, 부모 PID 26600)
크루아상 굽는 중 (PID 45052, 부모 PID 26600)
메인 프로세스 PID 26600
모든 빵 완성, 종료 코드: [0, 0]
```

자식들의 부모 PID가 메인 PID와 같은지 확인합니다. PID 값과 줄 순서는 실행마다 다릅니다.
:::

### 문제 2 ⭐⭐ 소수 세기를 프로세스 풀로

2부터 200만 미만까지의 소수 개수를 셉니다. 구간을 8조각으로 나눠 `count_primes((start, stop))`가 한 조각의 소수 개수를 돌려주게 하고, 그냥 `map`으로 셀 때와 `ProcessPoolExecutor().map`으로 셀 때의 시간을 비교하세요.

::: details 정답 보기
```python
# ex3_primes.py
import time
from concurrent.futures import ProcessPoolExecutor


def count_primes(bounds):
    start, stop = bounds
    count = 0
    for n in range(max(start, 2), stop):
        if all(n % d for d in range(2, int(n ** 0.5) + 1)):
            count += 1
    return count


def main():
    limit = 2_000_000
    step = limit // 8
    ranges = [(i, i + step) for i in range(0, limit, step)]  # 8조각

    start = time.perf_counter()
    total = sum(map(count_primes, ranges))
    print(f"한 프로세스: {total}개, {time.perf_counter() - start:.2f}초")

    start = time.perf_counter()
    with ProcessPoolExecutor() as pool:
        total = sum(pool.map(count_primes, ranges))
    print(f"프로세스 풀: {total}개, {time.perf_counter() - start:.2f}초")


if __name__ == "__main__":
    main()
```

```text
한 프로세스: 148933개, 13.82초
프로세스 풀: 148933개, 2.95초
```

결과(소수 148,933개)는 같고 시간은 4배 넘게 줄었습니다. 조각 하나가 1초 이상 걸리는 무거운 계산이라 프로세스 시작 비용이 묻혔습니다. `max_workers`를 생략하면 논리 코어 수만큼 프로세스를 씁니다. 시간 수치는 PC마다 다릅니다. `n % d`가 0이 아니면 참이므로, `all(...)`은 "나누어떨어지는 수가 하나도 없다"는 뜻입니다.
:::

### 문제 3 ⭐⭐ lambda 오류 고치기

본문의 `proc_lambda.py`가 `PicklingError` 없이 `[2, 4, 6]`을 찍도록 고치세요.

::: details 정답 보기
```python
# ex3_lambda_fix.py
from concurrent.futures import ProcessPoolExecutor


def double(x):          # 모듈 맨 위에 정의한 이름 있는 함수
    return x * 2


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        print(list(pool.map(double, [1, 2, 3])))
```

```text
[2, 4, 6]
```

자식 프로세스는 메인 파일을 다시 import해서 `double`이라는 이름으로 함수를 찾습니다. 그래서 함수는 반드시 모듈 맨 위(main 검사 밖)에 정의되어 있어야 합니다.
:::

### 문제 4 ⭐⭐⭐ 매장별 합계를 끝나는 순서대로

매장별 판매 가격 리스트 `SALES`(강남점은 30만 건, 판교점 10만 건, 부산점 1만 건)를 `ProcessPoolExecutor`에 `submit`으로 맡기고, `as_completed`로 끝나는 순서대로 "매장: 합계원 (계산한 프로세스 PID)"를 찍으세요.

::: details 정답 보기
```python
# ex3_ascomp.py
import os
from concurrent.futures import ProcessPoolExecutor, as_completed


def summarize(store, prices):
    # 매장별 매출 합계를 계산합니다(계산은 자식 프로세스에서)
    return store, sum(prices), os.getpid()


SALES = {
    "강남점": [4500, 5000, 4800] * 100_000,
    "판교점": [5200, 5500] * 50_000,
    "부산점": [4500] * 10_000,
}

if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=3) as pool:
        futures = [pool.submit(summarize, s, p) for s, p in SALES.items()]
        for future in as_completed(futures):
            store, total, pid = future.result()
            print(f"{store}: {total:,}원 (계산한 프로세스 PID {pid})")
```

```text
강남점: 1,430,000,000원 (계산한 프로세스 PID 49096)
판교점: 535,000,000원 (계산한 프로세스 PID 49096)
부산점: 45,000,000원 (계산한 프로세스 PID 49096)
```

흥미롭게도 이 실행에서는 세 매장을 **같은 PID** 하나가 모두 계산했습니다. `sum` 자체는 순식간에 끝나서, 다른 작업자 프로세스가 준비되기 전에 먼저 뜬 프로세스가 세 일을 차례로 가져갔기 때문입니다. 시간 대부분은 30만 개짜리 리스트를 pickle해서 보내는 데 쓰였습니다. 실행마다 PID와 순서가 달라질 수 있습니다. **큰 데이터를 보내는 비용**이 계산보다 클 수 있다는 점을 보여 주는 예입니다. 실무에서는 데이터 자체 대신 파일 경로를 넘겨 자식이 직접 읽게 하는 방법을 자주 씁니다.
:::

### 문제 5 ⭐ 어느 버전에서도 도는 GIL 확인 함수

3.12 이하에서도 오류 없이 동작하도록 `getattr`를 써서, free-threaded 빌드인지와 GIL이 켜져 있는지를 돌려주는 `gil_status()` 함수를 만드세요.

::: details 정답 보기
```python
# ex3_gil.py
import sys
import sysconfig


def gil_status():
    built_free = bool(sysconfig.get_config_var("Py_GIL_DISABLED"))
    check = getattr(sys, "_is_gil_enabled", None)
    enabled = check() if check else True   # 3.12 이하는 항상 GIL이 켜져 있습니다
    return built_free, enabled


built_free, enabled = gil_status()
print(f"Python {sys.version_info.major}.{sys.version_info.minor}")
print("free-threaded 빌드:", "예" if built_free else "아니오")
print("GIL:", "켜짐" if enabled else "꺼짐")
```

```text
Python 3.13
free-threaded 빌드: 아니오
GIL: 켜짐
```

`getattr(객체, 이름, 기본값)`은 속성이 없으면 기본값을 돌려줍니다. 일반 빌드에서 실행한 결과이며, free-threaded 빌드(`python3.13t`)에서는 "예 / 꺼짐"이 나와야 합니다(이 위키 환경에서는 free-threaded 빌드로 실행해 보지 못했습니다).
:::

## 확인 퀴즈

1. CPU 바운드 작업에서 `ProcessPoolExecutor`는 빨라지고 `ThreadPoolExecutor`는 빨라지지 않는 이유는 무엇인가요?
2. Windows에서 main 검사를 빠뜨리면 왜 오류가 나나요? 자식 프로세스 안에서 `__name__`의 값은 무엇인가요?
3. `ProcessPoolExecutor`에 `lambda`를 넘기면 왜 실패하나요?
4. 가벼운 계산을 프로세스 풀에 맡겼더니 훨씬 느려졌습니다. 이유 두 가지와 대책 하나를 말해 보세요.
5. 2026-11 현재 free-threaded 빌드는 PEP 779의 몇 단계에 있고, 3.13과 3.14에서 상태는 각각 어땠나요?

::: details 정답 보기
1. 프로세스마다 자기 인터프리터와 자기 GIL을 가지므로 여러 코어에서 동시에 파이썬 코드를 실행할 수 있기 때문입니다. 스레드는 한 프로세스의 GIL 하나를 나눠 쓰므로 한 번에 한 스레드만 실행합니다.
2. spawn 방식의 자식은 메인 파일을 처음부터 다시 import하는데, 맨 위의 프로세스 생성 코드가 자식 안에서 또 실행되어 끝없이 프로세스를 만들려 하기 때문입니다(파이썬이 이를 막으려고 `RuntimeError`를 냄). 자식 안에서 `__name__`은 `"__mp_main__"`입니다.
3. 프로세스로 넘기는 함수는 pickle로 직렬화되는데, pickle은 함수를 이름으로 포장하고 `lambda`는 이름이 없어 자식에서 다시 찾을 수 없기 때문입니다.
4. 원소마다 pickle과 전송 비용이 들고, 프로세스를 띄우는 고정 비용도 들기 때문입니다. 대책은 `chunksize`로 묶어 보내기, 큰 조각으로 나누기, 또는 가벼운 계산은 그냥 반복하기입니다.
5. 2단계(공식 지원, 선택 사항)입니다. 3.13에서는 실험적 기능(PEP 703), 3.14에서 공식 지원 단계(PEP 779)가 되었습니다. 기본 빌드가 되는 3단계는 시기가 정해지지 않았습니다.
:::

## 정리

- `multiprocessing.Process`와 `ProcessPoolExecutor`는 스레드 쪽과 사용법이 같고, 프로세스마다 자기 GIL을 가져 CPU 작업이 실제로 병렬로 실행됩니다.
- 프로세스는 메모리를 공유하지 않습니다. 결과는 반환값이나 `multiprocessing.Queue`로 받습니다.
- Windows(spawn)에서는 자식이 메인 파일을 다시 import하므로, 실행 코드를 반드시 `if __name__ == "__main__":` 아래에 둡니다. 빠뜨리면 `RuntimeError`나 `BrokenProcessPool`이 납니다.
- 넘기는 함수 · 인수 · 결과는 pickle됩니다. `lambda`와 중첩 함수는 넘길 수 없습니다.
- 프로세스 시작과 전송 비용이 있으므로 무거운 계산을 큰 덩어리로 맡길 때만 이득입니다. `chunksize`로 묶어 보냅니다.
- free-threaded 빌드는 3.13 실험적 → 3.14 공식 지원(선택 사항)이며 3.15에서도 기본 빌드는 아닙니다. `python3.13t`처럼 `t`가 붙은 실행 파일로 쓰고, `sys._is_gil_enabled()`로 GIL 상태를 확인합니다.

## 다음 단계

[asyncio 기초: async와 await](./04-asyncio-basics)에서 스레드도 프로세스도 아닌 세 번째 방법, 한 스레드 안에서 수많은 I/O 작업을 번갈아 처리하는 asyncio를 배웁니다.
