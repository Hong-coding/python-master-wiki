---
title: 'asyncio 실전: gather · TaskGroup · 타임아웃'
---

# asyncio 실전: gather · TaskGroup · 타임아웃

<LessonMeta level="고급" :minutes="50" prev="async def · await · asyncio.run · gather · create_task로 코루틴을 동시에 돌리고, 이벤트 루프를 막는 함정과 to_thread를 배웠습니다." />

## 이번에 배울 것

- `gather`에서 하나가 실패하면 어떻게 되는지, `return_exceptions=True`로 실패를 결과로 받기
- **`asyncio.TaskGroup`**(3.11+)으로 태스크를 묶어 안전하게 관리하기, `ExceptionGroup`과 `except*`
- **취소**(cancellation)가 어떻게 전달되는지, `CancelledError`를 받았을 때 정리하는 법
- **`asyncio.timeout()`**(3.11+)과 `asyncio.wait_for()`로 시간 제한 걸기
- **`asyncio.Semaphore`**로 동시에 실행되는 수 제한하기
- `asyncio.as_completed()`로 끝나는 순서대로 처리하기
- `httpx.AsyncClient`로 **실제 HTTP 요청**을 동시에 보내기(내 PC에 띄운 서버 대상)
- 재시도 + 타임아웃을 조합하는 실무 패턴

## 먼저 알아 둘 것

- 코루틴 · `await` · `asyncio.run` · `gather` · `create_task`([asyncio 기초: async와 await](./04-asyncio-basics))
- 예외 처리와 `raise`([raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom))
- `async with`는 `with`의 비동기 버전입니다. 들어갈 때와 나올 때 `await`가 필요한 컨텍스트 매니저에 씁니다([컨텍스트 매니저와 with](../part7-intermediate/03-context-manager)).

`TaskGroup`, `asyncio.timeout`, `except*`는 **3.11부터** 쓸 수 있습니다. 3.10 이하라면 `gather`와 `wait_for`를 씁니다. HTTP 예제만 외부 패키지 `httpx`가 필요하며 가상 환경에 설치합니다([pip와 가상 환경](../part5-modules/06-pip-venv)).

## 비유로 이해하기

한빛 카페 본사가 매장 여러 곳에 매출 보고를 요청하는 상황입니다.

- **`gather`**는 "모두 보고하세요"라고 한 뒤 **보고서를 다 모을 때까지 기다리는** 방식입니다. 기본 설정에서는 한 매장이 "오류!"라고 하면 본사 담당자가 그 자리에서 자리를 뜹니다. 나머지 매장의 보고는 받지도 않고요. `return_exceptions=True`는 "오류도 보고서로 받아 둘게요"라는 뜻입니다.
- **`TaskGroup`**은 **팀장이 있는 팀**입니다. 팀원 하나가 실패하면 팀장이 나머지 팀원에게 "작업 중지!"를 외치고(취소), 모두 멈춘 것을 확인한 뒤 실패 목록(ExceptionGroup)을 들고 보고합니다. 팀원이 어디선가 혼자 계속 일하고 있는 일이 없습니다.
- **`timeout`**은 "**10분 안에** 안 오면 기다리지 않겠습니다"라는 마감 시간입니다.
- **`Semaphore`**는 **회의실 의자 3개**입니다. 의자가 차 있으면 문 앞에서 기다렸다가, 누가 나오면 들어갑니다. 상대 서버에 한꺼번에 몰려가지 않게 해 줍니다.

## 개념 설명

### gather에서 하나가 실패하면

```python
# gather_error.py
import asyncio


async def fetch_sales(store, seconds):
    await asyncio.sleep(seconds)
    if store == "제주점":
        raise ConnectionError(f"{store} 서버 응답 없음")
    print(f"{store} 완료")
    return store


async def main():
    results = await asyncio.gather(
        fetch_sales("강남점", 0.2),
        fetch_sales("제주점", 0.1),
        fetch_sales("부산점", 0.3),
    )
    print(results)


asyncio.run(main())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\gather_error.py", line 22, in <module>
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
  File "C:\py-practice\gather_error.py", line 14, in main
    results = await asyncio.gather(
              ^^^^^^^^^^^^^^^^^^^^^
    ...<3 lines>...
    )
    ^
  File "C:\py-practice\gather_error.py", line 8, in fetch_sales
    raise ConnectionError(f"{store} 서버 응답 없음")
ConnectionError: 제주점 서버 응답 없음
```

눈여겨볼 점:

- 0.1초에 제주점이 실패하자 그 예외가 **곧바로** `await asyncio.gather(...)`에서 터졌습니다.
- 강남점(0.2초)과 부산점(0.3초)의 "완료"는 찍히지 않았습니다. `main`이 예외로 끝나자 `asyncio.run`이 남은 태스크를 취소했기 때문입니다.
- 만약 `main`이 이 예외를 잡고 계속 실행했다면, `gather`는 남은 작업을 **취소하지 않으므로** 강남점 · 부산점은 뒤에서 계속 돌고 결과는 아무도 받지 않게 됩니다. 이렇게 주인 없이 떠도는 태스크가 `gather`의 약점입니다.

