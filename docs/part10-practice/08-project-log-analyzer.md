---
title: '실습 프로젝트 3: 로그 분석 CLI 도구'
---

# 실습 프로젝트 3: 로그 분석 CLI 도구

<LessonMeta level="실전" :minutes="70" prev="FastAPI와 SQLite로 할 일 관리 API를 만들고 임시 DB로 테스트했습니다." />

## 이번에 배울 것

웹 서버는 요청을 받을 때마다 **접속 로그**를 한 줄씩 남깁니다. 장애가 났을 때 "언제부터 500 오류가 늘었는지", "어느 주소가 404를 많이 내는지", "어느 IP가 이상하게 많이 요청하는지"를 알려면 이 로그를 읽어야 합니다. 수천~수백만 줄을 눈으로 볼 수는 없으니, 이번 마지막 프로젝트에서는 **로그를 분석하는 명령줄(CLI) 도구**를 만듭니다.

- **요구사항**과 **설계**(Mermaid)
- 실습용 **가상 로그 생성기**(문서용 예약 IP 대역만 사용)
- **정규식**(이름 붙은 그룹, `re.VERBOSE`)으로 한 줄을 필드로 해석하기
- **제너레이터**로 큰 파일을 한 줄씩 처리하기
- `Counter`로 상태 코드·시간대·경로·IP 집계하기
- `argparse`로 위치 인수·선택 인수·필터·출력 형식(text/json)·표준 입력 지원
- **테스트**(pytest): 해석·집계·필터·CLI 출력·표준 입력
- 확장 과제: 메서드 집계, 피크 1분, 의심 IP, 여러 파일과 gzip

쓰는 도구는 Part 5·8의 정규식([정규식 기초](../part5-modules/04-re-basics), [정규식 심화](../part8-advanced/06-regex-advanced)), Part 7의 [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator), Part 3의 [collections](../part3-collections/07-collections), 01 레슨의 `argparse`입니다.

## 먼저 알아 둘 것

- 분석 도구는 **표준 라이브러리만** 씁니다. 테스트에만 pytest가 필요합니다.

::: code-group
```powershell [Windows]
mkdir C:\py-practice\log_analyzer
cd C:\py-practice\log_analyzer
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install pytest
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/log_analyzer
cd ~/py-practice/log_analyzer
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest
```
:::

- 이 문서는 Python 3.13.3, pytest 9.2.0에서 실행했습니다.
- 로그에 나오는 IP는 모두 **문서·예제용으로 예약된 대역**(`192.0.2.0/24`, `198.51.100.0/24`, RFC 5737)입니다. 실제 인터넷에서 쓰이지 않는 주소라 예제에 안전하게 쓸 수 있습니다. 실제 로그의 IP는 개인정보가 될 수 있으므로, 실제 로그를 문서나 메신저에 옮길 때는 IP를 가리거나 이런 예약 대역으로 바꾸세요.
- 완성했을 때의 폴더 구조입니다.

```text
log_analyzer/
├─ tests/
│   └─ test_log_analyzer.py
├─ gen_logs.py         ← 가상 로그 만들기
├─ log_analyzer.py     ← 분석 도구
├─ pytest.ini
└─ access.log          ← 만들어진 로그
```

## 비유로 이해하기

로그 분석은 **카페 출입 기록부 정리**와 같습니다.

- 기록부에는 한 줄에 "누가(IP), 언제(시각), 무엇을 요청했고(메서드·경로), 결과는 어땠는지(상태 코드)"가 정해진 순서로 적혀 있습니다. **정규식**은 이 한 줄을 칸별로 오려 내는 **모양 맞춘 가위**입니다.
- 기록부가 아주 두꺼우면 통째로 책상에 펼치지 않고 **한 장씩 넘기며** 셉니다. 이것이 **제너레이터**입니다.
- 세는 일은 **바를 정(正) 자 표시**입니다. "404가 몇 번, 12시에 몇 명, `/products`가 몇 번" — `Counter`가 이 표시판입니다.
- 번진 글씨로 읽을 수 없는 줄은 멈추지 않고 **번호만 메모**해 둡니다.
- 사장님이 "오후 5xx만 보여 줘"라고 하면 **조건(필터)** 을 걸어 다시 셉니다. 이 요청을 받는 창구가 `argparse` 옵션입니다.

## 개념 설명

### 요구사항

| 번호 | 요구사항 | 확인 방법 |
|---|---|---|
| R1 | Combined Log Format(Apache·Nginx 기본 형식) 한 줄을 IP·시각·메서드·경로·상태·크기·User-Agent로 해석한다. Common 형식(뒤 두 칸 없음)도 받는다 | 해석 테스트 |
| R2 | 형식이 깨진 줄은 **건너뛰고 줄 번호를 기록**한다(멈추지 않음) | 깨진 줄 3개 → 번호 3개 |
| R3 | 상태 코드·계열(2xx…)·시간대·경로·IP·오류(4xx/5xx) 경로를 센다 | 작은 로그로 비교 |
| R4 | 경로의 쿼리 문자열(`?page=2`)은 떼고 센다 | 테스트 |
| R5 | `--status 404`·`--status 5xx`, `--hours 9-18`로 거른다 | 필터 테스트 |
| R6 | `--top N`, `--format text/json` | CLI 테스트 |
| R7 | 파일 대신 **표준 입력**도 읽는다(`-` 또는 생략) | 파이프 실행 |
| R8 | 큰 파일도 메모리를 적게 쓰도록 한 줄씩 처리한다 | 제너레이터 사용 |
| R9 | 파일이 없으면 오류 메시지와 종료 코드 1, 옵션이 잘못되면 argparse 오류(종료 코드 2) | 실행 확인 |

### 접속 로그의 형식

이 프로젝트가 읽는 한 줄(Combined Log Format)은 이렇게 생겼습니다.

```text
192.0.2.5 - - [29/Nov/2026:00:02:18 +0900] "GET /products/101 HTTP/1.1" 200 32395 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)"
```

| 칸 | 예 | 뜻 |
|---|---|---|
| IP | `192.0.2.5` | 요청한 클라이언트 주소 |
| ident, user | `- -` | 거의 항상 `-` |
| 시각 | `[29/Nov/2026:00:02:18 +0900]` | 일/영어 월 약자/연:시:분:초 시간대 |
| 요청 줄 | `"GET /products/101 HTTP/1.1"` | 메서드, 경로, 프로토콜 |
| 상태 코드 | `200` | 03 레슨의 상태 코드 |
| 크기 | `32395` | 응답 본문 바이트 수(없으면 `-`) |
| Referer | `"-"` | 어느 페이지에서 왔는지 |
| User-Agent | `"Mozilla/5.0 ..."` | 브라우저·프로그램 정보 |

뒤의 Referer·User-Agent 두 칸이 없는 형식을 Common Log Format이라고 합니다. 이 도구는 둘 다 읽습니다.

### 설계

```mermaid
flowchart TD
  cli["main(argv)<br/>argparse: 파일 · --status · --hours · --top · --format"] --> src{"logfile이 '-'?"}
  src -->|"예"| stdin["표준 입력"]
  src -->|"아니오"| file["open(파일)"]
  stdin --> gen["parse_lines()<br/>제너레이터: 한 줄씩"]
  file --> gen
  gen --> pl["parse_line()<br/>정규식 → LogEntry"]
  pl -->|"None"| bad["bad_lines에 줄 번호"]
  pl -->|"LogEntry"| flt{"--status · --hours<br/>조건 통과?"}
  flt -->|"예"| rep["Report.add()<br/>Counter 집계"]
  rep --> fmt{"--format"}
  fmt -->|"text"| txt["format_text()"]
  fmt -->|"json"| js["format_json()"]
```

