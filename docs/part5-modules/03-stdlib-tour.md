---
title: '표준 라이브러리 투어: datetime · random · os · sys'
---

# 표준 라이브러리 투어: datetime · random · os · sys

<LessonMeta level="초급" :minutes="55" prev="main 검사로 실행 진입점을 만들고, 모듈을 패키지로 묶어 python -m으로 실행했습니다." />

## 이번에 배울 것

- **표준 라이브러리**가 무엇이고, 필요한 모듈을 어떻게 찾는지
- `datetime`: 날짜 · 시각 만들기, `timedelta`로 계산하기, `strftime` · `strptime`으로 문자열과 바꾸기, `zoneinfo`로 시간대 다루기
- `random`: 난수 · 무작위 뽑기 · 섞기, `seed`로 결과 고정하기, 보안에는 `secrets`
- `os`: 현재 폴더, **환경 변수 `os.environ`** 으로 비밀 값 넘기기
- `sys`: 명령줄 인수 `sys.argv`, 종료 코드 `sys.exit()`, 버전 확인
- `math`: 올림 · 내림 · 제곱근, 실수 비교 `isclose`
- `shutil`: 파일 · 폴더 복사 · 이동 · 압축 · 삭제(간단히)
- `argparse`: 옵션이 있는 명령줄 프로그램 맛보기

## 먼저 알아 둘 것

- `import`와 `from ... import` → [import와 모듈 만들기](./01-import)
- `main()`과 main 검사 → [실행 진입점과 패키지 구조](./02-main-package)
- `pathlib.Path` → [pathlib로 경로 다루기](../part4-files-errors/04-pathlib)
- f-string 서식(`{값:,}`, `{값:.2f}`) → [문자열 메서드와 f-string](../part1-basics/05-string-methods)

이 레슨에는 **실행할 때마다 결과가 달라지는 예제**(현재 시각, 난수)가 있습니다. 그런 출력은 본문에 따로 표시했으니, 직접 실행했을 때 값이 다르게 나와도 정상입니다.

## 비유로 이해하기

파이썬을 설치하면 **잘 갖춰진 공구함**이 함께 따라옵니다. 망치(`math`), 달력과 시계(`datetime`), 주사위(`random`), 건물 관리실과의 연락 창구(`os`), 프로그램 자신의 계기판(`sys`), 이삿짐 센터(`shutil`)… 이 공구함이 **표준 라이브러리(standard library)** 입니다. 설치할 필요 없이 `import` 한 줄로 꺼내 씁니다.

파이썬의 오래된 표어 "Batteries included(배터리 포함)"가 바로 이 뜻입니다. 장난감을 사면 배터리를 따로 살 필요 없이 바로 가지고 놀 수 있듯, 흔히 필요한 기능은 이미 들어 있습니다. 직접 만들기 전에 **공구함에 이미 있는지 먼저 찾아보는 습관**이 실력의 큰 부분입니다.

## 개념 설명

### 표준 라이브러리 둘러보기

표준 라이브러리에는 200개가 넘는 모듈이 있습니다. 전부 외울 필요는 없고, 자주 쓰는 것과 찾는 법을 알면 됩니다.

| 분야 | 모듈 | 이 위키에서 |
|---|---|---|
| 파일 · 경로 | `pathlib`, `shutil`, `os`, `glob` | Part 4, 이 레슨 |
| 데이터 형식 | `json`, `csv` | Part 4 |
| 날짜 · 시각 | `datetime`, `zoneinfo`, `time` | 이 레슨 |
| 숫자 · 무작위 | `math`, `random`, `statistics`, `decimal`, `secrets` | 이 레슨 |
| 실행 환경 | `sys`, `os`, `argparse` | 이 레슨 |
| 문자열 처리 | `re` | [다음 레슨](./04-re-basics) |
| 기록 | `logging` | [logging 레슨](./05-logging) |
| 자료구조 | `collections`, `itertools`, `functools` | Part 3, Part 7 |
| 동시성 | `threading`, `asyncio`, `concurrent.futures` | Part 8 |
| 테스트 | `unittest` | Part 9(pytest와 함께) |