### return_exceptions=True: 실패도 결과로 받기

```python
# gather_return_exc.py
import asyncio


async def fetch_sales(store, seconds):
    await asyncio.sleep(seconds)
    if store == "제주점":
        raise ConnectionError(f"{store} 서버 응답 없음")
    return store


async def main():
    results = await asyncio.gather(
        fetch_sales("강남점", 0.2),
        fetch_sales("제주점", 0.1),
        fetch_sales("부산점", 0.3),
        return_exceptions=True,     # 예외도 결과 자리에 담아 돌려줍니다
    )
    for r in results:
        if isinstance(r, Exception):
            print("실패:", repr(r))
        else:
            print("성공:", r)


asyncio.run(main())
```

```text
성공: 강남점
실패: ConnectionError('제주점 서버 응답 없음')
성공: 부산점
```

예외를 던지지 않고 **예외 객체를 결과 리스트의 그 자리에** 넣어 줍니다. 모두 끝날 때까지 기다리므로 "되는 것만이라도 모으기"에 알맞습니다. 결과를 쓸 때 `isinstance(r, Exception)`으로 꼭 걸러야 합니다. 거르지 않으면 예외 객체를 성공 값처럼 써 버리는 버그가 생깁니다.

### TaskGroup: 태스크를 팀으로 묶기 (3.11+)

`asyncio.TaskGroup`은 `async with` 블록 안에서 만든 태스크를 하나의 팀으로 관리합니다.

```python
# taskgroup_ok.py
import asyncio


async def brew(menu, seconds):
    await asyncio.sleep(seconds)
    return menu


async def main():
    async with asyncio.TaskGroup() as tg:          # 3.11+
        t1 = tg.create_task(brew("아메리카노", 0.3))
        t2 = tg.create_task(brew("카페라테", 0.1))
    # async with 블록을 빠져나오면 모든 태스크가 끝나 있습니다
    print(t1.result(), t2.result())


asyncio.run(main())
```

```text
아메리카노 카페라테
```

- `tg.create_task(...)`로 태스크를 팀에 넣습니다. `asyncio.create_task`와 같지만 팀에 소속됩니다.
- `async with` 블록 끝에서 **팀의 모든 태스크가 끝날 때까지 기다립니다**. 따로 `await`할 필요가 없습니다.
- 블록을 나온 뒤에는 `task.result()`로 결과를 꺼냅니다.

TaskGroup의 진짜 힘은 실패했을 때 드러납니다.

```python
# taskgroup_error.py
import asyncio


async def fetch_sales(store, seconds):
    try:
        await asyncio.sleep(seconds)
        if store == "제주점":
            raise ConnectionError(f"{store} 서버 응답 없음")
        print(f"{store} 완료")
        return store
    except asyncio.CancelledError:
        print(f"{store} 취소됨")
        raise                       # 취소는 다시 올려 보내야 합니다


async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(fetch_sales("강남점", 0.05))
            tg.create_task(fetch_sales("제주점", 0.1))
            tg.create_task(fetch_sales("부산점", 0.3))
    except* ConnectionError as eg:
        for e in eg.exceptions:
            print("연결 실패:", e)


asyncio.run(main())
```

```text
강남점 완료
부산점 취소됨
연결 실패: 제주점 서버 응답 없음
```

일어난 일을 순서대로 보면 이렇습니다.

```mermaid
sequenceDiagram
  participant TG as TaskGroup
  participant G as 강남점
  participant J as 제주점
  participant B as 부산점
  TG->>G: 시작
  TG->>J: 시작
  TG->>B: 시작
  G-->>TG: 0.05초 완료
  J-->>TG: 0.1초 ConnectionError
  TG->>B: cancel() 남은 팀원 취소
  B-->>TG: CancelledError로 종료
  Note over TG: 모두 멈춘 뒤 ExceptionGroup 발생
```

1. 강남점은 0.05초에 정상 완료했습니다.
2. 0.1초에 제주점이 실패하자 TaskGroup이 **아직 돌고 있는 부산점을 취소**했습니다.
3. 모든 팀원이 멈춘 것을 확인한 뒤, 실패들을 **`ExceptionGroup`**(여러 예외를 한 묶음으로 담는 예외, 3.11+)에 담아 던졌습니다.
4. `except* ConnectionError`가 묶음 안의 `ConnectionError`만 골라 받았습니다.

`except*`(별표 붙은 except, 3.11+)는 ExceptionGroup 안에서 해당 종류의 예외만 골라냅니다. `eg.exceptions`는 골라낸 예외들의 튜플입니다. 여러 태스크가 동시에 실패할 수 있으므로 반복문으로 하나씩 처리합니다.

`except*` 없이 두면 트레이스백이 어떻게 생겼는지도 봐 둡니다. 두 매장이 모두 실패하는 코드입니다.