`main()`이 옵션을 읽고 입력(파일 또는 표준 입력)을 고르면, `parse_lines()` 제너레이터가 한 줄씩 `parse_line()`으로 해석합니다. 해석에 실패한 줄은 번호만 남기고, 성공한 항목은 필터를 거쳐 `Report`에 집계됩니다. 마지막에 출력 형식에 맞는 함수가 결과를 문자열로 만듭니다.

- **한 줄 해석**(`parse_line`), **여러 줄 처리**(`parse_lines`), **집계**(`Report`, `analyze`), **출력**(`format_text`, `format_json`), **명령줄**(`main`)을 나눴습니다. 06 프로젝트와 같은 원칙입니다.
- 파일 전체를 리스트로 읽지 않고 제너레이터로 흘려보내므로, 로그가 1GB여도 한 번에 한 줄 분량의 메모리만 씁니다(R8). 저장하는 것은 `Counter`의 숫자들뿐입니다.

### 1단계: 가상 로그 만들기

```python
# gen_logs.py
# 한빛 마켓 웹 서버의 접속 로그(가상 데이터)를 만듭니다.
# IP는 문서·예제용으로 예약된 대역(192.0.2.0/24, 198.51.100.0/24)만 씁니다.
import argparse
import random
from datetime import datetime, timedelta

PATHS = [  # (경로, 가중치)
    ("/", 30), ("/products", 25), ("/products/101", 12), ("/products/205", 8),
    ("/cart", 10), ("/api/orders", 8), ("/login", 6), ("/static/app.js", 15),
    ("/static/style.css", 15), ("/admin", 2), ("/old-event", 3),
]
AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)",
    "Mozilla/5.0 (Linux; Android 14)",
    "curl/8.5.0",
]
# 시간대별 가중치: 새벽은 한산하고 점심·저녁에 붐빕니다
HOUR_WEIGHTS = [1, 1, 1, 1, 1, 1, 2, 3, 5, 6, 6, 8, 10, 8, 6, 6, 6, 7, 9, 10, 9, 7, 4, 2]


def status_for(path: str, rng: random.Random) -> int:
    if path == "/old-event":
        return 404
    if path == "/admin":
        return rng.choice([401, 403])
    if path == "/api/orders" and rng.random() < 0.15:
        return rng.choice([500, 502, 503])
    if path == "/login" and rng.random() < 0.3:
        return 302
    return 304 if path.startswith("/static") and rng.random() < 0.4 else 200


def make_line(when: datetime, rng: random.Random) -> str:
    ip = rng.choice(["192.0.2.", "198.51.100."]) + str(rng.randint(1, 40))
    path = rng.choices([p for p, _ in PATHS], weights=[w for _, w in PATHS])[0]
    method = "POST" if path in ("/api/orders", "/login") and rng.random() < 0.6 else "GET"
    status = status_for(path, rng)
    size = 0 if status in (302, 304) else rng.randint(200, 50_000)
    agent = rng.choice(AGENTS)
    stamp = when.strftime("%d/%b/%Y:%H:%M:%S +0900")
    return f'{ip} - - [{stamp}] "{method} {path} HTTP/1.1" {status} {size} "-" "{agent}"'


def main() -> None:
    p = argparse.ArgumentParser(description="가상 접속 로그 만들기")
    p.add_argument("-n", "--lines", type=int, default=2000)
    p.add_argument("-o", "--output", default="access.log")
    p.add_argument("--seed", type=int, default=7)
    args = p.parse_args()

    rng = random.Random(args.seed)
    day = datetime(2026, 11, 29)
    times = sorted(
        day + timedelta(hours=rng.choices(range(24), weights=HOUR_WEIGHTS)[0],
                        seconds=rng.randint(0, 3599))
        for _ in range(args.lines)
    )
    lines = [make_line(t, rng) for t in times]
    # 실제 로그처럼 형식이 깨진 줄도 몇 개 섞습니다
    for i, bad in [(100, "-- 로그 회전 표시 --"), (900, ""), (1500, "192.0.2.9 - - [잘린 줄")]:
        if i < len(lines):
            lines.insert(i, bad)
    with open(args.output, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")
    print(f"{args.output}: {len(lines)}줄")


if __name__ == "__main__":
    main()
```

```powershell
python gen_logs.py
```

```text
access.log: 2003줄
```

만들어진 로그의 첫 세 줄과, 깨진 줄이 들어간 곳(100~102번째 줄)입니다.

```text
192.0.2.5 - - [29/Nov/2026:00:02:18 +0900] "GET /products/101 HTTP/1.1" 200 32395 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)"
192.0.2.15 - - [29/Nov/2026:00:17:57 +0900] "GET /static/app.js HTTP/1.1" 200 2859 "-" "Mozilla/5.0 (Linux; Android 14)"
198.51.100.25 - - [29/Nov/2026:00:18:02 +0900] "GET /static/app.js HTTP/1.1" 304 0 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)"
```

```text
192.0.2.5 - - [29/Nov/2026:05:19:10 +0900] "GET /static/style.css HTTP/1.1" 304 0 "-" "curl/8.5.0"
-- 로그 회전 표시 --
192.0.2.20 - - [29/Nov/2026:05:21:36 +0900] "GET / HTTP/1.1" 200 11761 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
```

- 요청 2,000줄 + 깨진 줄 3개 = 2,003줄입니다. 시드가 고정되어 있어 누가 실행해도 같은 로그가 나옵니다.
- `rng.choices(목록, weights=가중치)`는 가중치에 비례해 고릅니다. 그래서 `/`가 자주, `/admin`은 드물게 나오고, 시각도 점심·저녁에 몰립니다.
- `/old-event`는 항상 404, `/admin`은 401·403, `/api/orders`는 15% 확률로 5xx가 나도록 해 두었습니다. 분석 결과에서 이것들이 드러나는지 확인할 것입니다.
- `%b`는 영어 월 약자(`Nov`)입니다. 파이썬은 `locale.setlocale()`을 따로 부르지 않으면 영어(C 로케일) 이름을 써서, 한국어 Windows에서도 `Nov`로 찍힙니다.

### 2단계: 정규식으로 한 줄 해석하기

```python
LOG_PATTERN = re.compile(
    r"""
    ^(?P<ip>\S+)\s+\S+\s+\S+\s+          # IP, ident, user
    \[(?P<time>[^\]]+)\]\s+              # [29/Nov/2026:12:03:01 +0900]
    "(?P<method>[A-Z]+)\s+(?P<path>\S+)\s+(?P<protocol>[^"]+)"\s+
    (?P<status>\d{3})\s+(?P<size>\d+|-)  # 상태 코드, 바이트 수
    (?:\s+"(?P<referer>[^"]*)"\s+"(?P<agent>[^"]*)")?   # Combined 형식이면 있음
    \s*$
    """,
    re.VERBOSE,
)
```

| 부분 | 뜻 |
|---|---|
| `(?P<ip>\S+)` | 이름 붙은 그룹. 공백이 아닌 글자 1개 이상을 `ip`라는 이름으로 잡음 |
| `\[(?P<time>[^\]]+)\]` | 대괄호 안의 "`]`가 아닌 글자들"을 시각으로 |
| `"(?P<method>[A-Z]+)\s+(?P<path>\S+)\s+(?P<protocol>[^"]+)"` | 따옴표 안을 메서드·경로·프로토콜로 |
| `(?P<status>\d{3})` | 숫자 정확히 3개 |
| `(?P<size>\d+\|-)` | 숫자들 또는 `-` |
| `(?:...)?` | 잡지 않는 그룹 + 있어도 없어도 됨 → Common 형식도 통과 |
| `^`, `\s*$` | 줄 전체가 이 모양이어야 함 |

