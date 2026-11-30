---
title: 컨텍스트 매니저와 with
---

# 컨텍스트 매니저와 with

<LessonMeta level="중급" :minutes="40" prev="함수를 감싸는 데코레이터, 클로저, functools.wraps, 인수 받는 데코레이터를 배웠습니다." />

## 이번에 배울 것

- `with` 문이 해결하는 문제: **준비(열기·잠그기)와 정리(닫기·풀기)를 반드시 짝지어 실행하기**
- **컨텍스트 매니저**(context manager)의 프로토콜: `__enter__`와 `__exit__`
- `__exit__`가 받는 예외 정보와, 예외를 삼키거나 그대로 올려 보내는 법
- `contextlib.contextmanager`로 제너레이터 함수 하나만으로 컨텍스트 매니저 만들기
- `contextlib.suppress`로 특정 예외 무시하기, `contextlib.chdir`(3.11+)
- `contextlib.ExitStack`으로 개수가 정해지지 않은 자원을 한꺼번에 관리하기

## 먼저 알아 둘 것

- `try` · `except` · `finally`([예외 처리](../part4-files-errors/01-exceptions))
- `with open(...) as f:`로 파일 열기([파일 읽기 · 쓰기](../part4-files-errors/03-file-io))
- 제너레이터 함수와 `yield`([이터레이터와 제너레이터](./01-iterator-generator))
- 데코레이터 `@` 문법([데코레이터](./02-decorator))

## 비유로 이해하기

**도서관 열람실 출입**을 떠올려 봅니다.

1. 들어갈 때 출입증을 찍습니다(준비).
2. 안에서 공부합니다(본문).
3. 나올 때 반드시 출입증을 다시 찍어야 좌석이 반납됩니다(정리).

문제는 3번을 잊는 사람이 있다는 것입니다. 급한 전화가 와서 뛰쳐나가거나(예외), 깜빡하거나요. 그래서 열람실 문에 **자동 게이트**를 달았습니다. 어떤 이유로 나가든 게이트를 통과하는 순간 좌석이 반납됩니다. `with` 문이 이 자동 게이트이고, 컨텍스트 매니저는 "들어갈 때 할 일"과 "나갈 때 할 일"을 정의한 게이트의 설정입니다.

## 개념 설명

### 왜 `with`가 필요한가

파일을 열면 닫아야 합니다. 닫지 않으면 내용이 디스크에 끝까지 기록되지 않거나, 열린 파일 수가 쌓여 운영체제 한도에 걸리거나, Windows에서는 다른 프로그램이 그 파일을 지우거나 옮길 수 없게 됩니다.

```python
# why_with.py
def save_report(path, lines):
    f = open(path, "w", encoding="utf-8")
    for line in lines:
        f.write(line.upper() + "\n")      # 숫자가 섞이면 여기서 예외
    f.close()                             # 예외가 나면 이 줄은 실행되지 않음


try:
    save_report("report.txt", ["latte", "tea", 3000])
except AttributeError as e:
    print("오류:", e)
```

```text
오류: 'int' object has no attribute 'upper'
```

예외가 나면 `f.close()`까지 가지 못하고 파일이 열린 채로 남습니다. `try`/`finally`로 고칠 수 있습니다.

```python
# try_finally.py
def save_report(path, lines):
    f = open(path, "w", encoding="utf-8")
    try:
        for line in lines:
            f.write(line.upper() + "\n")
    finally:
        f.close()                         # 예외가 나도 반드시 실행
        print("파일 닫힘:", f.closed)


try:
    save_report("report.txt", ["latte", "tea", 3000])
except AttributeError as e:
    print("오류:", e)
```

```text
파일 닫힘: True
오류: 'int' object has no attribute 'upper'
```

정확하지만 길고, 자원이 늘어날 때마다 `try`/`finally`가 겹겹이 쌓입니다. `with`는 이 패턴을 한 줄로 줄입니다.