```python
# taskgroup_raw.py
import asyncio


async def fail(store):
    await asyncio.sleep(0.1)
    raise ConnectionError(f"{store} 서버 응답 없음")


async def main():
    async with asyncio.TaskGroup() as tg:
        tg.create_task(fail("제주점"))
        tg.create_task(fail("울산점"))


asyncio.run(main())
```

```text
  + Exception Group Traceback (most recent call last):
  |   File "C:\py-practice\taskgroup_raw.py", line 16, in <module>
  |     asyncio.run(main())
  |     ~~~~~~~~~~~^^^^^^^^
  |   File "C:\Python313\Lib\asyncio\runners.py", line 195, in run
  |     return runner.run(main)
  |            ~~~~~~~~~~^^^^^^
  |   File "C:\Python313\Lib\asyncio\runners.py", line 118, in run
  |     return self._loop.run_until_complete(task)
  |            ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
  |   File "C:\Python313\Lib\asyncio\base_events.py", line 719, in run_until_complete
  |     return future.result()
  |            ~~~~~~~~~~~~~^^
  |   File "C:\py-practice\taskgroup_raw.py", line 11, in main
  |     async with asyncio.TaskGroup() as tg:
  |                ~~~~~~~~~~~~~~~~~^^
  |   File "C:\Python313\Lib\asyncio\taskgroups.py", line 71, in __aexit__
  |     return await self._aexit(et, exc)
  |            ^^^^^^^^^^^^^^^^^^^^^^^^^^
  |   File "C:\Python313\Lib\asyncio\taskgroups.py", line 173, in _aexit
  |     raise BaseExceptionGroup(
  |     ...<2 lines>...
  |     ) from None
  | ExceptionGroup: unhandled errors in a TaskGroup (2 sub-exceptions)
  +-+---------------- 1 ----------------
    | Traceback (most recent call last):
    |   File "C:\py-practice\taskgroup_raw.py", line 7, in fail
    |     raise ConnectionError(f"{store} 서버 응답 없음")
    | ConnectionError: 제주점 서버 응답 없음
    +---------------- 2 ----------------
    | Traceback (most recent call last):
    |   File "C:\py-practice\taskgroup_raw.py", line 7, in fail
    |     raise ConnectionError(f"{store} 서버 응답 없음")
    | ConnectionError: 울산점 서버 응답 없음
    +------------------------------------
```

**ExceptionGroup 트레이스백 읽는 법**:

- 바깥 상자(`+ Exception Group Traceback`)는 묶음이 어디서 던져졌는지(`async with asyncio.TaskGroup()` 줄)를 보여 줍니다. 마지막 줄 `ExceptionGroup: unhandled errors in a TaskGroup (2 sub-exceptions)`는 "처리되지 않은 오류가 2개 들어 있다"는 뜻입니다.
- 그 아래 `---- 1 ----`, `---- 2 ----` 칸마다 **실제 원인**이 하나씩 들어 있습니다. 진짜 고칠 곳은 이 안쪽 칸입니다.

| 비교 | `gather` | `TaskGroup` (3.11+) |
|---|---|---|
| 하나가 실패하면 | 첫 예외를 바로 던짐, 나머지는 **계속 돌아감** | 나머지를 **취소**하고 모두 멈춘 뒤 던짐 |
| 여러 개가 실패하면 | 첫 예외만 보임 | 모두 `ExceptionGroup`에 담김 |
| 실패를 결과로 받기 | `return_exceptions=True` | 지원 안 함(각 코루틴 안에서 `try`로 처리) |
| 권장 | 3.10 이하, "되는 것만 모으기" | 3.11 이상의 새 코드 기본값 |

공식 문서도 새 코드에서는 `create_task`를 흩어 쓰기보다 `TaskGroup`을 쓰라고 권합니다. 주인 없는 태스크가 생기지 않기 때문입니다. 하나가 실패해도 나머지를 계속하고 싶다면, 각 코루틴 안에서 예외를 잡아 "실패 결과"를 돌려주도록 만들면 TaskGroup에서도 그렇게 동작합니다(직접 해 보기 3번이 그 모양입니다).

### 취소와 정리: CancelledError

`task.cancel()`, TaskGroup의 팀원 취소, 타임아웃은 모두 같은 방식으로 동작합니다. 태스크가 멈춰 있는 `await` 지점에 **`asyncio.CancelledError`를 던져 넣습니다**.

```python
# cancel_cleanup.py
import asyncio


async def long_upload():
    print("업로드 시작")
    try:
        await asyncio.sleep(10)
        print("업로드 완료")
    except asyncio.CancelledError:
        print("취소 신호를 받음 → 임시 파일 정리")
        raise
    finally:
        print("연결 닫기")


async def main():
    try:
        async with asyncio.timeout(0.5):
            await long_upload()
    except TimeoutError:
        print("0.5초 제한에 걸려 업로드를 중단했습니다")


asyncio.run(main())
```