- `re.VERBOSE` 플래그를 주면 패턴 안의 공백과 줄 바꿈이 무시되고 `#` 뒤는 주석이 됩니다. 긴 정규식을 여러 줄로 나눠 설명을 달 수 있습니다. 이 플래그를 빠뜨리면 패턴이 전혀 맞지 않습니다(자주 하는 실수 2번).
- `.*` 대신 `\S+`, `[^"]+`, `[^\]]+`처럼 **올 수 있는 글자를 좁혀** 썼습니다. `.*`는 가능한 한 많이 잡으려 해서(욕심 많은 매칭) 칸 경계를 넘어갑니다(자주 하는 실수 1번).
- 이름 붙은 그룹은 `m["ip"]`처럼 이름으로 꺼냅니다. 번호(`m[1]`)보다 읽기 쉽고, 패턴에 그룹을 추가해도 번호가 밀리지 않습니다.

해석 함수입니다.

```python
@dataclass(frozen=True)
class LogEntry:
    ip: str
    time: datetime
    method: str
    path: str
    status: int
    size: int
    agent: str


def parse_line(line: str) -> LogEntry | None:
    """한 줄을 LogEntry로 바꿉니다. 형식이 맞지 않으면 None."""
    m = LOG_PATTERN.match(line.strip())
    if m is None:
        return None
    try:
        when = datetime.strptime(m["time"], TIME_FORMAT)
    except ValueError:
        return None
    return LogEntry(
        ip=m["ip"],
        time=when,
        method=m["method"],
        path=m["path"].split("?", 1)[0],     # 쿼리 문자열은 떼고 경로만 셉니다
        status=int(m["status"]),
        size=0 if m["size"] == "-" else int(m["size"]),
        agent=m["agent"] or "",
    )
```

- 결과를 `frozen=True` dataclass로 만들어 필드 이름으로 읽고(`e.status`), 실수로 고치지 못하게 했습니다.
- `TIME_FORMAT = "%d/%b/%Y:%H:%M:%S %z"`로 시각을 `datetime`으로 바꿉니다. `%z`는 `+0900` 같은 시간대입니다. 정규식은 모양만 보므로 `31/Feb`처럼 **없는 날짜**는 `strptime`에서 걸러 냅니다.
- 해석에 실패하면 예외 대신 `None`을 돌려줍니다. 로그에는 깨진 줄이 늘 섞여 있으므로 "실패"가 정상적인 경우 중 하나이기 때문입니다(R2).
- `/products?page=2`와 `/products`를 같은 경로로 세려고 `?` 앞만 남깁니다(R4).

### 3단계: 제너레이터와 Counter로 집계하기

```python
def parse_lines(lines: Iterable[str], bad: list[int]) -> Iterator[LogEntry]:
    for no, line in enumerate(lines, start=1):
        entry = parse_line(line)
        if entry is None:
            bad.append(no)
        else:
            yield entry
```

- `lines`에는 열린 파일 객체, 표준 입력, 문자열 리스트 무엇이든 넣을 수 있습니다. 모두 "한 줄씩 꺼낼 수 있는 것(이터러블)"이기 때문입니다. 그래서 테스트에서는 파일 없이 리스트를 넣습니다.
- `yield`가 있어서 이 함수는 제너레이터입니다. 호출하면 바로 실행되지 않고, `for`로 하나씩 꺼낼 때마다 한 줄씩 진행합니다.
- 깨진 줄 번호는 호출한 쪽이 넘겨준 리스트(`bad`)에 쌓습니다.

```python
@dataclass
class Report:
    total: int = 0
    bytes_sent: int = 0
    status: Counter = field(default_factory=Counter)
    ...
    def add(self, e: LogEntry) -> None:
        self.total += 1
        self.bytes_sent += e.size
        self.status[e.status] += 1
        self.status_class[f"{e.status // 100}xx"] += 1
        self.hourly[e.time.hour] += 1
        ...
        if e.status >= 400:
            self.error_paths[(e.status, e.path)] += 1
```

- `field(default_factory=Counter)`는 "인스턴스마다 새 Counter를 만들어라"입니다. dataclass에서 `status: Counter = Counter()`처럼 가변 객체를 기본값으로 쓰면 오류가 납니다(Part 6 dataclass 레슨).
- `e.status // 100`은 404 → 4, 503 → 5로 계열을 구합니다.
- `error_paths`는 `(상태, 경로)` 튜플을 키로 써서 "어느 경로가 어떤 오류를 냈는지"를 함께 셉니다.
- `Counter.most_common(n)`이 많은 순 TOP n을 돌려줍니다. 개수가 같으면 **먼저 센 것**이 앞에 옵니다.

필터는 `analyze()`에서 겁니다.

```python
def analyze(lines, status=None, hours=None) -> Report:
    report = Report()
    for e in parse_lines(lines, report.bad_lines):
        if status and not status_matches(e.status, status):
            continue
        if hours and not (hours[0] <= e.time.hour < hours[1]):
            continue
        report.add(e)
    return report
```

`status_matches()`는 `"404"`처럼 정확한 코드와 `"5xx"`처럼 계열을 모두 받습니다. 시간 범위는 `9-18`이면 9시 이상 **18시 미만**입니다.

### 4단계: argparse로 CLI 만들기

```python
def parse_args(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="log_analyzer",
        description="웹 서버 접속 로그를 분석합니다.",
        epilog="예: python log_analyzer.py access.log --status 5xx --top 3",
    )
    p.add_argument("logfile", nargs="?", default="-",
                   help="로그 파일 경로 (생략하거나 - 이면 표준 입력)")
    p.add_argument("--top", type=int, default=5, help="TOP 목록 개수 (기본: 5)")
    p.add_argument("--status", help="상태 코드로 거르기: 404, 5xx 등")
    p.add_argument("--hours", type=hour_range, help="시간대로 거르기: 9-18 (18시 미만)")
    p.add_argument("--format", choices=["text", "json"], default="text", help="출력 형식")
    return p.parse_args(argv)
```

- `nargs="?"`는 "0개 또는 1개". 파일을 주지 않으면 기본값 `"-"`가 되어 표준 입력을 읽습니다. `-`로 표준 입력을 뜻하는 것은 유닉스 명령줄 도구의 오랜 관례입니다(R7).
- `choices=`는 허용하는 값을 정하고, 다른 값이면 argparse가 알아서 오류를 냅니다.
- `type=hour_range`처럼 **직접 만든 함수**를 `type`에 줄 수 있습니다. 그 함수가 `argparse.ArgumentTypeError`를 일으키면 argparse가 사용법과 함께 메시지를 보여 주고 종료 코드 2로 끝냅니다(R9).
- `epilog`는 도움말 맨 아래에 붙는 문구입니다. 사용 예를 넣어 두면 친절합니다.
- 06 프로젝트처럼 `main(argv)`는 종료 코드를 돌려주기만 하고, 실제 종료는 맨 아래에서 합니다.

### 완성 코드