```python
# with_open.py
def save_report(path, lines):
    with open(path, "w", encoding="utf-8") as f:
        for line in lines:
            f.write(line.upper() + "\n")
    # 블록을 빠져나오는 순간(정상이든 예외든) f가 닫힘


try:
    save_report("report.txt", ["latte", "tea", 3000])
except AttributeError as e:
    print("오류:", e)

with open("report.txt", encoding="utf-8") as f:
    print(repr(f.read()))
print("닫혔나:", f.closed)
```

```text
오류: 'int' object has no attribute 'upper'
'LATTE\nTEA\n'
닫혔나: True
```

예외가 나기 전까지 쓴 두 줄은 파일이 닫히면서 디스크에 기록되었습니다.

### 컨텍스트 매니저 프로토콜: `__enter__`와 `__exit__`

`with 표현식 as 이름:`은 내부에서 다음처럼 동작합니다.

```python
# with_expanded.py
class Gate:
    def __enter__(self):
        print("입장: 출입증 확인")
        return "좌석 12번"                    # as 뒤 이름에 들어갈 값

    def __exit__(self, exc_type, exc_value, traceback):
        print(f"퇴장: 좌석 반납 (예외 종류: {exc_type})")
        return False                          # 예외를 삼키지 않음


with Gate() as seat:
    print("공부 중...", seat)

print("---")
try:
    with Gate() as seat:
        print("공부 중...", seat)
        raise RuntimeError("급한 전화")
        print("이 줄은 실행되지 않음")
except RuntimeError as e:
    print("밖에서 받은 예외:", e)
```

```text
입장: 출입증 확인
공부 중... 좌석 12번
퇴장: 좌석 반납 (예외 종류: None)
---
입장: 출입증 확인
공부 중... 좌석 12번
퇴장: 좌석 반납 (예외 종류: <class 'RuntimeError'>)
밖에서 받은 예외: 급한 전화
```

```mermaid
sequenceDiagram
  participant W as with 문
  participant M as 컨텍스트 매니저
  W->>M: __enter__()
  M-->>W: 반환값 → as 변수
  Note over W: 본문 실행
  alt 정상 종료
    W->>M: __exit__(None, None, None)
  else 예외 발생
    W->>M: __exit__(예외 종류, 예외 값, 트레이스백)
    M-->>W: True면 예외 삼킴, False면 다시 발생
  end
```

1. `with`는 먼저 `__enter__()`를 부르고, 그 **반환값**을 `as` 뒤 이름에 넣습니다. `as`는 생략할 수 있습니다.
2. 본문을 실행합니다.
3. 본문을 빠져나올 때 **어떤 이유로든**(정상 종료, 예외, `return`, `break`) `__exit__`를 부릅니다.
4. 예외 없이 끝났으면 `__exit__`의 세 인수는 모두 `None`이고, 예외가 났으면 예외 종류·값·트레이스백이 들어옵니다.
5. `__exit__`가 참(`True`)을 돌려주면 예외를 **삼키고**, 거짓(`False`, `None`)이면 예외가 그대로 밖으로 **다시 발생**합니다.

`open()`이 돌려주는 파일 객체는 `__enter__`에서 자기 자신을, `__exit__`에서 `self.close()`를 합니다. 그래서 `with open(...) as f`의 `f`가 파일 객체입니다.

### 실전 예: 실행 시간 측정 블록

[데코레이터](./02-decorator)의 `@timer`는 함수 전체를 쟀습니다. 함수 일부만 재고 싶다면 컨텍스트 매니저가 알맞습니다.

```python
# timer_cm.py
import time


class Timer:
    def __init__(self, label):
        self.label = label
        self.elapsed = None

    def __enter__(self):
        self.start = time.perf_counter()
        return self                               # 자기 자신을 돌려주면 블록 밖에서 결과를 읽을 수 있음

    def __exit__(self, exc_type, exc_value, tb):
        self.elapsed = time.perf_counter() - self.start
        print(f"[{self.label}] {self.elapsed:.3f}초")
        return False


with Timer("원두 분쇄") as t:
    time.sleep(0.15)
with Timer("합계 계산"):
    total = sum(range(3_000_000))
print("분쇄 시간 기록:", round(t.elapsed, 1), "초 / 합계:", total)
```