```text
업로드 시작
취소 신호를 받음 → 임시 파일 정리
연결 닫기
0.5초 제한에 걸려 업로드를 중단했습니다
```

지킬 규칙:

- 정리 작업(파일 닫기, 연결 닫기)은 `finally`나 `async with`에 둡니다. 취소되어도 실행됩니다.
- `except asyncio.CancelledError:`로 잡았다면 정리 후 **반드시 `raise`로 다시 올립니다**. 삼켜 버리면 TaskGroup과 timeout이 "취소가 끝났다"는 것을 알 수 없어 오동작합니다.
- `CancelledError`는 `Exception`이 아니라 `BaseException`을 상속합니다(3.8부터). 그래서 `except Exception:`으로는 잡히지 않습니다. 이것은 의도된 설계이니 `except BaseException:`으로 잡아 삼키지 않습니다.

### asyncio.timeout: 시간 제한 (3.11+)

```python
# timeout_demo.py
import asyncio


async def fetch_report(seconds):
    await asyncio.sleep(seconds)
    return "매출 보고서"


async def main():
    try:
        async with asyncio.timeout(1):       # 3.11+: 이 블록 전체에 1초 제한
            report = await fetch_report(0.5)
            print("1번째:", report)
            report = await fetch_report(2)
            print("2번째:", report)
    except TimeoutError:
        print("1초 안에 끝나지 않아 포기했습니다")

    try:
        report = await asyncio.wait_for(fetch_report(2), timeout=0.5)
    except TimeoutError:
        print("wait_for: 0.5초 초과")


asyncio.run(main())
```

```text
1번째: 매출 보고서
1초 안에 끝나지 않아 포기했습니다
wait_for: 0.5초 초과
```

- `async with asyncio.timeout(초):`는 **블록 전체**에 시간 제한을 겁니다. 첫 번째 0.5초가 지나고 두 번째에서 남은 0.5초를 넘기자 블록 안의 `await`가 취소되고, 블록을 나올 때 `TimeoutError`로 바뀌어 던져집니다.
- `asyncio.wait_for(코루틴, timeout=초)`는 코루틴 **하나**에 제한을 거는 예전 방식입니다(3.10 이하에서도 동작).
- 3.11부터 asyncio의 시간 초과 예외는 내장 `TimeoutError`입니다. 3.10 이하에서는 `asyncio.TimeoutError`로 잡아야 했고, 3.11부터 둘은 같은 클래스입니다.
- `asyncio.timeout(None)`은 제한 없음, `asyncio.timeout_at(시각)`은 "이 시각까지"라는 뜻입니다.

외부 서버를 부르는 코드에는 **반드시 타임아웃을 겁니다**. 상대가 응답하지 않으면 프로그램이 영원히 기다리기 때문입니다.

### Semaphore: 동시 실행 수 제한

`gather`로 요청 1000개를 한꺼번에 보내면 상대 서버가 감당하지 못하거나 요청 제한(rate limit)으로 차단될 수 있습니다. `asyncio.Semaphore(n)`은 "동시에 n개까지만" 들어갈 수 있는 문입니다.

```python
# semaphore_demo.py
import asyncio
import time

START = time.perf_counter()


def now():
    return f"{time.perf_counter() - START:.1f}초"


async def call_api(sem, no):
    async with sem:                      # 빈자리가 날 때까지 기다렸다가 들어갑니다
        print(f"[{now()}] {no}번 요청 시작")
        await asyncio.sleep(1)           # API 응답 대기
        return no


async def main():
    sem = asyncio.Semaphore(3)           # 동시에 최대 3개까지만
    results = await asyncio.gather(*(call_api(sem, i) for i in range(1, 8)))
    print(f"[{now()}] 완료: {results}")


asyncio.run(main())
```

```text
[0.0초] 1번 요청 시작
[0.0초] 2번 요청 시작
[0.0초] 3번 요청 시작
[1.0초] 4번 요청 시작
[1.0초] 5번 요청 시작
[1.0초] 6번 요청 시작
[2.0초] 7번 요청 시작
[3.0초] 완료: [1, 2, 3, 4, 5, 6, 7]
```

코루틴 7개를 한꺼번에 `gather`에 넣었지만, 실제 요청은 3개씩 1초 간격으로 시작되었습니다. `async with sem:`에 들어갈 때 남은 자리를 하나 쓰고, 나올 때 돌려줍니다. 자리가 없으면 `await`하며 기다리므로 루프를 막지 않습니다.

- Semaphore는 `main` 안에서(이벤트 루프가 돌고 있을 때) 만들고, 같은 객체를 모든 코루틴에 넘깁니다. 코루틴마다 새로 만들면 각자 자기 자리 3개를 가져서 제한이 되지 않습니다.
- 스레드용 `threading.Semaphore`와 이름이 같지만 다른 클래스입니다. asyncio에서는 `asyncio.Semaphore`를 씁니다.

### as_completed: 끝나는 순서대로