```python
# log_analyzer.py
# 웹 서버 접속 로그(Combined Log Format)를 분석하는 명령줄 도구입니다.
import argparse
import json
import re
import sys
from collections import Counter
from collections.abc import Iterable, Iterator
from dataclasses import dataclass, field
from datetime import datetime
from typing import TextIO

LOG_PATTERN = re.compile(
    r"""
    ^(?P<ip>\S+)\s+\S+\s+\S+\s+          # IP, ident, user
    \[(?P<time>[^\]]+)\]\s+              # [29/Nov/2026:12:03:01 +0900]
    "(?P<method>[A-Z]+)\s+(?P<path>\S+)\s+(?P<protocol>[^"]+)"\s+
    (?P<status>\d{3})\s+(?P<size>\d+|-)  # 상태 코드, 바이트 수
    (?:\s+"(?P<referer>[^"]*)"\s+"(?P<agent>[^"]*)")?   # Combined 형식이면 있음
    \s*$
    """,
    re.VERBOSE,
)
TIME_FORMAT = "%d/%b/%Y:%H:%M:%S %z"


@dataclass(frozen=True)
class LogEntry:
    ip: str
    time: datetime
    method: str
    path: str
    status: int
    size: int
    agent: str


def parse_line(line: str) -> LogEntry | None:
    """한 줄을 LogEntry로 바꿉니다. 형식이 맞지 않으면 None."""
    m = LOG_PATTERN.match(line.strip())
    if m is None:
        return None
    try:
        when = datetime.strptime(m["time"], TIME_FORMAT)
    except ValueError:
        return None
    return LogEntry(
        ip=m["ip"],
        time=when,
        method=m["method"],
        path=m["path"].split("?", 1)[0],     # 쿼리 문자열은 떼고 경로만 셉니다
        status=int(m["status"]),
        size=0 if m["size"] == "-" else int(m["size"]),
        agent=m["agent"] or "",
    )


def parse_lines(lines: Iterable[str], bad: list[int]) -> Iterator[LogEntry]:
    """여러 줄을 하나씩 해석합니다(제너레이터라 큰 파일도 메모리를 적게 씁니다)."""
    for no, line in enumerate(lines, start=1):
        entry = parse_line(line)
        if entry is None:
            bad.append(no)
        else:
            yield entry


def status_matches(status: int, wanted: str) -> bool:
    """'404'처럼 정확한 코드나 '5xx'처럼 계열을 받습니다."""
    if wanted.endswith("xx"):
        return str(status)[0] == wanted[0]
    return str(status) == wanted


@dataclass
class Report:
    total: int = 0
    bytes_sent: int = 0
    status: Counter = field(default_factory=Counter)
    status_class: Counter = field(default_factory=Counter)
    hourly: Counter = field(default_factory=Counter)
    paths: Counter = field(default_factory=Counter)
    ips: Counter = field(default_factory=Counter)
    error_paths: Counter = field(default_factory=Counter)
    bad_lines: list[int] = field(default_factory=list)

    def add(self, e: LogEntry) -> None:
        self.total += 1
        self.bytes_sent += e.size
        self.status[e.status] += 1
        self.status_class[f"{e.status // 100}xx"] += 1
        self.hourly[e.time.hour] += 1
        self.paths[e.path] += 1
        self.ips[e.ip] += 1
        if e.status >= 400:
            self.error_paths[(e.status, e.path)] += 1


def analyze(lines: Iterable[str], status: str | None = None,
            hours: tuple[int, int] | None = None) -> Report:
    report = Report()
    for e in parse_lines(lines, report.bad_lines):
        if status and not status_matches(e.status, status):
            continue
        if hours and not (hours[0] <= e.time.hour < hours[1]):
            continue
        report.add(e)
    return report


def format_text(r: Report, top: int) -> str:
    out = [f"분석한 요청: {r.total:,}건 / 전송량: {r.bytes_sent / 1024 / 1024:.1f}MB"
           f" / 해석 못 한 줄: {len(r.bad_lines)}개"]
    if r.total == 0:
        return "\n".join(out)
    out.append("\n[상태 코드 계열]")
    for cls, n in sorted(r.status_class.items()):
        out.append(f"  {cls}  {n:6,}건  {n / r.total:6.1%}")
    out.append("\n[상태 코드]")
    out.append("  " + "  ".join(f"{code}:{n}" for code, n in sorted(r.status.items())))
    out.append("\n[시간대별 요청]")
    peak = max(r.hourly.values())
    for hour in range(24):
        n = r.hourly.get(hour, 0)
        bar = "#" * round(n / peak * 30) if n else ""
        out.append(f"  {hour:02d}시 {n:5,} {bar}")
    out.append(f"\n[많이 요청된 경로 TOP {top}]")
    for path, n in r.paths.most_common(top):
        out.append(f"  {n:6,}  {path}")
    out.append(f"\n[요청이 많은 IP TOP {top}]")
    for ip, n in r.ips.most_common(top):
        out.append(f"  {n:6,}  {ip}")
    if r.error_paths:
        out.append(f"\n[오류 응답 TOP {top}]")
        for (code, path), n in r.error_paths.most_common(top):
            out.append(f"  {n:6,}  {code} {path}")
    return "\n".join(out)


def format_json(r: Report, top: int) -> str:
    data = {
        "total": r.total,
        "bytes_sent": r.bytes_sent,
        "bad_lines": r.bad_lines,
        "status": {str(k): v for k, v in sorted(r.status.items())},
        "status_class": dict(sorted(r.status_class.items())),
        "hourly": {f"{h:02d}": r.hourly.get(h, 0) for h in range(24)},
        "top_paths": r.paths.most_common(top),
        "top_ips": r.ips.most_common(top),
        "top_errors": [[code, path, n] for (code, path), n in r.error_paths.most_common(top)],
    }
    return json.dumps(data, ensure_ascii=False, indent=2)


def hour_range(text: str) -> tuple[int, int]:
    """'9-18' → (9, 18). argparse의 type=으로 씁니다."""
    m = re.fullmatch(r"(\d{1,2})-(\d{1,2})", text)
    if not m or not (0 <= int(m[1]) < int(m[2]) <= 24):
        raise argparse.ArgumentTypeError("시간 범위는 '9-18'처럼 0~24 사이로 적습니다")
    return int(m[1]), int(m[2])


def parse_args(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="log_analyzer",
        description="웹 서버 접속 로그를 분석합니다.",
        epilog="예: python log_analyzer.py access.log --status 5xx --top 3",
    )
    p.add_argument("logfile", nargs="?", default="-",
                   help="로그 파일 경로 (생략하거나 - 이면 표준 입력)")
    p.add_argument("--top", type=int, default=5, help="TOP 목록 개수 (기본: 5)")
    p.add_argument("--status", help="상태 코드로 거르기: 404, 5xx 등")
    p.add_argument("--hours", type=hour_range, help="시간대로 거르기: 9-18 (18시 미만)")
    p.add_argument("--format", choices=["text", "json"], default="text", help="출력 형식")
    return p.parse_args(argv)


def run(args: argparse.Namespace, stdin: TextIO) -> str:
    if args.logfile == "-":
        report = analyze(stdin, args.status, args.hours)
    else:
        with open(args.logfile, encoding="utf-8", errors="replace") as f:
            report = analyze(f, args.status, args.hours)
    if args.format == "json":
        return format_json(report, args.top)
    return format_text(report, args.top)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    try:
        print(run(args, sys.stdin))
    except FileNotFoundError:
        print(f"로그 파일이 없습니다: {args.logfile}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

- 파일은 `errors="replace"`로 엽니다. 로그에는 다른 인코딩의 바이트가 섞여 들어오는 일이 흔한데, 그 한 줄 때문에 전체 분석이 멈추지 않도록 읽을 수 없는 바이트를 `�`로 바꿔 읽습니다(자주 하는 실수 3번).
- 시간대 막대(`#`)는 가장 많은 시간대를 30칸으로 놓고 비례해 그립니다. 터미널에서 분포를 한눈에 보는 간단한 방법입니다.
- JSON 출력은 다른 프로그램(대시보드, 알림 스크립트)이 결과를 받아 쓰기 위한 것입니다. `ensure_ascii=False`로 한글을 그대로 둡니다.

### 실행 결과

도움말입니다.

```powershell
python log_analyzer.py --help
```

```text
usage: log_analyzer [-h] [--top TOP] [--status STATUS] [--hours HOURS]
                    [--format {text,json}]
                    [logfile]

웹 서버 접속 로그를 분석합니다.

positional arguments:
  logfile               로그 파일 경로 (생략하거나 - 이면 표준 입력)

options:
  -h, --help            show this help message and exit
  --top TOP             TOP 목록 개수 (기본: 5)
  --status STATUS       상태 코드로 거르기: 404, 5xx 등
  --hours HOURS         시간대로 거르기: 9-18 (18시 미만)
  --format {text,json}  출력 형식

예: python log_analyzer.py access.log --status 5xx --top 3
```