```text
[원두 분쇄] 0.151초
[합계 계산] 0.039초
분쇄 시간 기록: 0.2 초 / 합계: 4499998500000
```

걸린 시간은 컴퓨터와 실행할 때마다 달라집니다. `__enter__`에서 `self`를 돌려주는 것은 흔한 관례입니다. 파일 객체, `Timer`, DB 연결 객체 모두 이렇게 해서 `as`로 받은 이름으로 객체를 계속 씁니다.

### 실전 예: 설정을 잠시 바꿨다가 되돌리기

"블록 안에서만 무언가를 바꾸고, 끝나면 원래대로" 패턴도 컨텍스트 매니저의 대표 용도입니다.

```python
# temp_setting.py
class Settings:
    def __init__(self):
        self.tax_rate = 0.10
        self.currency = "원"


settings = Settings()


class override:
    """블록 안에서만 settings 속성을 바꾼다"""

    def __init__(self, obj, **changes):
        self.obj = obj
        self.changes = changes
        self.saved = {}

    def __enter__(self):
        for key, value in self.changes.items():
            self.saved[key] = getattr(self.obj, key)
            setattr(self.obj, key, value)
        return self.obj

    def __exit__(self, exc_type, exc_value, tb):
        for key, value in self.saved.items():
            setattr(self.obj, key, value)     # 예외가 나도 반드시 복구
        return False


print("전:", settings.tax_rate)
with override(settings, tax_rate=0.0):
    print("면세 행사 중:", settings.tax_rate)
print("후:", settings.tax_rate)

try:
    with override(settings, tax_rate=0.05, currency="KRW"):
        raise ValueError("행사 도중 오류")
except ValueError:
    pass
print("오류 후에도 복구:", settings.tax_rate, settings.currency)
```

```text
전: 0.1
면세 행사 중: 0.0
후: 0.1
오류 후에도 복구: 0.1 원
```

`setattr(obj, "이름", 값)`과 `getattr(obj, "이름")`은 문자열로 속성을 쓰고 읽는 내장 함수입니다. 이 패턴은 테스트에서 설정을 잠깐 바꿀 때 특히 많이 씁니다([pytest 심화](../part9-tools/02-pytest-advanced)의 monkeypatch가 같은 생각입니다).

### 예외를 삼키는 `__exit__`

`__exit__`가 `True`를 돌려주면 예외가 블록 밖으로 나가지 않습니다. 특정 예외만 골라 삼킬 수 있습니다.

```python
# exit_swallow.py
class IgnoreMissing:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, tb):
        if exc_type is not None and issubclass(exc_type, FileNotFoundError):
            print("파일이 없어 건너뜀:", exc_value.filename)
            return True                       # 이 예외만 삼킴
        return False                          # 다른 예외는 그대로


with IgnoreMissing():
    open("없는파일.txt", encoding="utf-8")
print("계속 진행")

with IgnoreMissing():
    int("숫자아님")
```

```text
파일이 없어 건너뜀: 없는파일.txt
계속 진행
Traceback (most recent call last):
  File "C:\py-practice\exit_swallow.py", line 18, in <module>
    int("숫자아님")
    ~~~^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '숫자아님'
```

예외를 삼키는 것은 버그를 숨길 수 있으므로 **아주 좁은 예외에만** 씁니다. 이 정도 일은 직접 클래스를 만들 필요 없이 아래의 `contextlib.suppress`가 해 줍니다.

### `contextlib.contextmanager`: 제너레이터로 짧게

클래스에 `__enter__`, `__exit__`를 쓰는 대신, **`yield`가 하나 있는 제너레이터 함수**에 `@contextmanager`를 붙이면 컨텍스트 매니저가 됩니다.

```python
# contextmanager_basic.py
from contextlib import contextmanager


@contextmanager
def gate(name):
    print(f"{name}: 입장")              # __enter__ 에 해당
    try:
        yield "좌석 12번"                # as 변수에 들어갈 값. 여기서 본문이 실행됨
    finally:
        print(f"{name}: 퇴장")          # __exit__ 에 해당 (예외가 나도 실행)


with gate("김하나") as seat:
    print("  공부 중", seat)

try:
    with gate("이두리"):
        raise RuntimeError("급한 전화")
except RuntimeError as e:
    print("밖에서 받은 예외:", e)
```

