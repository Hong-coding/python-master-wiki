---
title: 'Part 8. 고급: 동시성과 정규식 심화'
---

# Part 8. 고급: 동시성과 정규식 심화

지금까지 만든 프로그램은 모두 **한 번에 한 가지 일**만 했습니다. 파일 하나를 다 읽어야 다음 파일을 읽고, 서버 응답을 기다리는 동안에는 아무것도 하지 않았습니다. 이 파트에서는 여러 일을 겹쳐서 처리하는 세 가지 방법, 곧 **스레드(threading) · 프로세스(multiprocessing) · asyncio**를 배우고, 각각이 어떤 작업에 맞는지 **직접 시간을 재어 가며** 확인합니다.

마지막 레슨에서는 Part 5에서 맛본 정규식을 한 단계 더 깊이 다룹니다. 그룹 · 이름 있는 그룹 · 전방/후방 탐색 · 플래그를 써서 로그, 주문 문자열, 한글 텍스트처럼 복잡한 문자열을 정확하게 골라내는 방법을 익힙니다.

## 이 파트가 왜 필요한가요?

실무 프로그램이 느린 이유는 대부분 둘 중 하나입니다.

- **기다리느라 느린 경우**: 웹 API 응답, 데이터베이스 조회, 파일 다운로드처럼 바깥의 무언가를 기다리는 시간이 대부분인 작업입니다. 이것을 **I/O 바운드**(입출력에 묶인) 작업이라고 부릅니다. 기다리는 동안 다른 요청을 보내 두면 전체 시간이 크게 줄어듭니다.
- **계산하느라 느린 경우**: 큰 숫자 계산, 이미지 변환, 대량 데이터 가공처럼 CPU가 쉬지 않고 일하는 작업입니다. 이것을 **CPU 바운드** 작업이라고 부릅니다. 이때는 CPU 코어 여러 개에 일을 나눠야 빨라집니다.

두 경우에 맞는 도구가 다릅니다. 잘못 고르면 코드는 복잡해졌는데 속도는 그대로이거나 오히려 느려집니다. 파이썬에는 **GIL**(Global Interpreter Lock)이라는 특별한 사정까지 있어서, "스레드를 여러 개 쓰면 무조건 빨라진다"는 다른 언어의 상식이 그대로 통하지 않습니다. 이 파트는 그 이유를 측정으로 보여 주고, 상황에 맞는 도구를 고르는 기준을 세워 줍니다.

정규식 심화는 로그 분석, 데이터 정제, 입력 검증처럼 문자열을 다루는 실무에서 매일 쓰입니다. Part 10의 [로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer) 프로젝트에서도 이 레슨의 기법을 그대로 씁니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 동시성 개념<br/>프로세스 · 스레드 · GIL"] --> l2["02 threading과<br/>concurrent.futures"]
  l2 --> l3["03 multiprocessing과<br/>free-threaded 빌드"]
  l1 --> l4["04 asyncio 기초<br/>async · await"]
  l4 --> l5["05 asyncio 실전<br/>gather · TaskGroup · 타임아웃"]
  l3 --> pick{"작업 성격에 맞는<br/>도구 고르기"}
  l5 --> pick
  l6["06 정규식 심화<br/>그룹 · 전후방 탐색 · 플래그"]
```

01에서 동시성과 병렬성, 프로세스와 스레드, I/O 바운드와 CPU 바운드, GIL을 먼저 정리합니다. 그다음 길이 둘로 나뉩니다. 02 · 03은 운영체제가 관리하는 스레드와 프로세스를 쓰는 길이고, 04 · 05는 한 스레드 안에서 이벤트 루프가 작업을 번갈아 돌리는 asyncio의 길입니다. 두 길을 모두 걸은 뒤에는 "이 작업은 무엇으로 처리할까?"를 스스로 고를 수 있습니다. 06 정규식 심화는 앞 레슨과 독립적이므로 따로 읽어도 됩니다.

도구 고르는 기준을 미리 한 장으로 보면 이렇습니다.

```mermaid
flowchart TD
  q1{"무엇을 기다리나요?"} -->|"네트워크 · 파일 · DB 응답"| io["I/O 바운드"]
  q1 -->|"CPU 계산"| cpu["CPU 바운드"]
  io --> q2{"동시에 수백 개 이상?<br/>async 라이브러리가 있나?"}
  q2 -->|"예"| aio["asyncio"]
  q2 -->|"아니오 · 기존 동기 코드"| thr["ThreadPoolExecutor"]
  cpu --> proc["ProcessPoolExecutor<br/>(또는 free-threaded 빌드)"]