전체 분석입니다.

```powershell
python log_analyzer.py access.log
```

```text
분석한 요청: 2,000건 / 전송량: 42.8MB / 해석 못 한 줄: 3개

[상태 코드 계열]
  2xx   1,690건   84.5%
  3xx     220건   11.0%
  4xx      69건    3.5%
  5xx      21건    1.1%

[상태 코드]
  200:1690  302:32  304:188  401:11  403:14  404:44  500:7  502:7  503:7

[시간대별 요청]
  00시    20 ###
  01시    13 ##
  02시    20 ###
  03시    21 ####
  04시    21 ####
  05시    19 ###
  06시    37 ######
  07시    53 #########
  08시    83 ##############
  09시   109 ###################
  10시   103 ##################
  11시   135 #######################
  12시   175 ##############################
  13시   148 #########################
  14시    80 ##############
  15시    97 #################
  16시    84 ##############
  17시   115 ####################
  18시   134 #######################
  19시   168 #############################
  20시   147 #########################
  21시   114 ####################
  22시    72 ############
  23시    32 #####

[많이 요청된 경로 TOP 5]
     429  /
     366  /products
     231  /static/app.js
     228  /static/style.css
     182  /products/101

[요청이 많은 IP TOP 5]
      41  192.0.2.28
      40  198.51.100.34
      34  192.0.2.22
      33  198.51.100.14
      33  192.0.2.34

[오류 응답 TOP 5]
      44  404 /old-event
      14  403 /admin
      11  401 /admin
       7  502 /api/orders
       7  503 /api/orders
```

읽어 볼 점입니다.

- 깨진 줄 3개는 건너뛰고 나머지 2,000건을 모두 해석했습니다(R2).
- 시간대 막대에서 점심(12시)과 저녁(19시)의 두 봉우리가 보입니다. 로그를 만들 때 넣은 가중치가 그대로 드러났습니다.
- 오류 TOP을 보면 **할 일이 바로 나옵니다.** `/old-event`가 404를 44번 냈으니 끝난 이벤트 페이지로 들어오는 링크를 정리하거나 새 주소로 안내해야 하고, `/admin`의 401·403은 누군가 관리자 페이지를 두드리고 있다는 신호일 수 있으며, `/api/orders`의 5xx는 주문 API 장애를 의심해야 합니다.

5xx만 골라 TOP 3으로 봅니다.

```powershell
python log_analyzer.py access.log --status 5xx --top 3
```

```text
분석한 요청: 21건 / 전송량: 0.6MB / 해석 못 한 줄: 3개

[상태 코드 계열]
  5xx      21건  100.0%

[상태 코드]
  500:7  502:7  503:7

[시간대별 요청]
  00시     1 ##########
  01시     0 
  02시     1 ##########
  03시     2 ####################
  04시     0 
  05시     1 ##########
  06시     0 
  07시     1 ##########
  08시     1 ##########
  09시     0 
  10시     1 ##########
  11시     2 ####################
  12시     0 
  13시     3 ##############################
  14시     0 
  15시     1 ##########
  16시     1 ##########
  17시     1 ##########
  18시     0 
  19시     2 ####################
  20시     2 ####################
  21시     0 
  22시     0 
  23시     1 ##########

[많이 요청된 경로 TOP 3]
      21  /api/orders

[요청이 많은 IP TOP 3]
       2  192.0.2.22
       2  192.0.2.10
       1  198.51.100.30

[오류 응답 TOP 3]
       7  502 /api/orders
       7  503 /api/orders
       7  500 /api/orders
```

5xx는 모두 `/api/orders`에서 났고 시간대가 고르게 퍼져 있습니다. 특정 시각에 몰렸다면 그 시각의 배포·트래픽을 의심하겠지만, 이렇게 퍼져 있으면 API 자체가 가끔 실패하는 문제로 보는 것이 자연스럽습니다. 같은 개수(7)끼리는 먼저 센 순서로 나옵니다.

업무 시간(9~18시)의 404만 JSON으로 받습니다.

```powershell
python log_analyzer.py access.log --hours 9-18 --status 404 --format json --top 2
```

```json
{
  "total": 25,
  "bytes_sent": 561140,
  "bad_lines": [
    101,
    901,
    1501
  ],
  "status": {
    "404": 25
  },
  "status_class": {
    "4xx": 25
  },
  "hourly": {
    "00": 0,
    "01": 0,
    "02": 0,
    "03": 0,
    "04": 0,
    "05": 0,
    "06": 0,
    "07": 0,
    "08": 0,
    "09": 3,
    "10": 5,
    "11": 2,
    "12": 3,
    "13": 3,
    "14": 2,
    "15": 1,
    "16": 2,
    "17": 4,
    "18": 0,
    "19": 0,
    "20": 0,
    "21": 0,
    "22": 0,
    "23": 0
  },
  "top_paths": [
    [
      "/old-event",
      25
    ]
  ],
  "top_ips": [
    [
      "192.0.2.22",
      3
    ],
    [
      "198.51.100.26",
      2
    ]
  ],
  "top_errors": [
    [
      404,
      "/old-event",
      25
    ]
  ]
}
```

- `bad_lines`의 101·901·1501은 깨진 줄의 **파일 줄 번호**(1부터)입니다. 생성기에서 0부터 센 위치 100·900·1500에 넣었기 때문입니다.
- 18시는 범위에 들지 않아(미만) 0입니다.

**표준 입력**으로 받기. 다른 명령의 출력을 파이프(`|`)로 넘길 수 있습니다. 아래는 앞 50줄만 넘긴 예입니다(출력은 앞 세 줄만 옮겼습니다).

::: code-group
```powershell [Windows]
Get-Content access.log -TotalCount 50 | python log_analyzer.py --top 2
```

```bash [macOS/Linux]
head -50 access.log | python log_analyzer.py --top 2
```
:::

```text
분석한 요청: 50건 / 전송량: 0.8MB / 해석 못 한 줄: 0개

[상태 코드 계열]
```

(이 출력은 bash의 `head`로 넘겨 확인했습니다. PowerShell 5.1은 파이프로 넘기는 글자의 인코딩을 콘솔 설정에 따라 바꿀 수 있어서, 한글이 든 로그라면 파일 경로로 넘기는 편이 안전합니다.)

**잘못된 입력.** 파일이 없거나 옵션 값이 틀리면 이렇게 끝납니다(R9).

```powershell
python log_analyzer.py nope.log
echo $LASTEXITCODE
```

```text
로그 파일이 없습니다: nope.log
1
```

```powershell
python log_analyzer.py access.log --hours 18-9
echo $LASTEXITCODE
```

```text
usage: log_analyzer [-h] [--top TOP] [--status STATUS] [--hours HOURS]
                    [--format {text,json}]
                    [logfile]
log_analyzer: error: argument --hours: 시간 범위는 '9-18'처럼 0~24 사이로 적습니다
2
```

### 테스트