```text
김하나: 입장
  공부 중 좌석 12번
김하나: 퇴장
이두리: 입장
이두리: 퇴장
밖에서 받은 예외: 급한 전화
```

- `yield` **앞**이 준비, `yield` **뒤**가 정리입니다. `yield`한 값이 `as` 변수에 들어갑니다.
- 본문에서 예외가 나면 그 예외가 `yield` 자리에서 다시 발생합니다. 그래서 정리 코드는 반드시 **`try`/`finally`** 로 감싸야 예외가 나도 실행됩니다. `finally`를 빠뜨리면 아래 "자주 하는 실수 2"처럼 정리가 건너뛰어집니다.
- 예외를 삼키고 싶으면 `try`/`except`로 잡고 다시 일으키지 않으면 됩니다.

앞의 `Timer`와 `override`를 제너레이터로 다시 쓰면 이렇게 짧아집니다.

```python
# contextmanager_practical.py
import time
from contextlib import contextmanager


@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"[{label}] {time.perf_counter() - start:.3f}초")


@contextmanager
def override(obj, **changes):
    saved = {k: getattr(obj, k) for k in changes}
    for k, v in changes.items():
        setattr(obj, k, v)
    try:
        yield obj
    finally:
        for k, v in saved.items():
            setattr(obj, k, v)


class Settings:
    tax_rate = 0.10


s = Settings()
with timer("계산"), override(s, tax_rate=0.0):   # 여러 개를 쉼표로
    print("블록 안 세율:", s.tax_rate)
    time.sleep(0.05)
print("블록 밖 세율:", s.tax_rate)
```

```text
블록 안 세율: 0.0
[계산] 0.050초
블록 밖 세율: 0.1
```

`with A(), B():`처럼 쉼표로 여러 컨텍스트 매니저를 한 번에 쓸 수 있습니다. 들어갈 때는 A → B 순서, 나올 때는 B → A 순서(역순)입니다. 줄이 길어지면 Python 3.10부터 괄호로 감싸 여러 줄에 걸쳐 쓸 수 있습니다.

```python
with (
    open("input.txt", encoding="utf-8") as src,
    open("output.txt", "w", encoding="utf-8") as dst,
):
    dst.write(src.read())
```

### 파일 원자적 저장: 실무 예제

설정 파일을 덮어쓰는 도중에 프로그램이 죽으면 반쯤 쓴 파일이 남아 설정이 망가집니다. **임시 파일에 다 쓴 뒤 한 번에 바꿔치기**하면 "옛 파일 아니면 새 파일" 둘 중 하나만 남습니다. 이것을 원자적(atomic) 저장이라고 합니다.

```python
# atomic_write.py
import os
from contextlib import contextmanager
from pathlib import Path


@contextmanager
def atomic_write(path, encoding="utf-8"):
    path = Path(path)
    tmp = path.with_name(path.name + ".tmp")
    f = open(tmp, "w", encoding=encoding)
    try:
        yield f
        f.close()
        os.replace(tmp, path)            # 성공했을 때만 원래 파일을 바꿔치기
    except BaseException:
        f.close()
        tmp.unlink(missing_ok=True)      # 실패하면 임시 파일만 지움
        raise


with atomic_write("menu.txt") as f:
    f.write("아메리카노 4500\n라테 5000\n")
print(Path("menu.txt").read_text(encoding="utf-8"))

try:
    with atomic_write("menu.txt") as f:
        f.write("녹차 4800\n")
        raise RuntimeError("쓰는 도중 문제 발생")
except RuntimeError as e:
    print("오류:", e)
print(Path("menu.txt").read_text(encoding="utf-8"))   # 원래 내용 그대로
print("임시 파일 남았나:", Path("menu.txt.tmp").exists())
```

```text
아메리카노 4500
라테 5000

오류: 쓰는 도중 문제 발생
아메리카노 4500
라테 5000

임시 파일 남았나: False
```