```python
# as_completed_demo.py
import asyncio


async def fetch_sales(store, seconds):
    await asyncio.sleep(seconds)
    return store, int(seconds * 1_000_000)


async def main():
    coros = [fetch_sales("강남점", 0.3), fetch_sales("판교점", 0.1), fetch_sales("부산점", 0.2)]
    for next_done in asyncio.as_completed(coros):   # 끝나는 순서대로
        store, sales = await next_done
        print(f"{store}: {sales:,}원")


asyncio.run(main())
```

```text
판교점: 100,000원
부산점: 200,000원
강남점: 300,000원
```

02 레슨의 `concurrent.futures.as_completed`와 같은 역할입니다. 반복할 때마다 "다음에 끝나는 것"을 `await`로 받습니다. 진행률 표시나 "먼저 온 결과부터 저장"에 씁니다. 3.13부터는 `async for task in asyncio.as_completed(...)`로도 쓸 수 있습니다.

### 실제 HTTP 요청: httpx.AsyncClient

지금까지는 `asyncio.sleep`으로 흉내만 냈습니다. 이제 내 PC에 작은 웹 서버를 띄우고 실제로 요청을 보냅니다. 외부 서비스에 의존하지 않으므로 언제 실행해도 같은 결과를 얻을 수 있습니다.

**1) 서버 준비.** `C:\py-practice\site` 폴더에 매장별 JSON 파일 다섯 개를 만듭니다. 내용은 이렇습니다(이 예제에서 쓴 값).

```json
{"store": "gangnam", "sales": 472600}
```

`gangnam.json`(472600), `pangyo.json`(2437800), `busan.json`(2711600), `daejeon.json`(1545400), `gwangju.json`(318800)을 같은 모양으로 만듭니다. `jeju.json`은 일부러 만들지 않습니다.

**2) 서버 띄우기.** 터미널 하나를 열어 표준 라이브러리의 간이 웹 서버를 띄웁니다. 이 서버는 학습 · 테스트용이며 실제 서비스에 쓰면 안 됩니다.

::: code-group

```powershell [Windows]
cd C:\py-practice\site
py -m http.server 8000 --bind 127.0.0.1
```

```bash [macOS/Linux]
cd ~/py-practice/site
python3 -m http.server 8000 --bind 127.0.0.1
```

:::

`--bind 127.0.0.1`은 내 PC 안에서만 접속할 수 있게 합니다. 생략하면 같은 네트워크의 다른 PC에서도 이 폴더를 볼 수 있으니 붙여 둡니다.

**3) httpx 설치.** 다른 터미널에서 가상 환경을 켜고 설치합니다.

```powershell
pip install httpx
```

**4) 동시 요청 코드.**

```python
# http_async.py
import asyncio
import time

import httpx

BASE = "http://127.0.0.1:8000"
STORES = ["gangnam", "pangyo", "busan", "daejeon", "gwangju", "jeju"]  # jeju 파일은 없습니다


async def fetch(client, sem, store):
    async with sem:
        resp = await client.get(f"{BASE}/{store}.json")
        resp.raise_for_status()          # 4xx·5xx면 httpx.HTTPStatusError
        return resp.json()


async def main():
    sem = asyncio.Semaphore(3)
    start = time.perf_counter()
    async with httpx.AsyncClient(timeout=5) as client:
        results = await asyncio.gather(
            *(fetch(client, sem, s) for s in STORES),
            return_exceptions=True,
        )
    for store, r in zip(STORES, results):
        if isinstance(r, Exception):
            print(f"{store}: 실패 ({type(r).__name__})")
        else:
            print(f"{store}: {r['sales']:,}원")
    print(f"{time.perf_counter() - start:.2f}초")


asyncio.run(main())
```

```text
gangnam: 472,600원
pangyo: 2,437,800원
busan: 2,711,600원
daejeon: 1,545,400원
gwangju: 318,800원
jeju: 실패 (HTTPStatusError)
1.63초
```

(걸린 시간은 PC마다 다릅니다.)

- `httpx.AsyncClient`는 `async with`로 열고 닫습니다. 클라이언트 하나를 **모든 요청이 함께 써야** 연결을 재사용해 빠릅니다. 요청마다 새로 만들지 않습니다.
- `timeout=5`: 응답이 5초 안에 오지 않으면 `httpx.TimeoutException`을 냅니다. httpx는 기본값도 5초이지만 명시해 두는 편이 읽기 좋습니다.
- `await client.get(...)`: 응답을 기다리는 동안 루프가 다른 요청을 처리합니다. `requests.get()`을 썼다면 04 레슨의 블로킹 함정에 빠졌을 것입니다.
- `resp.raise_for_status()`: 없는 파일 `jeju.json`은 404 응답이 오는데, 이 줄이 `HTTPStatusError`로 바꿔 줍니다.
- `Semaphore(3)`으로 동시에 3개씩만 요청하고, `return_exceptions=True`로 실패한 매장만 따로 표시했습니다.

서버를 띄운 터미널에는 요청마다 `"GET /pangyo.json HTTP/1.1" 200 -` 같은 접속 기록이 찍힙니다. 실습이 끝나면 서버 터미널에서 **`Ctrl+C`로 서버를 꼭 종료**합니다.