```python
# tests/test_log_analyzer.py
import argparse
import io
import json

import pytest

from log_analyzer import analyze, hour_range, main, parse_line, status_matches

LINES = [
    '192.0.2.1 - - [29/Nov/2026:09:15:00 +0900] "GET /products?page=2 HTTP/1.1" 200 1000 "-" "curl/8.5.0"',
    '192.0.2.1 - - [29/Nov/2026:09:40:00 +0900] "GET /old-event HTTP/1.1" 404 200 "-" "curl/8.5.0"',
    '198.51.100.7 - - [29/Nov/2026:13:05:00 +0900] "POST /api/orders HTTP/1.1" 503 0 "-" "Mozilla/5.0"',
    '198.51.100.7 - - [29/Nov/2026:13:06:00 +0900] "GET /products HTTP/1.1" 304 - "-" "Mozilla/5.0"',
    "깨진 줄",
    '192.0.2.2 - - [29/Nov/2026:23:59:59 +0900] "GET / HTTP/1.1" 200 500',   # Common 형식
]


def test_parse_line_fields():
    e = parse_line(LINES[0])
    assert (e.ip, e.method, e.path, e.status, e.size) == ("192.0.2.1", "GET", "/products", 200, 1000)
    assert e.time.hour == 9
    assert e.agent == "curl/8.5.0"


def test_parse_line_dash_size_and_common_format():
    assert parse_line(LINES[3]).size == 0
    common = parse_line(LINES[5])
    assert common.status == 200 and common.agent == ""


@pytest.mark.parametrize("bad", [
    "",
    "깨진 줄",
    '192.0.2.9 - - [잘린 줄',
    '192.0.2.9 - - [31/Feb/2026:10:00:00 +0900] "GET / HTTP/1.1" 200 1',   # 없는 날짜
])
def test_parse_line_rejects_bad_lines(bad):
    assert parse_line(bad) is None


def test_analyze_counts():
    r = analyze(LINES)
    assert r.total == 5
    assert r.bad_lines == [5]
    assert r.status == {200: 2, 404: 1, 503: 1, 304: 1}
    assert r.status_class == {"2xx": 2, "4xx": 1, "5xx": 1, "3xx": 1}
    assert r.hourly == {9: 2, 13: 2, 23: 1}
    assert r.paths.most_common(1) == [("/products", 2)]
    assert r.error_paths == {(404, "/old-event"): 1, (503, "/api/orders"): 1}
    assert r.bytes_sent == 1700


@pytest.mark.parametrize("status, wanted, expected", [
    (503, "5xx", True), (404, "5xx", False), (404, "404", True), (404, "40", False),
])
def test_status_matches(status, wanted, expected):
    assert status_matches(status, wanted) is expected


def test_analyze_filters():
    assert analyze(LINES, status="4xx").total == 1
    assert analyze(LINES, hours=(9, 13)).total == 2


def test_hour_range():
    assert hour_range("9-18") == (9, 18)
    with pytest.raises(argparse.ArgumentTypeError):
        hour_range("18-9")


def test_main_text_output(tmp_path, capsys):
    log = tmp_path / "a.log"
    log.write_text("\n".join(LINES), encoding="utf-8")
    assert main([str(log), "--top", "1"]) == 0
    out = capsys.readouterr().out
    assert "분석한 요청: 5건" in out
    assert "해석 못 한 줄: 1개" in out


def test_main_json_output(tmp_path, capsys):
    log = tmp_path / "a.log"
    log.write_text("\n".join(LINES), encoding="utf-8")
    main([str(log), "--format", "json", "--status", "5xx"])
    data = json.loads(capsys.readouterr().out)
    assert data["total"] == 1
    assert data["top_errors"] == [[503, "/api/orders", 1]]


def test_main_reads_stdin(monkeypatch, capsys):
    monkeypatch.setattr("sys.stdin", io.StringIO("\n".join(LINES)))
    assert main(["--format", "json"]) == 0
    assert json.loads(capsys.readouterr().out)["total"] == 5


def test_main_missing_file(tmp_path, capsys):
    assert main([str(tmp_path / "없음.log")]) == 1
    assert "로그 파일이 없습니다" in capsys.readouterr().err
```

- 테스트 데이터 `LINES`는 여섯 줄짜리 작은 로그입니다. 정상 줄, 쿼리 문자열 있는 줄(R4), 크기가 `-`인 줄, Common 형식 줄, 깨진 줄을 **일부러 골고루** 넣었습니다. 테스트 데이터를 고르는 것이 테스트 설계의 절반입니다.
- 깨진 줄 테스트에는 정규식은 통과하지만 날짜가 없는 `31/Feb`도 넣었습니다.
- `Counter`는 딕셔너리와 `==`로 비교할 수 있어 `r.status == {200: 2, ...}`처럼 기대값을 그대로 적었습니다.
- `test_main_json_output`은 JSON 출력을 다시 `json.loads`로 읽어 검사합니다. 출력 문자열을 글자 그대로 비교하는 것보다 형식 변화(공백 등)에 덜 깨집니다.
- `monkeypatch.setattr("sys.stdin", io.StringIO(...))`로 표준 입력을 문자열로 바꿔 끼워 R7을 테스트합니다. `io.StringIO`는 문자열을 파일처럼 읽게 해 주는 객체입니다.
- `capsys.readouterr().err`로 표준 오류에 나간 메시지도 검사합니다.

```ini
# pytest.ini
[pytest]
pythonpath = .
testpaths = tests
```

```powershell
python -m pytest -v
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\log_analyzer\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice\log_analyzer
configfile: pytest.ini
testpaths: tests
collecting ... collected 17 items

tests/test_log_analyzer.py::test_parse_line_fields PASSED                [  5%]
tests/test_log_analyzer.py::test_parse_line_dash_size_and_common_format PASSED [ 11%]
tests/test_log_analyzer.py::test_parse_line_rejects_bad_lines[] PASSED   [ 17%]
tests/test_log_analyzer.py::test_parse_line_rejects_bad_lines[\uae68\uc9c4 \uc904] PASSED [ 23%]
tests/test_log_analyzer.py::test_parse_line_rejects_bad_lines[192.0.2.9 - - [\uc798\ub9b0 \uc904] PASSED [ 29%]
tests/test_log_analyzer.py::test_parse_line_rejects_bad_lines[192.0.2.9 - - [31/Feb/2026:10:00:00 +0900] "GET / HTTP/1.1" 200 1] PASSED [ 35%]
tests/test_log_analyzer.py::test_analyze_counts PASSED                   [ 41%]
tests/test_log_analyzer.py::test_status_matches[503-5xx-True] PASSED     [ 47%]
tests/test_log_analyzer.py::test_status_matches[404-5xx-False] PASSED    [ 52%]
tests/test_log_analyzer.py::test_status_matches[404-404-True] PASSED     [ 58%]
tests/test_log_analyzer.py::test_status_matches[404-40-False] PASSED     [ 64%]
tests/test_log_analyzer.py::test_analyze_filters PASSED                  [ 70%]
tests/test_log_analyzer.py::test_hour_range PASSED                       [ 76%]
tests/test_log_analyzer.py::test_main_text_output PASSED                 [ 82%]
tests/test_log_analyzer.py::test_main_json_output PASSED                 [ 88%]
tests/test_log_analyzer.py::test_main_reads_stdin PASSED                 [ 94%]
tests/test_log_analyzer.py::test_main_missing_file PASSED                [100%]

============================= 17 passed in 0.16s ==============================
```

(pytest 외의 플러그인이 없는 환경의 출력입니다. 플러그인을 설치한 환경에서는 `plugins:` 줄이 더 나옵니다. 실행 시간은 매번 다릅니다.)

## 자주 하는 실수

### 실수 1. 욕심 많은 .* 로 칸을 나눈다

```python
# m1_greedy.py
import re

line = '192.0.2.5 - - [29/Nov/2026:00:02:18 +0900] "GET /products/101 HTTP/1.1" 200 32395 "-" "Mozilla/5.0 (Macintosh)"'
greedy = re.search(r'"(.*) (.*) (.*)"', line)
print("욕심 많은 .* :", greedy.groups())
strict = re.search(r'"(\S+) (\S+) ([^"]+)"', line)
print("범위를 좁힌 패턴:", strict.groups())
```

```text
욕심 많은 .* : ('GET /products/101 HTTP/1.1" 200 32395 "-"', '"Mozilla/5.0', '(Macintosh)')
범위를 좁힌 패턴: ('GET', '/products/101', 'HTTP/1.1')
```