::: danger 파일을 덮어쓰고 지우는 코드
이 예제는 `menu.txt`를 덮어쓰고 `menu.txt.tmp`를 지웁니다. 실습 폴더에서만 실행하세요. `os.replace`는 같은 이름의 파일이 있으면 경고 없이 바꿔치기합니다.
:::

`except BaseException`은 `Ctrl+C`(`KeyboardInterrupt`)로 중단할 때도 임시 파일을 정리하려고 쓴 것이고, 마지막에 `raise`로 예외를 다시 올려 보냅니다.

### `contextlib.suppress`: 특정 예외 무시

"파일이 없으면 지우지 않아도 된다"처럼, 특정 예외를 무시하고 계속하려면 `suppress`를 씁니다.

```python
# suppress_demo.py
import os
from contextlib import suppress

# try/except/pass 와 같은 뜻
try:
    os.remove("없는파일.tmp")
except FileNotFoundError:
    pass

# 더 짧고 의도가 분명함
with suppress(FileNotFoundError):
    os.remove("없는파일.tmp")
print("계속 진행")

prices = {"라테": 5000}
with suppress(KeyError):
    print("모카 가격:", prices["모카"])
    print("이 줄은 실행되지 않음")
print("끝")
```

```text
계속 진행
끝
```

`suppress` 블록 안에서 예외가 나면 **그 지점에서 블록을 빠져나옵니다.** 예외 다음 줄들은 실행되지 않으니, 블록에는 무시해도 되는 한 줄만 넣습니다. `suppress(Exception)`처럼 넓은 예외를 무시하면 버그를 숨기므로 피합니다.

### `contextlib.chdir` (3.11+)

블록 안에서만 현재 작업 폴더를 바꿨다가 되돌립니다.

```python
# chdir_demo.py
import os
from contextlib import chdir
from pathlib import Path

Path("reports").mkdir(exist_ok=True)
before = Path.cwd().name
with chdir("reports"):
    print("안:", Path.cwd().name)
    Path("today.txt").write_text("오늘 매출 보고", encoding="utf-8")
print("밖:", Path.cwd().name == before)
print(sorted(os.listdir("reports")))
```

```text
안: reports
밖: True
['today.txt']
```

`chdir`은 Python 3.11에 추가되었습니다. 현재 폴더는 프로그램 전체(모든 스레드)가 공유하는 값이라, 여러 스레드가 동시에 쓰는 프로그램에서는 쓰지 않습니다.

### `ExitStack`: 개수가 정해지지 않은 자원

파일을 2개 열 때는 `with open(a) as f1, open(b) as f2:`로 충분합니다. 그런데 열 파일 수가 실행 중에 정해진다면(폴더의 모든 CSV 파일 등) `with`를 몇 개 써야 할지 모릅니다. `ExitStack`은 컨텍스트 매니저를 **차곡차곡 쌓아 두었다가, 블록이 끝날 때 역순으로 모두 정리**합니다.

```python
# exitstack_demo.py
from contextlib import ExitStack
from pathlib import Path

# 실습용 지점별 매출 파일 만들기
branches = {"본점": "4500\n5000\n", "역점": "3800\n", "공항점": "5000\n5000\n4800\n"}
for name, content in branches.items():
    Path(f"sales_{name}.txt").write_text(content, encoding="utf-8")

paths = sorted(Path(".").glob("sales_*.txt"))
with ExitStack() as stack:
    stack.callback(print, "(모든 파일을 닫았습니다)")   # 정리할 때 부를 함수도 등록 가능
    files = [stack.enter_context(open(p, encoding="utf-8")) for p in paths]
    for p, f in zip(paths, files):
        total = sum(int(line) for line in f)
        print(f"{p.stem}: {total:,}원")
    print("블록 안에서는 열려 있음:", all(not f.closed for f in files))
print("블록 밖에서는 닫힘:", all(f.closed for f in files))
```

```text
sales_공항점: 14,800원
sales_본점: 9,500원
sales_역점: 3,800원
블록 안에서는 열려 있음: True
(모든 파일을 닫았습니다)
블록 밖에서는 닫힘: True
```