httpx의 자세한 사용법(헤더, 쿼리 문자열, POST, 인증)은 [웹 요청: requests · httpx로 API 쓰기](../part10-practice/03-http-api)에서 다룹니다. 실제 API 키가 필요한 서비스라면 키를 코드에 쓰지 말고 `os.environ["CAFE_API_KEY"]`처럼 환경 변수에서 읽습니다.

### 실무 패턴 정리

```mermaid
flowchart TD
  a["요청 목록"] --> b["Semaphore로<br/>동시 수 제한"]
  b --> c["요청마다<br/>asyncio.timeout"]
  c --> d{"성공?"}
  d -->|"예"| e["결과 저장"]
  d -->|"시간 초과 · 일시 오류"| f["잠깐 쉬고 재시도<br/>(최대 n번)"]
  f --> c
  d -->|"n번 모두 실패"| g["실패 목록에 기록"]
  e --> h["TaskGroup 또는<br/>gather(return_exceptions=True)로 모으기"]
  g --> h
```

실무에서 외부 API를 대량으로 부를 때는 이 네 가지를 함께 씁니다. **동시 수 제한(Semaphore) → 요청별 타임아웃 → 일시적 실패는 재시도 → 결과와 실패를 모으기.** 재시도 코드는 직접 해 보기 5번에서 만듭니다.

## 자주 하는 실수

### 실수 1: `asyncio.timeout`을 `with`로 쓰기

```python
# timeout_wrong.py
import asyncio


async def main():
    with asyncio.timeout(1):   # async with 가 아니라 with
        await asyncio.sleep(0.1)


asyncio.run(main())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\timeout_wrong.py", line 10, in <module>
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
  File "C:\py-practice\timeout_wrong.py", line 6, in main
    with asyncio.timeout(1):   # async with 가 아니라 with
         ~~~~~~~~~~~~~~~^^^
TypeError: 'Timeout' object does not support the context manager protocol
```

- **원인**: `asyncio.timeout()`, `asyncio.TaskGroup()`, `asyncio.Semaphore`, `httpx.AsyncClient`는 **비동기 컨텍스트 매니저**라서 `async with`로만 쓸 수 있습니다.
- **해결**: `async with asyncio.timeout(1):`로 고칩니다. "asyncio에서 온 것은 `async with`"라고 기억해 두면 대부분 맞습니다.

### 실수 2: `return_exceptions=True` 결과를 거르지 않기

```python
results = await asyncio.gather(..., return_exceptions=True)
total = sum(r["sales"] for r in results)  # 예외 객체에 ["sales"]를 하면?
```

이렇게 쓰면 결과에 섞인 예외 객체에 `["sales"]`를 적용하다 `TypeError`가 납니다(예: `'HTTPStatusError' object is not subscriptable`). 원래 오류가 아니라 엉뚱한 오류가 나서 원인을 찾기 어렵습니다.

- **원인**: `return_exceptions=True`는 예외를 던지지 않고 결과 자리에 넣어 줄 뿐입니다.
- **해결**: 결과를 쓰기 전에 `isinstance(r, Exception)`으로 성공과 실패를 나눕니다.

### 실수 3: CancelledError를 잡아서 삼키기

```python
async def worker():
    try:
        await asyncio.sleep(10)
    except asyncio.CancelledError:
        print("취소됐지만 무시하고 계속")   # raise가 없음
```

- **원인**: 취소를 삼키면 `task.cancel()`을 부른 쪽, TaskGroup, `asyncio.timeout`이 "취소가 완료되었다"는 것을 알 수 없습니다. 타임아웃이 `TimeoutError`로 바뀌지 않거나, 프로그램이 끝나지 않고 매달리는 문제가 생깁니다.
- **해결**: 정리할 일이 있으면 `finally`에 두고, `CancelledError`를 잡았다면 마지막에 꼭 `raise`합니다.

### 실수 4: 코루틴마다 Semaphore를 새로 만들기

```python
async def call_api(no):
    sem = asyncio.Semaphore(3)   # 코루틴마다 새 의자 3개
    async with sem:
        ...
```

- **원인**: 코루틴마다 자기 Semaphore를 가지므로 누구도 기다리지 않습니다. 7개를 넣으면 7개가 한꺼번에 나갑니다. 오류가 없어서 알아채기 어렵습니다.
- **해결**: `main`에서 하나만 만들어 모든 코루틴에 인수로 넘깁니다(본문 `semaphore_demo.py`처럼).

## 직접 해 보기

### 문제 1 ⭐ 프린터 상태 점검

프린터 1~6번을 점검하는 `check_printer(no)`가 `0.1 * no`초 뒤 번호를 돌려주되, 번호가 3의 배수면 `OSError("N번 프린터 용지 없음")`을 냅니다. `gather(..., return_exceptions=True)`로 모두 점검하고 정상 프린터 목록과 문제 메시지를 따로 찍으세요.