- **원인**: 오류는 없지만 결과가 엉망입니다. `.*`는 **가능한 한 많이** 잡으려 해서 첫 따옴표에서 줄 끝의 마지막 따옴표까지 넘어가 버렸습니다. 이런 잘못된 해석은 집계 결과를 조용히 틀리게 만듭니다.
- **해결**: 칸에 올 수 있는 글자를 좁힙니다. 공백 없는 칸은 `\S+`, 따옴표 안은 `[^"]+`, 대괄호 안은 `[^\]]+`. 꼭 `.*`를 써야 하면 최소로 잡는 `.*?`를 쓰고, 테스트로 경계를 확인합니다.

### 실수 2. re.VERBOSE 없이 여러 줄 패턴을 쓴다

```python
# m2_verbose.py
import re

pattern = re.compile(r"""
    ^(?P<ip>\S+)\s+     # IP
    \S+\s+\S+\s+        # ident, user
    \[(?P<time>[^\]]+)\]
""")
line = '192.0.2.5 - - [29/Nov/2026:00:02:18 +0900] "GET / HTTP/1.1" 200 1'
print("VERBOSE 없이:", pattern.match(line))
pattern = re.compile(pattern.pattern, re.VERBOSE)
print("VERBOSE 켜고:", pattern.match(line)["time"])
```

```text
VERBOSE 없이: None
VERBOSE 켜고: 29/Nov/2026:00:02:18 +0900
```

- **원인**: 플래그가 없으면 패턴 안의 줄 바꿈·들여쓰기 공백·`# 주석`까지 **찾을 글자**로 취급해서, 어떤 줄과도 맞지 않습니다. 오류 없이 `None`만 나와서, 분석 도구에서는 "해석 못 한 줄: 2003개"처럼 나타납니다.
- **해결**: 여러 줄로 쓴 패턴에는 `re.VERBOSE`(또는 `re.X`)를 줍니다. VERBOSE 모드에서 **진짜 공백**을 찾으려면 `\s`나 `\ `(역슬래시 공백)을 씁니다.

### 실수 3. 인코딩이 섞인 로그를 엄격하게 읽는다

웹 서버 로그에는 클라이언트가 보낸 바이트가 그대로 남기도 합니다. 아래 `enc.log`는 검색어 자리에 CP949 바이트가 들어간 한 줄짜리 로그입니다.

```python
# m3_decode.py
with open("enc.log", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\log_analyzer\m3_decode.py", line 3, in <module>
    for line in f:
                ^
  File "<frozen codecs>", line 325, in decode
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xbf in position 58: invalid start byte
```

- **원인**: UTF-8로 해석할 수 없는 바이트(`0xbf`)를 만나 읽기가 중단됐습니다. 수백만 줄 중 한 줄 때문에 분석 전체가 실패합니다.
- **해결**: `errors="replace"`를 주면 그 바이트를 `�`(대체 문자)로 바꿔 계속 읽습니다.

```python
# m3_fixed.py
with open("enc.log", encoding="utf-8", errors="replace") as f:
    for line in f:
        print(line.strip())
```

```text
192.0.2.5 - - [29/Nov/2026:00:02:18 +0900] "GET /search?q=���� HTTP/1.1" 200 10
```

로그 분석처럼 "대부분 맞으면 되는" 작업에는 `replace`가 알맞지만, 돈 계산처럼 정확해야 하는 데이터에서는 깨진 값을 조용히 바꾸지 말고 오류로 알리는 편이 맞습니다.

### 실수 4. 큰 로그를 readlines()로 통째로 읽는다

```python
with open("access.log", encoding="utf-8") as f:
    lines = f.readlines()          # 파일 전체가 메모리에 올라갑니다
for line in lines:
    ...
```

작은 실습 로그에서는 아무 문제가 없어 보이지만, 수 GB짜리 운영 로그에서는 메모리가 부족해 프로그램이 느려지거나 강제로 종료될 수 있습니다. 트레이스백 없이 "컴퓨터가 멈춘 것 같은" 증상으로 나타나는 일이 많습니다(이 위키에서는 실제로 큰 파일로 재현하지 않았습니다).

- **해결**: 파일 객체를 그대로 `for`로 돌리거나, 이 프로젝트의 `parse_lines()`처럼 제너레이터로 한 줄씩 처리합니다. 결과로 저장할 것은 `Counter`의 숫자처럼 작은 요약만 남깁니다.

### 실수 5. 실제 로그를 그대로 공유한다

이것은 코드 오류가 아니라 보안 실수입니다. 접속 로그에는 IP 주소, 로그인 후 URL에 붙은 토큰, 검색어, 때로는 이메일 같은 개인정보가 들어 있습니다. 분석 결과를 메신저·문서·이슈 게시판에 붙일 때 원본 줄을 그대로 옮기면 정보가 새어 나갑니다.

- **해결**: 공유용 결과에서는 IP를 가리거나(`192.0.2.x`처럼 예약 대역으로 바꾸거나 마지막 자리를 `*`로) 집계 숫자만 내보냅니다. 쿼리 문자열은 이 도구처럼 떼어 내고, 원본 로그 파일은 권한이 있는 사람만 볼 수 있는 곳에 둡니다.

## 직접 해 보기

확장 과제입니다. 완성한 `log_analyzer.py`의 함수를 import해서 씁니다.

### 확장 과제 1 ⭐ 메서드별 개수

`parse_lines()`와 `Counter`로 HTTP 메서드(GET, POST…)별 요청 수를 세고, 해석 못 한 줄 번호도 출력하세요.

::: details 정답 보기
```python
# ext1_methods.py
from collections import Counter

from log_analyzer import parse_lines

bad: list[int] = []
with open("access.log", encoding="utf-8") as f:
    methods = Counter(e.method for e in parse_lines(f, bad))
for method, n in methods.most_common():
    print(f"{method:5} {n:5,}건")
print("해석 못 한 줄 번호:", bad)
```

```text
GET   1,852건
POST    148건
해석 못 한 줄 번호: [101, 901, 1501]
```

`Counter`에 제너레이터 표현식을 바로 넘기면 파일을 한 줄씩 읽으며 셉니다. `bad` 리스트는 제너레이터를 **끝까지 돈 뒤에** 채워져 있으므로, 출력은 `Counter`를 만든 다음에 해야 합니다.
:::

### 확장 과제 2 ⭐⭐ 가장 바빴던 1분

요청을 **분 단위**로 묶어(`초`를 0으로 바꿔) 요청이 가장 많았던 3개의 1분을 `12:00  7건` 형식으로 출력하세요.

::: details 정답 보기
```python
# ext2_peak.py
from collections import Counter

from log_analyzer import parse_lines

with open("access.log", encoding="utf-8") as f:
    per_minute = Counter(e.time.replace(second=0) for e in parse_lines(f, []))
for minute, n in per_minute.most_common(3):
    print(f"{minute:%H:%M}  {n}건")
```

```text
12:00  7건
13:27  7건
18:25  7건
```

`datetime.replace(second=0)`은 초만 0으로 바꾼 새 `datetime`을 돌려줍니다. 시간대별(시 단위) 집계로는 보이지 않는 순간적인 몰림을 찾을 때 씁니다. 5분 단위로 묶으려면 `e.time.replace(minute=e.time.minute // 5 * 5, second=0)`처럼 씁니다.
:::

### 확장 과제 3 ⭐⭐ 의심 IP 찾기

4xx 응답을 `--min-errors`번(기본 3) 이상 받은 IP를 찾아, 받은 횟수와 요청한 경로 목록을 함께 출력하는 `ext3_suspicious.py`를 만드세요.