- `stack.enter_context(cm)`은 `cm`의 `__enter__`를 부르고 그 반환값을 돌려주면서, 나중에 부를 `__exit__`를 기억해 둡니다.
- `stack.callback(함수, 인수...)`로 정리 시점에 부를 아무 함수나 등록할 수 있습니다. 정리는 등록한 **역순**으로 실행되므로, 파일보다 먼저 등록한 이 콜백은 파일이 모두 닫힌 **뒤에** 실행됩니다.
- 중간에 세 번째 파일을 여는 데 실패해도, 이미 연 두 파일은 `ExitStack`이 닫아 줍니다.

### 표준 라이브러리 곳곳의 컨텍스트 매니저

| 컨텍스트 매니저 | 준비 | 정리 |
|---|---|---|
| `open(...)` | 파일 열기 | 파일 닫기 |
| `threading.Lock()` | 잠금 획득 | 잠금 해제([threading](../part8-advanced/02-threading)) |
| `sqlite3.connect(...)` | (연결) | 성공 시 커밋, 예외 시 롤백 |
| `tempfile.TemporaryDirectory()` | 임시 폴더 생성 | 임시 폴더 삭제 |
| `decimal.localcontext()` | 소수 정밀도 변경 | 원래 정밀도 복구 |
| `contextlib.suppress(...)` | (없음) | 지정한 예외 무시 |
| `concurrent.futures.ThreadPoolExecutor()` | 작업자 스레드 준비 | 모든 작업 종료까지 기다림 |

::: warning sqlite3의 with는 연결을 닫지 않습니다
`with sqlite3.connect("cafe.db") as conn:`은 블록이 끝날 때 **커밋 또는 롤백만** 하고 연결은 닫지 않습니다. 연결까지 닫으려면 `contextlib.closing(sqlite3.connect(...))`으로 한 번 더 감싸거나 `conn.close()`를 직접 부릅니다. 이처럼 컨텍스트 매니저마다 "정리"의 의미가 다르니 문서를 확인합니다.
:::

## 자주 하는 실수

### 1. `with` 블록 밖에서 파일을 썼다

```python
# mistake_outside.py
with open("menu.txt", encoding="utf-8") as f:
    first = f.readline()

print(first.strip())
rest = f.read()
```

```text
아메리카노 4500
Traceback (most recent call last):
  File "C:\py-practice\mistake_outside.py", line 6, in <module>
    rest = f.read()
ValueError: I/O operation on closed file.
```

**원인**: 블록을 빠져나오는 순간 파일이 닫혔습니다. `f`라는 이름은 남아 있지만 닫힌 파일입니다.

**해결**: 파일을 쓰는 코드는 모두 `with` 블록 안에 들여 씁니다. 블록 밖에서 내용이 필요하면 블록 안에서 변수에 담아 둡니다.

### 2. `@contextmanager`에서 `try`/`finally`를 빠뜨렸다

```python
# mistake_no_finally.py
from contextlib import contextmanager


@contextmanager
def opened_sign():
    print("간판 불 켬")
    yield
    print("간판 불 끔")            # 예외가 나면 실행되지 않음


try:
    with opened_sign():
        raise RuntimeError("정전")
except RuntimeError:
    print("오류 처리")
```

```text
간판 불 켬
오류 처리
```

**원인**: 본문의 예외가 `yield` 자리에서 다시 발생해 함수가 거기서 끝났습니다. 출력에 "간판 불 끔"이 없습니다.

**해결**: `try: yield` / `finally: 정리 코드`. `@contextmanager`로 만드는 컨텍스트 매니저는 거의 항상 이 모양입니다.

### 3. `@contextmanager` 함수에서 `yield`를 두 번 했다

```python
# mistake_two_yield.py
from contextlib import contextmanager


@contextmanager
def bad():
    yield 1
    yield 2


with bad() as x:
    print(x)
```

```text
1
Traceback (most recent call last):
  File "C:\py-practice\mistake_two_yield.py", line 11, in <module>
    with bad() as x:
         ~~~^^
  File "C:\Python313\Lib\contextlib.py", line 153, in __exit__
    raise RuntimeError("generator didn't stop")
RuntimeError: generator didn't stop
```