::: details 정답 보기
```python
# ex5_count.py
import asyncio


async def check_printer(no):
    await asyncio.sleep(0.1 * no)
    if no % 3 == 0:
        raise OSError(f"{no}번 프린터 용지 없음")
    return no


async def main():
    results = await asyncio.gather(*(check_printer(n) for n in range(1, 7)), return_exceptions=True)
    ok = [r for r in results if not isinstance(r, Exception)]
    errors = [r for r in results if isinstance(r, Exception)]
    print(f"정상 {len(ok)}대: {ok}")
    for e in errors:
        print("문제:", e)


asyncio.run(main())
```

```text
정상 4대: [1, 2, 4, 5]
문제: 3번 프린터 용지 없음
문제: 6번 프린터 용지 없음
```
:::

### 문제 2 ⭐⭐ TaskGroup으로 가격 모으기

메뉴 세 개의 가격을 0.2초씩 걸리는 `get_price(menu)`로 조회합니다. `TaskGroup` 안에서 `{메뉴: 태스크}` 딕셔너리를 만들고, 블록을 나온 뒤 메뉴별 가격과 합계를 찍으세요.

::: details 정답 보기
```python
# ex5_taskgroup.py
import asyncio

PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}


async def get_price(menu):
    await asyncio.sleep(0.2)
    return PRICES[menu]


async def main():
    async with asyncio.TaskGroup() as tg:
        tasks = {menu: tg.create_task(get_price(menu)) for menu in PRICES}
    total = 0
    for menu, task in tasks.items():
        print(f"{menu}: {task.result():,}원")
        total += task.result()
    print(f"합계: {total:,}원")


asyncio.run(main())
```

```text
아메리카노: 4,500원
카페라테: 5,000원
녹차: 4,800원
합계: 14,300원
```

`async with` 블록을 나온 시점에는 모든 태스크가 끝나 있으므로 `task.result()`를 바로 불러도 됩니다. 세 조회가 동시에 진행되어 전체 약 0.2초에 끝납니다.
:::

### 문제 3 ⭐⭐ 매장별 시간 제한

매장마다 응답 시간이 다른 `fetch(store)`(강남점 0.2초, 판교점 0.8초, 부산점 0.4초)를 0.5초 제한으로 부르는 `fetch_with_limit(store, limit)`를 만드세요. 시간을 넘기면 예외 대신 "판교점 시간 초과"를 돌려주게 하고, 세 매장을 `gather`로 동시에 부르세요.

::: details 정답 보기
```python
# ex5_timeout.py
import asyncio

DELAY = {"강남점": 0.2, "판교점": 0.8, "부산점": 0.4}


async def fetch(store):
    await asyncio.sleep(DELAY[store])
    return f"{store} 응답"


async def fetch_with_limit(store, limit):
    try:
        async with asyncio.timeout(limit):
            return await fetch(store)
    except TimeoutError:
        return f"{store} 시간 초과"


async def main():
    results = await asyncio.gather(*(fetch_with_limit(s, 0.5) for s in DELAY))
    print(results)


asyncio.run(main())
```

```text
['강남점 응답', '판교점 시간 초과', '부산점 응답']
```

타임아웃을 매장별 코루틴 **안쪽**에 걸었으므로 판교점만 포기하고 나머지는 정상 결과를 받았습니다. `gather` 전체를 `asyncio.timeout`으로 감쌌다면 판교점 때문에 전체가 실패했을 것입니다. 이 함수는 예외를 밖으로 내보내지 않으므로 `TaskGroup` 안에서 써도 다른 태스크가 취소되지 않습니다.
:::

### 문제 4 ⭐⭐ 문자 발송 동시 2건 제한

1초 걸리는 `send_sms(sem, no)` 6건을 `Semaphore(2)`로 동시에 2건씩만 보내고, 결과와 전체 시간을 찍으세요. 시간이 얼마나 나와야 하는지 먼저 예상해 보세요.

::: details 정답 보기
```python
# ex5_sem.py
import asyncio
import time


async def send_sms(sem, no):
    async with sem:
        await asyncio.sleep(1)
        return no


async def main():
    sem = asyncio.Semaphore(2)
    start = time.perf_counter()
    done = await asyncio.gather(*(send_sms(sem, n) for n in range(6)))
    print(done, f"{time.perf_counter() - start:.1f}초")


asyncio.run(main())
```

```text
[0, 1, 2, 3, 4, 5] 3.0초
```

6건을 2건씩 보내므로 1초씩 세 번, 약 3초입니다.
:::

### 문제 5 ⭐⭐⭐ 타임아웃 + 재시도

처음 두 번은 2초 걸리고 세 번째는 0.1초 걸리는 서버 `flaky_fetch()`가 있습니다. 시도마다 0.5초 제한을 걸고, 시간 초과면 `0.1 * 시도번호`초 쉬었다가 최대 3번까지 다시 시도하는 `fetch_with_retry()`를 만드세요. 3번 모두 실패하면 `TimeoutError`를 냅니다.