::: details 정답 보기
```python
# ext3_suspicious.py
import argparse
from collections import Counter

from log_analyzer import parse_lines

p = argparse.ArgumentParser()
p.add_argument("logfile")
p.add_argument("--min-errors", type=int, default=3)
args = p.parse_args()

errors: Counter = Counter()
paths: dict[str, set[str]] = {}
with open(args.logfile, encoding="utf-8") as f:
    for e in parse_lines(f, []):
        if 400 <= e.status < 500:
            errors[e.ip] += 1
            paths.setdefault(e.ip, set()).add(e.path)
suspects = [(ip, n) for ip, n in errors.most_common() if n >= args.min_errors]
print(f"4xx를 {args.min_errors}번 이상 받은 IP: {len(suspects)}개")
for ip, n in suspects:
    print(f"  {ip:15} {n}번  {sorted(paths[ip])}")
```

```powershell
python ext3_suspicious.py access.log --min-errors 3
```

```text
4xx를 3번 이상 받은 IP: 5개
  192.0.2.22      4번  ['/old-event']
  192.0.2.5       3번  ['/admin', '/old-event']
  198.51.100.32   3번  ['/admin', '/old-event']
  198.51.100.9    3번  ['/admin', '/old-event']
  192.0.2.33      3번  ['/admin', '/old-event']
```

`dict.setdefault(키, set())`은 키가 없으면 빈 집합을 넣고 그 집합을 돌려줍니다. 실제 서비스라면 `/admin`을 여러 번 두드린 IP를 따로 보고 방화벽 규칙을 검토할 수 있습니다. 다만 IP 하나에 여러 사람이 있을 수 있으니(회사·학교 공용 IP) 차단은 신중하게 정합니다.
:::

### 확장 과제 4 ⭐⭐⭐ 여러 파일과 gzip 압축 로그

운영 서버는 로그를 날마다 새 파일로 바꾸고 지난 파일은 `.gz`로 압축합니다. 파일 여러 개를 받아 차례로 읽되 `.gz`는 압축을 풀며 읽는 `ext4_multi.py`를 만드세요. 확인용으로 `access.log`를 앞 1,000줄(`day1.log`)과 나머지를 gzip으로 압축한 파일(`day2.log.gz`)로 나눠 넣습니다.

::: details 정답 보기
확인용 파일을 만듭니다.

```python
>>> import gzip
>>> lines = open("access.log", encoding="utf-8").read().splitlines()
>>> open("day1.log", "w", encoding="utf-8", newline="\n").write("\n".join(lines[:1000]) + "\n")
>>> with gzip.open("day2.log.gz", "wt", encoding="utf-8", newline="\n") as g:
...     g.write("\n".join(lines[1000:]) + "\n")
...
```

(REPL은 `write()`가 돌려주는 글자 수를 화면에 찍지만 여기서는 생략했습니다.)

```python
# ext4_multi.py
import gzip
import sys
from collections.abc import Iterator
from pathlib import Path

from log_analyzer import analyze, format_text


def read_lines(paths: list[Path]) -> Iterator[str]:
    """여러 파일을 차례로 읽습니다. .gz는 압축을 풀면서 읽습니다."""
    for path in paths:
        opener = gzip.open if path.suffix == ".gz" else open
        with opener(path, "rt", encoding="utf-8", errors="replace") as f:
            yield from f


paths = [Path(p) for p in sys.argv[1:]]
report = analyze(read_lines(paths))
print(format_text(report, top=3).split("\n\n")[0])
print("해석 못 한 줄 번호:", report.bad_lines)
```

```powershell
python ext4_multi.py day1.log day2.log.gz
```

```text
분석한 요청: 2,000건 / 전송량: 42.8MB / 해석 못 한 줄: 3개
해석 못 한 줄 번호: [101, 901, 1501]
```

- 원본 하나로 분석했을 때와 결과가 같습니다. `day2.log.gz`는 11,457바이트로, 압축 전 크기(약 118KB)의 10분의 1쯤입니다.
- `gzip.open(경로, "rt", encoding=...)`의 `t`는 텍스트 모드입니다. 빼면 바이트(`b"..."`)가 나와 정규식에 맞지 않습니다.
- `yield from f`는 다른 이터러블의 값을 하나씩 그대로 내보냅니다. 여러 파일이 **하나의 긴 줄 흐름**처럼 이어지므로 `analyze()`는 고칠 필요가 없었습니다. 대신 줄 번호도 파일을 넘어 이어서 셉니다. 파일별 줄 번호가 필요하면 `(파일 이름, 줄 번호)`를 함께 내보내도록 바꿔 보세요.
:::

## 확인 퀴즈

**1.** 이름 붙은 그룹 `(?P<status>\d{3})`로 잡은 값은 매치 객체 `m`에서 어떻게 꺼내고, 그 자료형은 무엇인가요?

::: details 정답
`m["status"]`(또는 `m.group("status")`)로 꺼내고, 자료형은 문자열입니다. 숫자로 쓰려면 `int()`로 바꿔야 합니다.
:::

**2.** `parse_lines()`를 리스트를 돌려주는 함수가 아니라 제너레이터로 만든 이유는 무엇인가요?

::: details 정답
파일 전체를 메모리에 올리지 않고 한 줄씩 해석·집계하기 위해서입니다. 수 GB짜리 로그도 한 줄 분량의 메모리로 처리할 수 있습니다.
:::

**3.** `argparse`에서 `p.add_argument("logfile", nargs="?", default="-")`는 어떤 동작을 만드나요?

::: details 정답
위치 인수 `logfile`을 생략할 수 있게 하고, 생략하면 `"-"`가 들어갑니다. 이 도구는 `"-"`를 표준 입력으로 해석하므로 파이프로 로그를 넘길 수 있습니다.
:::

**4.** dataclass에서 `status: Counter = field(default_factory=Counter)`처럼 써야 하는 이유는 무엇인가요?

::: details 정답
`Counter()` 같은 가변 객체를 기본값으로 직접 쓰면 모든 인스턴스가 같은 객체를 공유하게 되므로 dataclass가 허용하지 않습니다(오류). `default_factory`는 인스턴스를 만들 때마다 새 `Counter`를 만들어 줍니다.
:::

**5.** 로그 분석 결과를 팀 메신저에 공유할 때 주의할 점 두 가지를 쓰세요.

::: details 정답
IP·토큰·검색어 같은 개인정보나 인증정보가 담긴 원본 줄을 그대로 붙이지 않고(IP를 가리거나 예약 대역으로 바꿈), 가능하면 집계 숫자만 공유합니다. 원본 로그 파일은 권한 있는 사람만 접근하는 곳에 둡니다.
:::

## 정리

- 로그 한 줄은 **이름 붙은 그룹 + `re.VERBOSE`** 정규식으로 해석하고, 칸에 올 수 있는 글자를 좁혀(`\S+`, `[^"]+`) 욕심 많은 매칭을 피합니다.
- 깨진 줄은 `None`으로 돌려주고 **번호만 기록한 채 계속** 진행합니다. 날짜처럼 정규식이 못 거르는 오류는 `strptime`에서 한 번 더 거릅니다.
- **제너레이터**로 한 줄씩 흘려보내고 `Counter`에 숫자만 남기면 큰 로그도 적은 메모리로 처리합니다.
- `argparse`의 `nargs="?"`, `choices`, `type=직접 만든 함수`, `epilog`로 쓰기 편한 CLI를 만들고, text와 JSON 두 출력 형식을 둡니다.
- 테스트는 정상·경계·깨진 줄을 골고루 담은 **작은 로그**로 해석·집계·필터·CLI·표준 입력을 모두 검증합니다.

## 다음 단계

Part 10을 마쳤습니다. 파일 정리, 엑셀 보고서, 웹 API 호출과 제작, pandas 분석, 그리고 세 개의 프로젝트까지 실무에서 바로 쓰는 결과물을 만들었습니다. 다음 [Part 11. 마스터 과정](../part11-master/)에서는 지금까지 쓴 코드를 더 파이썬답게 다듬고, 느린 곳을 측정해 고치고, 처음 보는 오류도 스스로 해결하는 힘을 기릅니다.