**원인**: 컨텍스트 매니저는 "준비 → 본문 한 번 → 정리"이므로 `yield`가 정확히 한 번 실행되어야 합니다. 정리 단계에서 또 `yield`를 만나자 "제너레이터가 멈추지 않았다"는 오류가 났습니다.

**해결**: 실행 경로마다 `yield`가 딱 한 번만 실행되게 합니다. 반복문 안에 `yield`를 두지 않습니다.

### 4. `__exit__`에서 무심코 `True`를 돌려줬다

```python
# mistake_exit_true.py
class Logger:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, tb):
        print("로그 정리")
        return True                    # 모든 예외를 삼켜 버림


with Logger():
    total = 1 / 0                      # 버그
print("아무 일 없던 것처럼 계속 진행")
```

```text
로그 정리
아무 일 없던 것처럼 계속 진행
```

**원인**: `__exit__`가 참을 돌려주면 모든 예외가 사라집니다. 0으로 나누기라는 버그가 조용히 묻혔고, `total` 변수도 만들어지지 않았습니다.

**해결**: 예외를 삼킬 의도가 없으면 `return False`(또는 아무것도 돌려주지 않음, 즉 `None`). 삼켜야 한다면 `exc_type`을 확인해 특정 예외만 삼킵니다.

## 직접 해 보기

### 문제 1 ⭐ 들여쓰기 출력기

`Indent` 클래스 컨텍스트 매니저를 만드세요. `with` 블록 안에서는 `ind.print(text)`가 앞에 공백 4칸을 붙여 출력합니다.

::: details 정답 보기
```python
# ex1_indent.py
class Indent:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, tb):
        return False

    def print(self, text):
        print("    " + text)


print("주문 목록")
with Indent() as ind:
    ind.print("아메리카노 2")
    ind.print("라테 1")
print("끝")
```

```text
주문 목록
    아메리카노 2
    라테 1
끝
```
:::

### 문제 2 ⭐ 태그 감싸기

`@contextmanager`로 `tag(name)`을 만드세요. 블록 앞에 `<name>`, 뒤에 `</name>`을 출력합니다(예외가 나도 닫는 태그 출력).

::: details 정답 보기
```python
# ex2_tag.py
from contextlib import contextmanager


@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")


with tag("menu"):
    with tag("item"):
        print("라테")
```

```text
<menu>
<item>
라테
</item>
</menu>
```
:::

### 문제 3 ⭐⭐ 작업 기록

`@contextmanager`로 `task(name)`을 만드세요. 시작할 때 `"[시작] name"`, 정상 종료면 `"[성공] name"`, 예외면 `"[실패] name: 예외메시지"`를 출력하고 예외는 그대로 다시 발생시킵니다.

::: details 정답 보기
```python
# ex3_task.py
from contextlib import contextmanager


@contextmanager
def task(name):
    print(f"[시작] {name}")
    try:
        yield
    except Exception as e:
        print(f"[실패] {name}: {e}")
        raise
    else:
        print(f"[성공] {name}")


with task("재고 확인"):
    pass

try:
    with task("결제"):
        raise ValueError("카드 한도 초과")
except ValueError:
    print("호출한 쪽에서 처리")
```

```text
[시작] 재고 확인
[성공] 재고 확인
[시작] 결제
[실패] 결제: 카드 한도 초과
호출한 쪽에서 처리
```
:::

### 문제 4 ⭐⭐ 임시 폴더에서 작업

`tempfile.TemporaryDirectory()`와 `contextlib.chdir`(3.11+)을 함께 써서, 임시 폴더 안에서 `a.txt`, `b.txt`를 만들고 파일 목록을 출력한 뒤, 블록이 끝나면 임시 폴더가 사라졌는지 확인하세요.

::: details 정답 보기
```python
# ex4_tempdir.py
import os
import tempfile
from contextlib import chdir
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    with chdir(tmp):
        Path("a.txt").write_text("A", encoding="utf-8")
        Path("b.txt").write_text("B", encoding="utf-8")
        print(sorted(os.listdir(".")))
    saved = tmp
print("임시 폴더 남았나:", Path(saved).exists())
```