필요한 기능이 있을 때는 공식 문서 [docs.python.org/ko/3/library](https://docs.python.org/ko/3/library/)(한국어 번역)에서 찾거나, "python 표준 라이브러리 날짜 계산"처럼 검색합니다. REPL에서 `help(모듈)`이나 `dir(모듈)`로 바로 살펴볼 수도 있습니다.

### datetime: 날짜와 시각

#### 지금 · 오늘 얻기

```python
# dt_now.py
from datetime import date, datetime

today = date.today()
now = datetime.now()
print("오늘:", today, type(today).__name__)
print("지금:", now)
print("연/월/일:", now.year, now.month, now.day)
print("시:분:초:", now.hour, now.minute, now.second)
```

2026-11-30 17시 4분쯤 실행한 결과입니다. **실행할 때마다 달라집니다.**

```text
오늘: 2026-11-30 date
지금: 2026-11-30 17:04:54.835409
연/월/일: 2026 11 30
시:분:초: 17 4 54
```

`datetime` 모듈 안에는 같은 이름의 `datetime` 클래스가 있어서 헷갈리기 쉽습니다. 그래서 보통 `from datetime import date, datetime`처럼 클래스를 직접 가져옵니다.

| 클래스 | 담는 것 | 예 |
|---|---|---|
| `date` | 날짜(연 · 월 · 일) | `date(2026, 11, 30)` |
| `datetime` | 날짜 + 시각(마이크로초까지) | `datetime(2026, 11, 30, 14, 5)` |
| `time` | 시각만 | `time(14, 5)` |
| `timedelta` | 두 시점 사이의 **기간** | `timedelta(days=7)` |

#### 날짜 직접 만들기와 요일

```python
# dt_make.py
from datetime import date, datetime

open_day = date(2026, 3, 2)
event = datetime(2026, 12, 24, 18, 30)
print(open_day, event)
print(open_day.isoformat(), event.isoformat())
print("요일 번호(월=0):", open_day.weekday())
print("요일:", "월화수목금토일"[open_day.weekday()])
```

```text
2026-03-02 2026-12-24 18:30:00
2026-03-02 2026-12-24T18:30:00
요일 번호(월=0): 0
요일: 월
```

- `isoformat()`은 국제 표준(ISO 8601) 모양의 문자열을 줍니다. 날짜와 시각 사이에 `T`가 들어갑니다. [JSON](../part4-files-errors/06-json)에 날짜를 저장할 때 이 모양을 씁니다.
- `weekday()`는 월요일 0 ~ 일요일 6입니다. 문자열 `"월화수목금토일"`에서 그 위치의 글자를 꺼내면 한국어 요일이 됩니다.

없는 날짜는 만들 수 없습니다.

```python
# dt_bad.py
from datetime import date

print(date(2026, 2, 30))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\dt_bad.py", line 4, in <module>
    print(date(2026, 2, 30))
          ~~~~^^^^^^^^^^^^^
ValueError: day is out of range for month
```

2026년 2월은 28일까지입니다. 사용자 입력으로 날짜를 만들 때는 `ValueError`를 잡아야 합니다.

#### timedelta: 날짜 계산

```python
# dt_delta.py
from datetime import date, datetime, timedelta

start = date(2026, 11, 30)
print("7일 뒤:", start + timedelta(days=7))
print("100일 뒤:", start + timedelta(days=100))
print("2주 전:", start - timedelta(weeks=2))

gap = date(2026, 12, 25) - start
print("크리스마스까지:", gap, "|", gap.days, "일", type(gap).__name__)

open_t = datetime(2026, 11, 30, 8, 0)
close_t = datetime(2026, 11, 30, 22, 30)
work = close_t - open_t
print("영업 시간:", work, "| 초:", work.total_seconds(), "| 시간:", work.total_seconds() / 3600)
print(close_t > open_t)
```

```text
7일 뒤: 2026-12-07
100일 뒤: 2027-03-10
2주 전: 2026-11-16
크리스마스까지: 25 days, 0:00:00 | 25 일 timedelta
영업 시간: 14:30:00 | 초: 52200.0 | 시간: 14.5
True
```

```mermaid
flowchart LR
  d1["date / datetime<br/>시점"] -->|"+ timedelta"| d2["date / datetime<br/>다른 시점"]
  d2 -->|"- 시점"| td["timedelta<br/>기간"]
  td -->|".days / .total_seconds()"| n["숫자"]
```

시점(`date`, `datetime`)에 기간(`timedelta`)을 더하거나 빼면 다른 시점이 되고, 두 시점을 빼면 기간이 됩니다. 기간에서 `.days`(일 수)나 `.total_seconds()`(전체 초)로 숫자를 꺼냅니다.

- 월말 · 윤년 계산을 파이썬이 알아서 해 줍니다(11월 30일 + 100일 = 2027년 3월 10일).
- 시점끼리는 `>` · `<` · `==`로 비교할 수 있습니다.
- `timedelta`에는 `days`, `seconds`, `minutes`, `hours`, `weeks`를 줄 수 있지만 **`months`(개월)는 없습니다.** 달마다 일 수가 달라서 "1개월 뒤"는 정의가 모호하기 때문입니다. 필요하면 연 · 월 숫자를 직접 계산하거나 외부 패키지(`python-dateutil`)를 씁니다.

#### strftime: 날짜를 원하는 모양의 문자열로

`strftime`(string format time)은 **서식 코드**로 날짜를 문자열로 만듭니다.

```python
# dt_format.py
from datetime import datetime

t = datetime(2026, 11, 30, 14, 5, 9)
print(t.strftime("%Y-%m-%d %H:%M:%S"))
print(t.strftime("%Y년 %m월 %d일 %H시 %M분"))
print(t.strftime("%y/%m/%d %I:%M %p"))
print(t.strftime("%Y%m%d_%H%M%S"))
print(f"{t:%Y.%m.%d}")
```

```text
2026-11-30 14:05:09
2026년 11월 30일 14시 05분
26/11/30 02:05 PM
20261130_140509
2026.11.30
```

| 코드 | 뜻 | 예 |
|---|---|---|
| `%Y` | 연(4자리) | `2026` |
| `%y` | 연(2자리) | `26` |
| `%m` | 월(2자리) | `11` |
| `%d` | 일(2자리) | `30` |
| `%H` | 시(24시간제) | `14` |
| `%I` | 시(12시간제) | `02` |
| `%p` | 오전 · 오후 | `PM` |
| `%M` | 분 | `05` |
| `%S` | 초 | `09` |
| `%A` / `%a` | 요일 이름(영어) | `Monday` / `Mon` |
| `%j` | 1년 중 며칠째 | `334` |

- **`%m`(월)과 `%M`(분)** 의 대소문자를 헷갈리는 실수가 아주 흔합니다.
- f-string에서도 `{t:%Y.%m.%d}`처럼 콜론 뒤에 같은 서식 코드를 쓸 수 있습니다.
- `%Y%m%d_%H%M%S` 모양은 이름순 정렬이 시간순과 같아서 **파일 이름**에 자주 씁니다(직접 해 보기 문제 2).
- `%A`, `%p`처럼 글자가 나오는 코드는 운영체제의 언어 설정(로케일)에 따라 결과가 달라질 수 있습니다. 한국어 요일이 필요하면 위처럼 `weekday()`로 직접 만드는 편이 확실합니다.

#### strptime: 문자열을 날짜로

`strptime`(string parse time)은 반대로 **문자열을 읽어** 날짜로 만듭니다. 서식이 문자열과 정확히 같아야 합니다.

```python
# dt_parse.py
from datetime import date, datetime

t = datetime.strptime("2026-11-30 14:05", "%Y-%m-%d %H:%M")
print(t, type(t).__name__)
d = datetime.strptime("2026년 11월 30일", "%Y년 %m월 %d일").date()
print(d)
print(date.fromisoformat("2026-12-25"))
print(datetime.fromisoformat("2026-12-25T09:30:00"))
```

```text
2026-11-30 14:05:00 datetime
2026-11-30
2026-12-25
2026-12-25 09:30:00
```

- `strptime`은 `datetime` 클래스에만 있습니다. 날짜만 필요하면 결과에 `.date()`를 붙입니다.
- ISO 모양 문자열은 서식 없이 `fromisoformat()`으로 바로 읽을 수 있습니다.

서식이 맞지 않으면 `ValueError`가 납니다.

```python
# dt_parse_bad.py
from datetime import datetime

datetime.strptime("2026/11/30", "%Y-%m-%d")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\dt_parse_bad.py", line 4, in <module>
    datetime.strptime("2026/11/30", "%Y-%m-%d")
    ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\_strptime.py", line 674, in _strptime_datetime
    tt, fraction, gmtoff_fraction = _strptime(data_string, format)
                                    ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\_strptime.py", line 453, in _strptime
    raise ValueError("time data %r does not match format %r" %
                     (data_string, format))
ValueError: time data '2026/11/30' does not match format '%Y-%m-%d'
```

"시간 데이터 '2026/11/30'이 서식 '%Y-%m-%d'와 맞지 않는다"는 뜻입니다. 구분자가 `/`인데 서식은 `-`입니다. 서식을 `"%Y/%m/%d"`로 고칩니다.

#### zoneinfo: 시간대 (3.9+)

`datetime.now()`로 만든 시각에는 **시간대 정보가 없습니다.** 이런 값을 "naive(순진한)" datetime이라고 합니다. 해외 지점이나 서버(대개 UTC 기준)와 시각을 주고받으려면 시간대를 붙인 "aware(시간대를 아는)" datetime이 필요합니다. 3.9부터 표준 라이브러리 `zoneinfo`로 붙입니다.

```python
# dt_zone.py
from datetime import datetime
from zoneinfo import ZoneInfo

seoul = ZoneInfo("Asia/Seoul")
ny = ZoneInfo("America/New_York")

meeting = datetime(2026, 12, 1, 9, 0, tzinfo=seoul)
print("서울:", meeting)
print("뉴욕:", meeting.astimezone(ny))
print("UTC :", meeting.astimezone(ZoneInfo("UTC")))
print(meeting.tzinfo, meeting.utcoffset())
```

```text
서울: 2026-12-01 09:00:00+09:00
뉴욕: 2026-11-30 19:00:00-05:00
UTC : 2026-12-01 00:00:00+00:00
Asia/Seoul 9:00:00
```

- `tzinfo=ZoneInfo("Asia/Seoul")`로 시간대를 붙입니다. 시간대 이름은 "대륙/도시" 모양의 IANA 이름을 씁니다.
- `+09:00`은 UTC보다 9시간 빠르다는 뜻입니다.
- `astimezone(다른시간대)`로 같은 순간을 다른 지역의 시각으로 바꿉니다. 서울의 12월 1일 오전 9시는 뉴욕의 11월 30일 오후 7시입니다(뉴욕의 서머타임 여부도 자동으로 반영합니다).
- 지금 시각을 시간대와 함께 얻으려면 `datetime.now(ZoneInfo("Asia/Seoul"))`처럼 씁니다.

naive와 aware는 섞어 계산할 수 없습니다.

```python
# dt_naive.py
from datetime import datetime
from zoneinfo import ZoneInfo

naive = datetime(2026, 12, 1, 9, 0)
aware = datetime(2026, 12, 1, 9, 0, tzinfo=ZoneInfo("Asia/Seoul"))
print(naive.tzinfo, aware.tzinfo)
print(aware - naive)
```

```text
None Asia/Seoul
Traceback (most recent call last):
  File "C:\py-practice\dt_naive.py", line 8, in <module>
    print(aware - naive)
          ~~~~~~^~~~~~~
TypeError: can't subtract offset-naive and offset-aware datetimes
```

한 프로그램 안에서는 시간대를 붙이든 안 붙이든 **한 가지로 통일**합니다.

::: warning Windows에서는 tzdata 패키지가 필요할 수 있습니다
`zoneinfo`는 운영체제의 시간대 데이터를 읽습니다. macOS · 리눅스에는 보통 이 데이터가 있지만 **Windows에는 없어서**, 외부 패키지 `tzdata`가 설치되어 있지 않으면 이런 오류가 납니다(아래는 `tzdata`를 쓸 수 없게 해서 재현한 결과이며, 앞부분의 긴 내부 트레이스백은 생략했습니다).

```text
ModuleNotFoundError: No module named 'tzdata'

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "C:\py-practice\dt_tz_missing.py", line 4, in <module>
    print(ZoneInfo("Asia/Seoul"))
          ~~~~~~~~^^^^^^^^^^^^^^
  File "C:\Python313\Lib\zoneinfo\_common.py", line 24, in load_tzdata
    raise ZoneInfoNotFoundError(f"No time zone found with key {key}")
zoneinfo._common.ZoneInfoNotFoundError: 'No time zone found with key Asia/Seoul'
```

해결은 `python -m pip install tzdata`입니다. 가상 환경에 패키지를 설치하는 법은 [pip와 가상 환경](./06-pip-venv)에서 배웁니다.
:::

### random: 무작위

```python
# rnd_basic.py
import random

print(random.random())
print(random.randint(1, 6))
print(random.uniform(1.0, 2.0))
print(random.choice(["아메리카노", "라떼", "모카"]))
```

실행할 때마다 달라지는 결과의 한 예입니다.

```text
0.6449452138289407
6
1.1169860705838661
모카
```

| 함수 | 결과 |
|---|---|
| `random.random()` | 0 이상 1 미만의 실수 |
| `random.randint(a, b)` | a 이상 **b 이하**의 정수(끝 포함) |
| `random.uniform(a, b)` | a ~ b 사이의 실수 |
| `random.choice(목록)` | 목록에서 하나 |
| `random.choices(목록, k=n)` | n개를 **중복 허용**해서(가중치 가능) |
| `random.sample(목록, n)` | n개를 **중복 없이** |
| `random.shuffle(리스트)` | 리스트를 **제자리에서** 섞음(반환값 `None`) |

`randint`는 `range`와 달리 **끝 값을 포함**합니다. `randint(1, 6)`은 6도 나옵니다.

```python
# rnd_more.py
import random

random.seed(1)
members = ["김하나", "이두리", "박세찬", "최네모", "정다섯"]
print("2명 뽑기(중복 없음):", random.sample(members, 2))
print("3번 뽑기(중복 가능):", random.choices(members, k=3))
print("가중치:", random.choices(["꽝", "쿠폰", "무료 음료"], weights=[80, 15, 5], k=5))
deck = members[:]
random.shuffle(deck)
print("섞은 순서:", deck)
print("원본은 그대로:", members)
print("로또:", sorted(random.sample(range(1, 46), 6)))
```

```text
2명 뽑기(중복 없음): ['이두리', '김하나']
3번 뽑기(중복 가능): ['이두리', '박세찬', '박세찬']
가중치: ['꽝', '꽝', '꽝', '꽝', '쿠폰']
섞은 순서: ['정다섯', '이두리', '박세찬', '김하나', '최네모']
원본은 그대로: ['김하나', '이두리', '박세찬', '최네모', '정다섯']
로또: [2, 7, 15, 18, 21, 38]
```

- `choices`는 같은 사람이 여러 번 뽑힐 수 있고(박세찬 두 번), `weights`로 확률을 조절합니다(꽝 80 : 쿠폰 15 : 무료 음료 5).
- `shuffle`은 원본을 바꾸므로, 원본을 지키려면 `members[:]`로 복사한 뒤 섞습니다([얕은 복사](../part3-collections/08-mutability-copy)).
- 맨 위의 `random.seed(1)` 덕분에 이 결과는 3.13에서 몇 번을 실행해도 같습니다.

#### seed: 결과를 다시 만들 수 있게

컴퓨터의 난수는 사실 **정해진 계산으로 만든 "가짜" 난수(의사 난수)** 입니다. 시작값(seed)이 같으면 같은 순서의 수가 나옵니다.

```python
# rnd_seed.py
import random

random.seed(2026)
print([random.randint(1, 45) for _ in range(6)])
random.seed(2026)
print([random.randint(1, 45) for _ in range(6)])
```

```text
[8, 21, 33, 33, 42, 7]
[8, 21, 33, 33, 42, 7]
```

같은 seed로 두 번 뽑았더니 똑같은 6개가 나왔습니다. 테스트나 시뮬레이션 결과를 **다시 재현**해야 할 때 씁니다. `randint`를 여러 번 부르면 33처럼 같은 수가 두 번 나올 수 있다는 것도 볼 수 있습니다. 중복 없는 번호가 필요하면 `sample`을 씁니다. (같은 seed라도 파이썬 버전이 크게 다르면 결과가 달라질 수 있습니다.)

#### 보안에는 secrets

`random`은 다음 값을 **예측할 수 있는** 방식이라, 비밀번호 재설정 토큰 · 인증 코드 · 쿠폰 코드처럼 **추측당하면 안 되는 값**에는 쓰면 안 됩니다. 이럴 때는 표준 라이브러리 `secrets`를 씁니다.

```python
# rnd_secrets.py
import secrets

print(secrets.token_hex(8))
print(secrets.token_urlsafe(12))
print(secrets.randbelow(1000000))
```

실행할 때마다 달라지는 결과의 한 예입니다.

```text
d998ee16df53d3ce
NBWcq2IxdvhOLnpK
756396
```

`token_hex(8)`은 8바이트를 16진수 16글자로, `token_urlsafe(12)`는 웹 주소에 써도 되는 글자로, `randbelow(n)`은 0 이상 n 미만의 정수를 만듭니다. 운영체제가 제공하는 안전한 난수를 씁니다.

### os: 운영체제와 대화하기

```python
# os_basic.py
import os

print("현재 폴더:", os.getcwd())
print("구분자:", repr(os.sep))
print("운영체제 이름:", os.name)
print("CPU 코어 수가 있나요?", os.cpu_count() is not None)
print("폴더 목록 일부:", sorted(os.listdir("."))[:3])
```

Windows에서 실행한 결과입니다.

```text
현재 폴더: C:\py-practice
구분자: '\\'
운영체제 이름: nt
CPU 코어 수가 있나요? True
폴더 목록 일부: ['argparse_demo.py', 'dt_bad.py', 'dt_delta.py']
```

- `os.name`은 Windows에서 `"nt"`, macOS · 리눅스에서 `"posix"`입니다.
- 경로 · 폴더 작업은 [pathlib](../part4-files-errors/04-pathlib)이 더 편하므로, 새 코드에서 `os`를 직접 쓰는 가장 중요한 이유는 아래의 **환경 변수**입니다.

#### os.environ: 환경 변수

**환경 변수(environment variable)** 는 운영체제가 프로그램에 넘겨주는 "이름 = 값" 설정입니다. `PATH`(명령을 찾을 폴더 목록)가 대표적입니다. 파이썬에서는 `os.environ`이라는 딕셔너리 비슷한 객체로 읽습니다.

```python
# os_env.py
import os

print("PATH가 있나요?", "PATH" in os.environ)
print(type(os.environ).__name__)
print("CAFE_MODE:", os.environ.get("CAFE_MODE", "(설정 안 됨)"))
print("getenv:", os.getenv("CAFE_MODE", "dev"))
```

```text
PATH가 있나요? True
_Environ
CAFE_MODE: (설정 안 됨)
getenv: dev
```

- `os.environ.get("이름", 기본값)` 또는 `os.getenv("이름", 기본값)`: 없으면 기본값을 돌려줍니다.
- `os.environ["이름"]`: 없으면 `KeyError`가 납니다.
- 값은 **항상 문자열**입니다. 숫자가 필요하면 `int(os.getenv("CAFE_PORT", "8000"))`처럼 바꿉니다.

#### 비밀 값은 코드가 아니라 환경 변수로

API 키 · 비밀번호 · 토큰을 코드에 직접 적으면, 코드를 git에 올리거나 동료에게 보내는 순간 **비밀이 함께 퍼집니다.** 그래서 비밀 값은 환경 변수로 넘기고 코드에서는 이름으로만 읽습니다.

```python
# os_env_key.py
import os

api_key = os.environ["CAFE_API_KEY"]
print("키 길이:", len(api_key))
```

환경 변수를 설정하지 않고 실행하면:

```text
Traceback (most recent call last):
  File "C:\py-practice\os_env_key.py", line 4, in <module>
    api_key = os.environ["CAFE_API_KEY"]
              ~~~~~~~~~~^^^^^^^^^^^^^^^^
  File "<frozen os>", line 716, in __getitem__
KeyError: 'CAFE_API_KEY'
```

`KeyError`만 보고는 사용자가 무엇을 해야 할지 모르므로, 친절한 안내와 함께 끝내는 것이 좋습니다.

```python
# os_env_safe.py
import os
import sys

api_key = os.environ.get("CAFE_API_KEY")
if not api_key:
    sys.exit("환경 변수 CAFE_API_KEY를 설정한 뒤 다시 실행해 주세요.")
print("키를 읽었습니다. 앞 4글자:", api_key[:4] + "****")
```

환경 변수는 터미널에서 이렇게 설정합니다. 예시 값 `test-1234-abcd`는 가짜입니다.

::: code-group
```powershell [Windows PowerShell]
$env:CAFE_API_KEY = "test-1234-abcd"   # 이 터미널 창에서만 유효
python os_env_safe.py
Remove-Item Env:CAFE_API_KEY           # 설정 지우기
python os_env_safe.py
```

```bash [macOS/Linux]
export CAFE_API_KEY="test-1234-abcd"   # 이 터미널 창에서만 유효
python os_env_safe.py
unset CAFE_API_KEY                     # 설정 지우기
python os_env_safe.py
```
:::

```text
키를 읽었습니다. 앞 4글자: test****
환경 변수 CAFE_API_KEY를 설정한 뒤 다시 실행해 주세요.
```

- 비밀 값은 화면 · 로그에 **전부 찍지 않습니다.** 확인이 필요하면 위처럼 앞 몇 글자만 보이고 나머지는 가립니다.
- 터미널에서 설정한 값은 그 창을 닫으면 사라집니다. 매번 입력하기 번거로우면 `.env` 파일에 적고 `python-dotenv` 같은 외부 패키지로 읽는 방법을 많이 쓰는데, 이때 **`.env` 파일은 반드시 `.gitignore`에 넣어 저장소에 올리지 않습니다.**
- 파이썬 안에서 `os.environ["이름"] = "값"`으로 바꾸면 **그 프로그램(과 그 프로그램이 실행하는 자식 프로그램)** 안에서만 바뀌고, 터미널이나 다른 프로그램에는 영향이 없습니다.

```python
# os_env_set.py
import os

os.environ["CAFE_MODE"] = "test"
print(os.environ["CAFE_MODE"])
```

```text
test
```

### sys: 파이썬 실행 환경

```python
# sys_info.py
import sys

print(sys.version_info)
print(sys.version_info >= (3, 11))
print(sys.platform)
print(sys.executable.endswith(("python.exe", "python", "python3")))
```

```text
sys.version_info(major=3, minor=13, micro=3, releaselevel='final', serial=0)
True
win32
True
```

- `sys.version_info`: 실행 중인 파이썬 버전입니다. 튜플처럼 비교할 수 있어서 `sys.version_info >= (3, 11)`로 "3.11 이상인지" 검사합니다.
- `sys.platform`: Windows는 `"win32"`(64비트여도), macOS는 `"darwin"`, 리눅스는 `"linux"`입니다.
- `sys.executable`: 지금 실행 중인 파이썬 실행 파일의 경로입니다. "어느 파이썬(가상 환경)으로 실행되고 있나?"를 확인할 때 아주 유용합니다([pip와 venv](./06-pip-venv)). 여기서는 개인 경로가 드러나지 않도록 끝부분만 확인했습니다.
- `sys.path`: 모듈 검색 경로([import 레슨](./01-import)).

#### sys.argv: 명령줄 인수

터미널에서 `python 파일.py` 뒤에 적은 단어들을 **명령줄 인수(command-line arguments)** 라고 합니다. `sys.argv` 리스트에 들어옵니다.

```python
# sys_argv.py
import sys

print("argv:", sys.argv)
print("인수 개수:", len(sys.argv) - 1)
for i, arg in enumerate(sys.argv[1:], start=1):
    print(f"  {i}번째: {arg!r}")
```

```powershell
python sys_argv.py 아메리카노 2 "샷 추가"
```

```text
argv: ['sys_argv.py', '아메리카노', '2', '샷 추가']
인수 개수: 3
  1번째: '아메리카노'
  2번째: '2'
  3번째: '샷 추가'
```

- `sys.argv[0]`은 스크립트 이름이고, 실제 인수는 `sys.argv[1:]`입니다.
- 인수는 공백으로 나뉩니다. 공백이 든 값은 따옴표로 감쌉니다(`"샷 추가"`).
- **모든 인수는 문자열**입니다. `'2'`를 숫자로 쓰려면 `int()`로 바꿉니다.

#### sys.exit: 종료 코드

프로그램은 끝날 때 운영체제에 **종료 코드(exit code)** 라는 숫자를 돌려줍니다. 관례상 **0은 성공, 0이 아니면 실패**입니다. 배치 파일 · 스케줄러 · CI 도구는 이 숫자로 성공 여부를 판단합니다.

```python
# sum_args.py
import sys


def main():
    if len(sys.argv) < 2:
        print("사용법: python sum_args.py 숫자 [숫자 ...]")
        return 1
    try:
        numbers = [int(a) for a in sys.argv[1:]]
    except ValueError as e:
        print("숫자만 입력해 주세요:", e)
        return 2
    print("합계:", sum(numbers))
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

::: code-group
```powershell [Windows PowerShell]
python sum_args.py 4500 5000 1200
$LASTEXITCODE
python sum_args.py 10 열
$LASTEXITCODE
```

```bash [macOS/Linux]
python sum_args.py 4500 5000 1200
echo $?
python sum_args.py 10 열
echo $?
```
:::

```text
합계: 10700
0
숫자만 입력해 주세요: invalid literal for int() with base 10: '열'
2
```

- `main()`이 돌려준 숫자를 `sys.exit()`에 넘겨 종료 코드로 씁니다. [지난 레슨](./02-main-package)의 `main()` 관례를 확장한 모양입니다.
- PowerShell은 `$LASTEXITCODE`, macOS · 리눅스 셸은 `$?`로 직전 프로그램의 종료 코드를 봅니다.
- `sys.exit("메시지")`처럼 문자열을 주면 그 메시지를 표준 오류에 찍고 종료 코드 1로 끝납니다(위 `os_env_safe.py`).
- `sys.exit()`는 사실 `SystemExit` 예외를 일으킵니다. 그래서 [예외 계층](../part4-files-errors/01-exceptions)에서 본 것처럼 맨 `except:`로 감싸면 종료가 막힐 수 있습니다.

### math: 수학 함수

```python
# math_demo.py
import math

print(math.pi)
print(math.sqrt(2))
print(math.ceil(4.1), math.floor(4.9), math.trunc(-4.9))
print(math.isclose(0.1 + 0.2, 0.3), 0.1 + 0.2 == 0.3)
print(math.gcd(12, 18), math.lcm(4, 6))
print(math.prod([2, 3, 4]), math.fsum([0.1] * 10), sum([0.1] * 10))
print(round(2.5), round(3.5), round(2.675, 2))
```

```text
3.141592653589793
1.4142135623730951
5 4 -4
True False
6 12
24 1.0 1.0
2 4 2.67
```

| 함수 | 뜻 | 예 |
|---|---|---|
| `math.ceil(x)` | 올림 | `ceil(4.1)` → 5 |
| `math.floor(x)` | 내림 | `floor(4.9)` → 4 |
| `math.trunc(x)` | 0 쪽으로 버림 | `trunc(-4.9)` → -4 |
| `math.sqrt(x)` | 제곱근 | `sqrt(2)` → 1.414… |
| `math.isclose(a, b)` | 실수가 "거의 같은지" | `isclose(0.1+0.2, 0.3)` → True |
| `math.gcd`, `math.lcm` | 최대공약수, 최소공배수(`lcm`은 3.9+) | 6, 12 |
| `math.prod(목록)` | 모두 곱하기(3.8+) | 24 |
| `math.fsum(목록)` | 오차를 줄인 실수 합 | |

- `0.1 + 0.2 == 0.3`이 `False`인 것은 컴퓨터가 실수를 2진수로 근사해 저장하기 때문입니다([자료형 레슨](../part1-basics/02-types)). 실수끼리 같은지 비교할 때는 `math.isclose`를 씁니다.
- 내장 `round()`는 **딱 절반(.5)일 때 짝수 쪽으로** 반올림합니다(은행가 반올림). 그래서 `round(2.5)`는 2, `round(3.5)`는 4입니다. `round(2.675, 2)`가 2.68이 아니라 2.67인 것은 2.675가 실제로는 2.67499…로 저장되어 있기 때문입니다.
- 금액처럼 **정확한 소수 계산과 우리가 아는 반올림**이 필요하면 `decimal` 모듈을 씁니다. 이 위키의 예제처럼 원 단위 정수로만 계산하는 것도 좋은 방법입니다.

### shutil: 파일 · 폴더 복사와 이동(간단히)

`pathlib`은 파일 하나를 다루는 데 강하고, **폴더째 복사 · 이동 · 압축 · 삭제**는 `shutil`(shell utilities)이 맡습니다.

::: danger rmtree는 폴더를 통째로, 휴지통 없이 지웁니다
`shutil.rmtree(경로)`는 그 폴더와 안의 모든 파일을 **되돌릴 수 없게** 지웁니다. 경로를 변수로 만들 때 빈 문자열이나 상위 폴더가 들어가지 않는지 반드시 확인하고, 실습 폴더 안에서만 연습합니다. `shutil.move()`도 대상에 같은 이름이 있으면 덮어쓸 수 있습니다.
:::

```python
# shutil_demo.py
import shutil
from pathlib import Path

work = Path("shutil_work")
(work / "src").mkdir(parents=True, exist_ok=True)
(work / "src" / "menu.txt").write_text("아메리카노 4500\n", encoding="utf-8")

copied = shutil.copy2(work / "src" / "menu.txt", work / "menu_copy.txt")
print("copy2:", Path(copied).name, Path(copied).read_text(encoding="utf-8").strip())

shutil.copytree(work / "src", work / "src_backup", dirs_exist_ok=True)
print("copytree:", sorted(p.name for p in (work / "src_backup").iterdir()))

moved = shutil.move(work / "menu_copy.txt", work / "src_backup" / "menu_moved.txt")
print("move:", Path(moved).relative_to(work).as_posix())

zip_path = shutil.make_archive(str(work / "backup"), "zip", root_dir=work / "src_backup")
print("make_archive:", Path(zip_path).name)

total, used, free = shutil.disk_usage(".")
print("disk_usage 값 3개가 정수인가요?", all(isinstance(v, int) for v in (total, used, free)))

shutil.rmtree(work / "src_backup")
print("rmtree 뒤 존재:", (work / "src_backup").exists())
```

```text
copy2: menu_copy.txt 아메리카노 4500
copytree: ['menu.txt']
move: src_backup/menu_moved.txt
make_archive: backup.zip
disk_usage 값 3개가 정수인가요? True
rmtree 뒤 존재: False
```

| 함수 | 하는 일 |
|---|---|
| `shutil.copy(src, dst)` | 파일 내용 복사 |
| `shutil.copy2(src, dst)` | 내용 + 수정 시각 등 정보까지 복사(백업에 적합) |
| `shutil.copytree(src, dst, dirs_exist_ok=True)` | 폴더째 복사(`dirs_exist_ok`는 3.8+) |
| `shutil.move(src, dst)` | 이동 · 이름 바꾸기(드라이브가 달라도 됨) |
| `shutil.make_archive(이름, "zip", root_dir=폴더)` | 폴더를 zip으로 압축 |
| `shutil.rmtree(폴더)` | 폴더를 통째로 삭제 |
| `shutil.disk_usage(경로)` | 디스크 전체 · 사용 · 남은 용량(바이트) |

디스크 용량은 PC마다 다르므로 값 대신 자료형만 확인했습니다. 파일 정리 자동화는 [업무 자동화 1](../part10-practice/01-file-automation)에서 이 함수들을 본격적으로 씁니다.

### argparse: 옵션 있는 명령줄 프로그램 맛보기

`sys.argv`를 직접 다루면 "인수가 몇 개인지", "숫자인지", "도움말은 어떻게 보여 줄지"를 모두 손으로 처리해야 합니다. 표준 라이브러리 `argparse`가 이것을 대신해 줍니다.

```python
# argparse_demo.py
import argparse


def main():
    parser = argparse.ArgumentParser(description="한빛 카페 주문 금액 계산기")
    parser.add_argument("menu", help="메뉴 이름")
    parser.add_argument("qty", type=int, help="수량")
    parser.add_argument("--size", choices=["R", "L"], default="R", help="크기 (기본 R)")
    parser.add_argument("--takeout", action="store_true", help="포장이면 붙임")
    args = parser.parse_args()

    prices = {"아메리카노": 4500, "라떼": 5000}
    price = prices.get(args.menu, 0) + (500 if args.size == "L" else 0)
    total = price * args.qty
    where = "포장" if args.takeout else "매장"
    print(f"{args.menu}({args.size}) {args.qty}잔 [{where}] = {total:,}원")


if __name__ == "__main__":
    main()
```

도움말은 자동으로 만들어집니다.

```powershell
python argparse_demo.py -h
```

```text
usage: argparse_demo.py [-h] [--size {R,L}] [--takeout] menu qty

한빛 카페 주문 금액 계산기

positional arguments:
  menu          메뉴 이름
  qty           수량

options:
  -h, --help    show this help message and exit
  --size {R,L}  크기 (기본 R)
  --takeout     포장이면 붙임
```

```powershell
python argparse_demo.py 라떼 2 --size L --takeout
python argparse_demo.py 아메리카노 3
```

```text
라떼(L) 2잔 [포장] = 11,000원
아메리카노(R) 3잔 [매장] = 13,500원
```

잘못된 입력은 argparse가 알아서 안내하고 종료 코드 2로 끝냅니다.

```powershell
python argparse_demo.py 라떼 두
python argparse_demo.py 라떼 1 --size M
```

```text
usage: argparse_demo.py [-h] [--size {R,L}] [--takeout] menu qty
argparse_demo.py: error: argument qty: invalid int value: '두'
usage: argparse_demo.py [-h] [--size {R,L}] [--takeout] menu qty
argparse_demo.py: error: argument --size: invalid choice: 'M' (choose from R, L)
```

- **위치 인수**(`menu`, `qty`): 순서대로 꼭 넣어야 하는 값. `type=int`로 자동 변환 · 검사합니다.
- **옵션 인수**(`--size`, `--takeout`): `--`로 시작하고 생략할 수 있습니다. `choices`로 허용 값을, `default`로 기본값을, `action="store_true"`로 "붙이면 True"인 스위치를 만듭니다.
- 결과는 `args.menu`, `args.qty`처럼 속성으로 꺼냅니다.

argparse는 [실습 프로젝트 3: 로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer)에서 본격적으로 씁니다.

## 자주 하는 실수

### 실수 1: %m과 %M을 바꿔 쓰기

```python
>>> from datetime import datetime
>>> datetime(2026, 11, 30, 14, 5).strftime("%Y-%M-%d")
'2026-05-30'
```

- **원인**: `%M`은 **분**(5분 → `05`), `%m`이 **월**입니다. 오류 없이 엉뚱한 날짜가 나와 알아채기 어렵습니다.
- **해결**: 연 · 월 · 일은 `%Y-%m-%d`, 시 · 분 · 초는 `%H:%M:%S`로 외워 둡니다. 대문자 M은 시각 쪽입니다.

### 실수 2: strptime 서식과 문자열 모양이 다름

```text
ValueError: time data '2026/11/30' does not match format '%Y-%m-%d'
```

- **원인**: 구분자(`/`와 `-`), 자릿수, 공백까지 서식과 문자열이 정확히 같아야 합니다.
- **해결**: 읽으려는 문자열을 `repr()`로 찍어 앞뒤 공백까지 확인하고 서식을 맞춥니다. 여러 모양이 섞여 있으면 서식 목록을 `for`로 돌며 `try` / `except ValueError`로 하나씩 시도합니다.

### 실수 3: naive와 aware datetime 섞기

```text
TypeError: can't subtract offset-naive and offset-aware datetimes
```

- **원인**: 시간대 없는 `datetime.now()`와 시간대 있는 값을 함께 계산했습니다.
- **해결**: 한쪽으로 통일합니다. 시간대가 필요한 프로그램이면 처음부터 `datetime.now(ZoneInfo("Asia/Seoul"))`처럼 모든 시각에 시간대를 붙입니다.

### 실수 4: os.environ[...]로 없는 환경 변수 읽기

```text
KeyError: 'CAFE_API_KEY'
```

- **원인**: 환경 변수를 설정하지 않았거나, **다른 터미널 창**에서 설정했습니다. 환경 변수는 설정한 창(과 그 창에서 실행한 프로그램)에만 적용됩니다. VS Code의 터미널은 VS Code를 실행한 시점의 환경을 물려받는다는 점도 헷갈리는 원인입니다.
- **해결**: 같은 창에서 설정 후 실행하고, 코드에서는 `os.environ.get()`으로 읽어 없을 때 안내 메시지와 함께 `sys.exit()`합니다.

### 실수 5: 명령줄 인수를 숫자처럼 쓰기

```python
>>> argv = ["sum.py", "4500", "5000"]   # sys.argv를 흉내 낸 리스트
>>> argv[1] + argv[2]
'45005000'
```

- **원인**: `sys.argv`의 값은 모두 문자열이라 `+`가 문자열 이어 붙이기가 됐습니다.
- **해결**: `int(argv[1])`처럼 바꾸거나, `argparse`의 `type=int`를 씁니다.

### 실수 6: shuffle의 결과를 변수에 담기

```python
>>> import random
>>> menu = ["아메리카노", "라떼", "모카"]
>>> shuffled = random.shuffle(menu)
>>> print(shuffled)
None
```

- **원인**: `shuffle`은 리스트를 **제자리에서** 섞고 `None`을 돌려줍니다([리스트의 sort와 같은 방식](../part3-collections/06-sorting)).
- **해결**: `random.shuffle(menu)` 후 `menu`를 쓰거나, 원본을 지키며 섞은 새 리스트가 필요하면 `random.sample(menu, len(menu))`를 씁니다.

## 직접 해 보기

### 문제 1 ⭐ D-day 계산기

`d_day(target, today)`를 만들어 남은 날이면 `D-31`, 당일이면 `D-DAY`, 지났으면 `D+273`처럼 돌려주세요. 기준일은 `date(2026, 11, 30)`으로 고정합니다(실행 날짜에 따라 결과가 바뀌지 않게).

::: details 정답 보기
```python
# ex1_dday.py
from datetime import date

def d_day(target, today):
    diff = (target - today).days
    if diff > 0:
        return f"D-{diff}"
    if diff == 0:
        return "D-DAY"
    return f"D+{-diff}"

today = date(2026, 11, 30)
for name, d in [("연말 행사", date(2026, 12, 31)), ("오늘 회의", date(2026, 11, 30)), ("오픈일", date(2026, 3, 2))]:
    print(name, d_day(d, today))
```

```text
연말 행사 D-31
오늘 회의 D-DAY
오픈일 D+273
```

기준일을 매개변수로 받으면 `date.today()`를 쓸 때보다 테스트하기 쉽습니다. 실제 프로그램에서는 `d_day(target, date.today())`로 부릅니다.
:::

### 문제 2 ⭐ 날짜가 들어간 파일 이름

`report_name(prefix, when)`이 `sales_20261130_2105.csv`처럼 "접두어_연월일_시분.csv" 모양의 이름을 돌려주게 하세요.

::: details 정답 보기
```python
# ex2_filename.py
from datetime import datetime

def report_name(prefix, when):
    return f"{prefix}_{when:%Y%m%d_%H%M}.csv"

print(report_name("sales", datetime(2026, 11, 30, 21, 5)))
print(report_name("stock", datetime(2027, 1, 2, 7, 30)))
```

```text
sales_20261130_2105.csv
stock_20270102_0730.csv
```

자릿수가 고정(`01`, `07`)이라 파일 탐색기에서 이름순으로 정렬하면 시간순과 같아집니다.
:::

### 문제 3 ⭐⭐ 다시 만들 수 있는 추첨

참가자 목록에서 당첨자 n명을 중복 없이 뽑는 `raffle(entries, winners, seed=None)`을 만드세요. 같은 seed를 주면 항상 같은 결과가 나와야 하고, 프로그램의 다른 곳에서 쓰는 `random`의 상태에는 영향을 주지 않아야 합니다.

힌트: `random.Random(seed)`는 자기만의 seed를 가진 별도의 난수 생성기를 만듭니다.

::: details 정답 보기
```python
# ex3_raffle.py
import random

def raffle(entries, winners, seed=None):
    rng = random.Random(seed)
    return rng.sample(entries, winners)

people = ["김하나", "이두리", "박세찬", "최네모", "정다섯", "한여섯"]
print(raffle(people, 2, seed=42))
print(raffle(people, 2, seed=42))
```

```text
['한여섯', '김하나']
['한여섯', '김하나']
```

`random.seed()`는 모듈 전체가 함께 쓰는 생성기를 바꾸지만, `random.Random(seed)`는 이 함수 안에서만 쓰는 독립된 생성기라 다른 코드에 영향을 주지 않습니다. 실제 경품 추첨처럼 공정성이 중요하면 seed를 공개하거나 `secrets` 기반으로 뽑는 방법을 검토합니다.
:::

### 문제 4 ⭐⭐ 명령줄 평균 계산기

명령줄 인수로 받은 숫자들의 평균을 소수 둘째 자리까지 출력하세요. 인수가 없으면 사용법을 출력하고 종료 코드 1, 숫자가 아닌 값이 있으면 종료 코드 2로 끝냅니다. `main(argv)`가 인수 리스트를 받게 만들어 보세요.

::: details 정답 보기
```python
# ex4_avg_args.py
import sys


def main(argv):
    try:
        nums = [float(a) for a in argv]
    except ValueError:
        print("숫자만 입력해 주세요.")
        return 2
    if not nums:
        print("사용법: python ex4_avg_args.py 숫자 [숫자 ...]")
        return 1
    print(f"평균: {sum(nums) / len(nums):.2f}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
```

```powershell
python ex4_avg_args.py 4.5 3 5
python ex4_avg_args.py
```

```text
평균: 4.17
사용법: python ex4_avg_args.py 숫자 [숫자 ...]
```

종료 코드는 각각 0과 1입니다(bash의 `echo $?`로 확인). `main()`이 `sys.argv`를 직접 읽지 않고 인수로 받으면 테스트에서 `main(["1", "2"])`처럼 부를 수 있습니다.
:::

### 문제 5 ⭐⭐⭐ 일주일 근무표

2026년 12월 1일부터 7일 동안 날짜와 한국어 요일을 출력하고, 직원 `["김하나", "이두리", "박세찬"]`을 차례로 배정하세요. 월요일은 정기 휴무로 "휴무"라고 출력합니다.

::: details 정답 보기
```python
# ex5_shift.py
from datetime import date, timedelta

start = date(2026, 12, 1)
staff = ["김하나", "이두리", "박세찬"]
for i in range(7):
    day = start + timedelta(days=i)
    weekday = "월화수목금토일"[day.weekday()]
    who = "휴무" if weekday == "월" else staff[i % len(staff)]
    print(f"{day:%m/%d}({weekday}) {who}")
```

```text
12/01(화) 김하나
12/02(수) 이두리
12/03(목) 박세찬
12/04(금) 김하나
12/05(토) 이두리
12/06(일) 박세찬
12/07(월) 휴무
```

`i % len(staff)`는 0, 1, 2, 0, 1, 2…로 돌아가며 직원을 고릅니다. 휴무일에도 `i`는 계속 늘어나므로, 휴무일 다음 날부터 순서를 이어 가고 싶다면 별도의 카운터 변수를 두면 됩니다.
:::

## 확인 퀴즈

**1.** `date(2026, 11, 30) + timedelta(days=100)`의 결과와, `timedelta`에 `months`가 없는 이유는?

::: details 정답
`2027-03-10`입니다. 달마다 일 수가 달라 "1개월"의 길이가 일정하지 않기 때문에 `timedelta`는 일 · 초 단위 기간만 다룹니다.
:::

**2.** `strftime("%Y-%m-%d %H:%M")`에서 `%m`과 `%M`은 각각 무엇인가요?

::: details 정답
`%m`은 월(01~12), `%M`은 분(00~59)입니다.
:::

**3.** 비밀번호 재설정 링크의 토큰을 만들 때 `random` 대신 무엇을 써야 하고, 이유는?

::: details 정답
`secrets` 모듈(`secrets.token_urlsafe()` 등)을 씁니다. `random`은 다음 값을 예측할 수 있는 의사 난수라 보안 용도에 안전하지 않습니다.
:::

**4.** API 키를 코드에 직접 적지 않고 `os.environ`으로 읽는 이유는?

::: details 정답
코드는 git 저장소나 동료에게 공유되므로, 코드에 적은 비밀 값은 함께 퍼집니다. 환경 변수로 넘기면 코드에는 이름만 남고 실제 값은 각자의 실행 환경에만 있습니다.
:::

**5.** `python sum.py 3 4`를 실행했을 때 `sys.argv`의 값과, 종료 코드 0과 1의 관례적 의미는?

::: details 정답
`['sum.py', '3', '4']`이고 모든 값은 문자열입니다. 종료 코드 0은 성공, 0이 아닌 값(1 등)은 실패를 뜻합니다.
:::

## 정리

- 표준 라이브러리는 설치 없이 쓰는 공구함입니다. 직접 만들기 전에 이미 있는지 먼저 찾습니다.
- `datetime`의 `date` · `datetime`은 시점, `timedelta`는 기간입니다. `strftime`으로 문자열을 만들고 `strptime` · `fromisoformat`으로 읽으며, 시간대는 `zoneinfo`(Windows는 `tzdata` 필요할 수 있음)로 붙입니다.
- `random`은 무작위 뽑기 · 섞기, `seed`로 재현, 보안 값은 `secrets`로 만듭니다.
- 비밀 값은 `os.environ.get()`으로 읽고 코드 · 로그에 남기지 않습니다.
- `sys.argv`로 명령줄 인수(모두 문자열)를 받고, `sys.exit(main())`으로 종료 코드를 돌려줍니다. 옵션이 많아지면 `argparse`를 씁니다.
- `math`는 올림 · 내림 · `isclose`, `shutil`은 폴더 복사 · 이동 · 압축 · 삭제(`rmtree`는 신중히)를 맡습니다.

## 다음 단계

문자열에서 "전화번호처럼 생긴 부분", "날짜 모양"처럼 **패턴**으로 찾고 바꾸는 일은 `split`이나 `find`로는 금방 한계에 부딪힙니다. 패턴 검색의 표준 도구인 정규식을 배웁니다. → [정규식 기초: re 모듈](./04-re-basics)