```

기다리는 일이 많으면 스레드나 asyncio, 계산이 많으면 프로세스를 씁니다. 이 그림의 근거는 01~05 레슨에서 하나씩 측정으로 확인합니다.

## 레슨 목록

<PartLessons dir="part8-advanced" />

## 이 파트를 마치면 할 수 있는 것

- 동시성과 병렬성, 프로세스와 스레드의 차이를 그림으로 설명할 수 있습니다.
- 내 작업이 I/O 바운드인지 CPU 바운드인지 `time.perf_counter()`로 재어 판단할 수 있습니다.
- GIL이 무엇이고 왜 CPU 작업을 스레드로 나눠도 빨라지지 않는지 설명할 수 있습니다.
- `threading.Thread` · `join` · `Lock` · `queue.Queue`로 스레드를 안전하게 다루고, 경쟁 상태를 재현하고 고칠 수 있습니다.
- `ThreadPoolExecutor` · `ProcessPoolExecutor`의 `map` · `submit` · `as_completed`로 작업을 나눠 맡길 수 있습니다.
- Windows에서 multiprocessing을 쓸 때 `if __name__ == "__main__":`이 왜 꼭 필요한지 설명할 수 있습니다.
- free-threaded 빌드(3.13 실험적, 3.14부터 공식 지원)의 의미와 현재 상태를 알고, `sys._is_gil_enabled()`로 확인할 수 있습니다.
- `async def` · `await` · `asyncio.run` · `gather` · `create_task` · `TaskGroup` · `asyncio.timeout` · `Semaphore`로 비동기 코드를 쓸 수 있습니다.
- 이벤트 루프를 막는 코드를 알아보고 `asyncio.to_thread`로 피할 수 있습니다.
- 이름 있는 그룹 · 역참조 · 게으른 수량자 · 전후방 탐색 · `re.VERBOSE`를 써서 복잡한 정규식을 읽기 좋게 쓸 수 있고, ReDoS 위험을 알아볼 수 있습니다.

## 시작하기 전에

- Part 7까지 끝냈다고 가정합니다. 특히 [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator), [컨텍스트 매니저와 with](../part7-intermediate/03-context-manager), [실행 진입점(main 검사)과 패키지 구조](../part5-modules/02-main-package), [정규식 기초: re 모듈](../part5-modules/04-re-basics)을 다시 보고 오면 좋습니다.
- 예제는 Python 3.13에서 실행해 확인했습니다. 3.11 이상이면 대부분 그대로 동작하고, `TaskGroup` · `asyncio.timeout`은 3.11부터 쓸 수 있습니다.
- 실습 폴더는 `C:\py-practice`(macOS/Linux는 `~/py-practice`)입니다. 이 파트의 예제는 모두 표준 라이브러리만 씁니다. 05 레슨의 HTTP 예제만 `httpx`를 쓰며, 가상 환경에 설치합니다.
- 실행 시간을 재는 예제가 많습니다. **측정 수치는 PC의 CPU · 코어 수 · 그 순간 돌고 있는 다른 프로그램에 따라 달라집니다.** 문서의 수치와 똑같이 나오지 않아도 정상이며, 숫자 자체보다 "몇 배 차이 나는지", "줄었는지 그대로인지"를 보면 됩니다.

## 막힐 때 팁

- **프로그램이 끝나지 않고 멈춰 있어요.** 스레드가 `queue.get()`에서 영원히 기다리거나, 자물쇠(Lock)를 잡은 채 다시 잡으려 하는 경우가 흔합니다. `Ctrl+C`로 멈춘 뒤 트레이스백에 찍힌 줄을 봅니다. Windows에서 스레드가 멈춰 `Ctrl+C`도 안 들으면 터미널을 닫습니다.
- **multiprocessing 예제가 무한히 프로세스를 만들거나 `RuntimeError`가 나요.** `if __name__ == "__main__":` 아래에 실행 코드를 넣었는지 확인합니다(03 레슨).
- **`RuntimeWarning: coroutine '...' was never awaited`가 나와요.** `async def` 함수를 부르면서 `await`를 빠뜨렸습니다(04 레슨).
- **asyncio인데 하나도 빨라지지 않아요.** 코루틴 안에서 `time.sleep()`이나 `requests.get()` 같은 막는(blocking) 함수를 썼을 가능성이 큽니다(04 레슨의 이벤트 루프 블로킹 함정).
- **정규식이 너무 많이 잡거나 하나도 안 잡혀요.** [regex101.com](https://regex101.com/) 같은 정규식 시험 사이트에서 Flavor를 Python으로 두고 한 부분씩 시험합니다. 회사 데이터나 개인정보가 든 문자열은 이런 외부 사이트에 붙여 넣지 말고, 가짜 데이터로 바꿔서 시험합니다.

## 다음 단계

[동시성 개념: 프로세스 · 스레드 · GIL](./01-concurrency-intro)부터 시작합니다.