```text
['a.txt', 'b.txt']
임시 폴더 남았나: False
```

임시 폴더 경로(`tmp`)는 실행할 때마다 다르게 만들어지므로 출력하지 않았습니다. `chdir` 블록을 먼저 빠져나와야(바깥 폴더로 돌아가야) Windows에서 임시 폴더를 지울 수 있습니다.
:::

### 문제 5 ⭐⭐⭐ 여러 파일 합치기

`ExitStack`으로 `part1.txt`, `part2.txt`, `part3.txt`(먼저 만들어 두기)를 모두 열고, 각 파일의 줄을 번갈아 가며(1번 파일 1줄, 2번 파일 1줄, ...) `merged.txt`에 쓰세요. 줄 수가 다르면 짧은 파일은 건너뜁니다. `itertools.zip_longest`를 써도 됩니다.

::: details 정답 보기
```python
# ex5_merge.py
from contextlib import ExitStack
from itertools import zip_longest
from pathlib import Path

Path("part1.txt").write_text("1-a\n1-b\n1-c\n", encoding="utf-8")
Path("part2.txt").write_text("2-a\n", encoding="utf-8")
Path("part3.txt").write_text("3-a\n3-b\n", encoding="utf-8")

names = ["part1.txt", "part2.txt", "part3.txt"]
with ExitStack() as stack:
    sources = [stack.enter_context(open(n, encoding="utf-8")) for n in names]
    out = stack.enter_context(open("merged.txt", "w", encoding="utf-8"))
    for row in zip_longest(*sources):
        for line in row:
            if line is not None:
                out.write(line)

print(Path("merged.txt").read_text(encoding="utf-8"))
```

```text
1-a
2-a
3-a
1-b
3-b
1-c
```

파일 객체는 한 줄씩 내주는 이터레이터라 `zip_longest`에 그대로 넘길 수 있습니다. 짧은 파일이 끝나면 그 자리에 `None`이 채워집니다.
:::

## 확인 퀴즈

1. `with` 블록 안에서 예외가 나도 `__exit__`는 불립니까?
2. `with X() as y:`에서 `y`에는 무엇이 들어갑니까?
3. `__exit__`가 `True`를 돌려주면 어떻게 됩니까?
4. `@contextmanager` 함수에서 정리 코드를 `finally`에 넣어야 하는 이유는?
5. 열어야 할 파일 수가 실행 중에 정해질 때 쓰는 도구는?

::: details 정답 보기
1. 예. 정상 종료, 예외, `return`, `break` 어떤 경우든 불립니다.
2. `X()`의 `__enter__()`가 돌려준 값.
3. 블록에서 난 예외를 삼켜 밖으로 나가지 않습니다.
4. 본문에서 난 예외가 `yield` 자리에서 다시 발생하므로, `finally`가 아니면 정리 코드가 건너뛰어집니다.
5. `contextlib.ExitStack`.
:::

## 정리

- `with`는 준비와 정리를 짝지어, 어떤 이유로 블록을 빠져나가든 정리가 실행되게 합니다.
- 컨텍스트 매니저는 `__enter__`(반환값이 `as` 변수)와 `__exit__`(예외 정보를 받고, 참을 돌려주면 예외 삼킴)를 갖춘 객체입니다.
- `@contextmanager`를 쓰면 `yield` 하나짜리 제너레이터로 짧게 만들 수 있으며, 정리 코드는 `try`/`finally`에 둡니다.
- `suppress`는 특정 예외 무시, `chdir`(3.11+)은 작업 폴더 임시 변경, `ExitStack`은 개수가 정해지지 않은 자원 관리에 씁니다.
- 예외를 삼키는 것은 좁은 범위로만 합니다.

## 다음 단계

지금까지 dataclass와 Protocol에서 잠깐씩 본 `name: str`, `list[int]` 같은 표시를 본격적으로 배웁니다. [타입 힌트와 mypy](./04-type-hints)에서 타입을 적고 실행 전에 실수를 잡는 법을 익힙니다.