::: details 정답 보기
```python
# ex5_retry.py
import asyncio

attempt_delays = iter([2.0, 2.0, 0.1])  # 처음 두 번은 느리고 세 번째는 빠른 서버


async def flaky_fetch():
    await asyncio.sleep(next(attempt_delays))
    return "주문 목록"


async def fetch_with_retry(retries=3, limit=0.5):
    for attempt in range(1, retries + 1):
        try:
            async with asyncio.timeout(limit):
                result = await flaky_fetch()
            print(f"{attempt}번째 시도 성공")
            return result
        except TimeoutError:
            print(f"{attempt}번째 시도 시간 초과")
            await asyncio.sleep(0.1 * attempt)   # 조금씩 더 오래 쉬고 다시 시도
    raise TimeoutError(f"{retries}번 모두 실패")


print(asyncio.run(fetch_with_retry()))
```

```text
1번째 시도 시간 초과
2번째 시도 시간 초과
3번째 시도 성공
주문 목록
```

재시도 사이의 대기 시간을 점점 늘리는 것을 **백오프**(backoff)라고 합니다. 문제가 생긴 서버에 곧바로 다시 몰려가지 않게 해 줍니다. 실무에서는 대기 시간을 두 배씩 늘리고(지수 백오프) 약간의 무작위 값을 더합니다. 재시도는 같은 요청을 여러 번 보내도 결과가 같은 작업(조회 등)에만 씁니다. 결제 · 주문 생성처럼 두 번 실행되면 안 되는 작업을 무작정 재시도하면 중복 결제가 생길 수 있습니다.
:::

## 확인 퀴즈

1. `gather`에서 한 코루틴이 예외를 내면 나머지 코루틴은 어떻게 되나요? `TaskGroup`은 어떻게 다른가요?
2. `except*`는 언제 쓰고, `eg.exceptions`에는 무엇이 들어 있나요?
3. `CancelledError`를 잡았을 때 꼭 해야 하는 일은 무엇인가요?
4. `asyncio.timeout()`과 `asyncio.wait_for()`의 차이는 무엇인가요? 둘 다 어느 버전부터 쓸 수 있나요?
5. Semaphore를 코루틴마다 새로 만들면 왜 제한이 걸리지 않나요?

::: details 정답 보기
1. `gather`는 첫 예외를 바로 던지고 나머지는 취소하지 않아 계속 돕니다(`return_exceptions=True`면 예외를 결과로 담고 모두 기다림). `TaskGroup`은 나머지 태스크를 취소하고, 모두 멈춘 뒤 실패들을 `ExceptionGroup`에 담아 던집니다.
2. `ExceptionGroup`(TaskGroup이 던지는 예외 묶음)에서 특정 종류의 예외만 골라 처리할 때 씁니다(3.11+). `eg.exceptions`에는 골라낸 예외 객체들의 튜플이 들어 있습니다.
3. 정리 후 `raise`로 다시 올려야 합니다. 삼키면 취소를 요청한 쪽, TaskGroup, timeout이 오동작합니다.
4. `asyncio.timeout()`은 `async with` 블록 전체에 제한을 거는 3.11+ 방식이고, `asyncio.wait_for()`는 코루틴 하나에 제한을 거는 예전 방식으로 3.10 이하에서도 됩니다. 3.11부터 둘 다 시간 초과 시 내장 `TimeoutError`를 냅니다.
5. 각 코루틴이 자기만의 자리 n개를 가지므로 누구도 기다릴 일이 없기 때문입니다. 하나를 만들어 모두가 함께 써야 합니다.
:::

## 정리

- `gather`는 기본적으로 첫 예외를 바로 던지고 나머지는 내버려 둡니다. `return_exceptions=True`로 실패를 결과로 받을 수 있지만 반드시 `isinstance`로 거릅니다.
- 3.11+ 새 코드는 `TaskGroup`을 기본으로 씁니다. 하나가 실패하면 나머지를 취소하고, 실패들을 `ExceptionGroup`으로 던지며, `except*`로 골라 받습니다.
- 취소는 `await` 지점에 `CancelledError`로 전달됩니다. 정리는 `finally`에 두고, 잡았다면 다시 `raise`합니다.
- 외부 호출에는 `async with asyncio.timeout(초):`(3.11+) 또는 `asyncio.wait_for`로 항상 시간 제한을 겁니다.
- `asyncio.Semaphore(n)`으로 동시 실행 수를 제한합니다. 하나를 만들어 함께 씁니다.
- 실제 HTTP는 `httpx.AsyncClient` 하나를 `async with`로 열어 함께 쓰고, Semaphore · 타임아웃 · 재시도를 조합합니다.

## 다음 단계

동시성은 여기까지입니다. [정규식 심화: 그룹 · 전후방 탐색 · 플래그](./06-regex-advanced)에서 주제를 바꿔, 복잡한 문자열을 정확하게 골라내는 정규식 기법을 배웁니다.
