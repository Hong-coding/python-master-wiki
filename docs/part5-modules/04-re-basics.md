---
title: '정규식 기초: re 모듈'
---

# 정규식 기초: re 모듈

<LessonMeta level="초급" :minutes="45" prev="datetime · random · os · sys · math · shutil · argparse로 표준 라이브러리를 둘러봤습니다." />

## 이번에 배울 것

- **정규식(regular expression)** 이 무엇이고, 문자열 메서드로는 어려운 일이 무엇인지
- 정규식은 왜 **raw 문자열 `r"..."`** 로 쓰는지(`\b` 함정 재현)
- `re.search` · `re.match` · `re.fullmatch`의 차이와 **Match 객체**
- `re.findall` · `re.finditer`로 모두 찾기, `re.sub`로 바꾸기, `re.split`으로 나누기
- 메타문자: `.` `^` `$` `*` `+` `?` `{m,n}` `[]` `|` `()`, 문자 클래스 `\d` `\w` `\s`
- 그룹 `( )`로 일부만 꺼내기, `re.escape`, `re.compile`, 기본 플래그
- 욕심 많은(greedy) 반복과 `.*?`

## 먼저 알아 둘 것

- 문자열 메서드 `find` · `replace` · `split` · `startswith` → [문자열 메서드와 f-string](../part1-basics/05-string-methods)
- 이스케이프 문자(`\n`, `\t`)와 raw 문자열 → [문자열 기초](../part1-basics/04-strings)
- `for` 반복, 리스트 컴프리헨션, `Counter` → [컴프리헨션](../part3-collections/05-comprehension), [collections](../part3-collections/07-collections)

이 레슨은 정규식의 **기초**만 다룹니다. 이름 붙은 그룹, 전후방 탐색, `re.VERBOSE` 같은 심화 내용은 [정규식 심화](../part8-advanced/06-regex-advanced)에서 이어집니다.

## 비유로 이해하기

문자열 메서드 `find("010-1234-5678")`은 **정확한 글자**를 찾습니다. 그런데 우리가 찾고 싶은 것은 대개 "그 번호"가 아니라 "**전화번호처럼 생긴 것** 아무거나"입니다.

정규식은 **모양으로 찾는 수배 전단**입니다. "키 170~180, 안경, 파란 모자"처럼 특징을 적으면 그 특징에 맞는 사람을 모두 찾아 주듯, "숫자 3개, 하이픈, 숫자 4개, 하이픈, 숫자 4개"라고 적으면 그 모양의 문자열을 모두 찾아 줍니다. 그 특징을 적는 약속된 기호가 `\d`(숫자), `{4}`(4번), `+`(1번 이상) 같은 **메타문자**입니다.

| 하고 싶은 일 | 문자열 메서드 | 정규식 |
|---|---|---|
| "라떼"라는 글자가 있나? | `"라떼" in s` | 필요 없음 |
| 숫자가 들어간 부분을 모두 찾기 | 한 글자씩 반복하며 직접 구현 | `re.findall(r"\d+", s)` |
| 전화번호 모양만 가리기 | 매우 어려움 | `re.sub(r"(\d{3})-\d{4}-(\d{4})", ...)` |
| 쉼표 · 세미콜론 · 슬래시 어느 것으로든 나누기 | 여러 번 `replace` 후 `split` | `re.split(r"[,;/]", s)` |

**단순한 글자 찾기 · 바꾸기는 문자열 메서드가 더 빠르고 읽기 쉽습니다.** 정규식은 "모양"이 필요할 때 꺼내는 도구입니다.

## 개념 설명

### 첫 정규식: re.search

```python
# re_first.py
import re

text = "주문번호 A-1024, 연락처 010-1234-5678로 연락 주세요."
m = re.search(r"\d{3}-\d{4}-\d{4}", text)
print(m)
print(m.group())
print(m.start(), m.end(), m.span())
```

```text
<re.Match object; span=(17, 30), match='010-1234-5678'>
010-1234-5678
17 30 (17, 30)
```

- `re.search(패턴, 문자열)`: 문자열 **어디서든** 패턴과 맞는 **첫 번째** 부분을 찾습니다.
- 패턴 `\d{3}-\d{4}-\d{4}`는 "숫자(`\d`) 3개, 하이픈, 숫자 4개, 하이픈, 숫자 4개"라는 뜻입니다.
- 찾으면 **Match 객체**를 돌려줍니다. `group()`은 찾은 글자, `start()` · `end()` · `span()`은 위치(인덱스)입니다. 17번 글자부터 30번 글자 직전까지입니다.

못 찾으면 `None`을 돌려줍니다. 그래서 결과를 쓰기 전에 **항상 확인**합니다.

```python
# re_none.py
import re

m = re.search(r"\d{3}-\d{4}-\d{4}", "연락처 없음")
print(m)
if m:
    print("찾음:", m.group())
else:
    print("전화번호가 없습니다.")
```

```text
None
전화번호가 없습니다.
```

### 정규식은 raw 문자열로

정규식에는 `\d`, `\b`, `\s`처럼 역슬래시가 많이 나옵니다. 그런데 파이썬 문자열도 역슬래시를 이스케이프 문자(`\n` 줄바꿈 등)로 해석합니다. 두 규칙이 부딪칩니다.

```python
# re_raw_warn.py
import re

print(re.findall("\d+", "라떼 5000원"))
```

```text
C:\py-practice\re_raw_warn.py:4: SyntaxWarning: invalid escape sequence '\d'
  print(re.findall("\d+", "라떼 5000원"))
['5000']
```

결과는 맞게 나왔지만 `SyntaxWarning`(문법 경고)이 붙었습니다. 파이썬 문자열에는 `\d`라는 이스케이프가 없어서 "잘못된 이스케이프"라고 경고한 것입니다(3.12부터 `SyntaxWarning`으로 보입니다). 다행히 이번에는 `\d`가 그대로 남아 동작했지만, 파이썬에 **실제로 있는** 이스케이프와 겹치면 조용히 틀립니다.

```python
# re_b_bug.py
import re

print(re.findall("\bcat\b", "cat catalog cat"))
print(re.findall(r"\bcat\b", "cat catalog cat"))
```

```text
[]
['cat', 'cat']
```

정규식에서 `\b`는 "단어의 경계"인데, 일반 문자열 `"\b"`는 파이썬이 먼저 **백스페이스 문자**로 바꿔 버립니다. 그래서 경고도 없이 아무것도 못 찾았습니다. 앞에 `r`을 붙인 **raw 문자열**은 역슬래시를 그대로 두므로 정규식이 의도대로 동작합니다.

**규칙: 정규식 패턴은 항상 `r"..."`로 씁니다.**

### search · match · fullmatch

```python
# re_match_kinds.py
import re

for s in ["2026-11-30", "오늘은 2026-11-30", "2026-11-30 마감"]:
    pat = r"\d{4}-\d{2}-\d{2}"
    print(f"{s!r:20} search={bool(re.search(pat, s))!s:5} match={bool(re.match(pat, s))!s:5} fullmatch={bool(re.fullmatch(pat, s))}")
```

```text
'2026-11-30'         search=True  match=True  fullmatch=True
'오늘은 2026-11-30'     search=True  match=False fullmatch=False
'2026-11-30 마감'      search=True  match=True  fullmatch=False
```

| 함수 | 어디를 보나요? | 쓰는 곳 |
|---|---|---|
| `re.search` | 문자열 **어디서든** 첫 번째 | "이 글에 날짜가 들어 있나?" |
| `re.match` | 문자열 **맨 앞**에서 시작하는지 | "날짜로 시작하나?" |
| `re.fullmatch` | 문자열 **전체**가 패턴과 똑같은지 | **입력값 검증**: "입력한 값이 날짜 모양인가?" |

입력값을 검사할 때 `search`나 `match`를 쓰면 "2026-11-30 마감"처럼 뒤에 다른 글자가 붙어도 통과해 버립니다. **검증에는 `fullmatch`** 를 씁니다.

```mermaid
flowchart TD
  q["무엇을 하고 싶나요?"] --> a{"하나만? 모두?"}
  a -->|"첫 번째 하나"| s["re.search<br/>Match 또는 None"]
  a -->|"모두 (문자열 목록)"| fa["re.findall<br/>list"]
  a -->|"모두 (위치 정보까지)"| fi["re.finditer<br/>Match를 하나씩"]
  q --> v["입력값 전체가 모양에 맞나?"] --> fm["re.fullmatch"]
  q --> r["찾아서 바꾸기"] --> sub["re.sub"]
  q --> sp["패턴으로 나누기"] --> split["re.split"]
```

첫 번째 하나만 필요하면 `search`, 맞는 것을 모두 문자열로 받으려면 `findall`, 위치까지 필요하면 `finditer`를 씁니다. 입력값 전체를 검증할 때는 `fullmatch`, 바꿀 때는 `sub`, 나눌 때는 `split`을 씁니다.

### 메타문자: 모양을 적는 기호

정규식에서 특별한 뜻을 가진 글자를 **메타문자**라고 합니다.

| 기호 | 뜻 | 예 | 맞는 것 |
|---|---|---|---|
| `.` | 줄바꿈을 뺀 아무 글자 **하나** | `라.떼` | `라테떼`, `라-떼` |
| `^` | 문자열의 **시작** | `^아메` | `아메리카노` (O), `핫 아메리카노` (X) |
| `$` | 문자열의 **끝** | `노$` | `아메리카노` (O), `아메리카노 R` (X) |
| `*` | 앞의 것이 **0번 이상** | `샷*추가` | `추가`, `샷추가`, `샷샷추가` |
| `+` | 앞의 것이 **1번 이상** | `샷+` | `샷`, `샷샷샷` |
| `?` | 앞의 것이 **0번 또는 1번** | `colou?r` | `color`, `colour` |
| `{m}` | 정확히 m번 | `\d{4}` | `2026` |
| `{m,n}` | m번 이상 n번 이하 | `\d{2,4}` | `45`, `2026` |
| `[abc]` | 괄호 안 글자 중 **하나** | `[,;/]` | `,` 또는 `;` 또는 `/` |
| `[a-z]` | 범위 안 글자 하나 | `[가-힣]` | 한글 한 글자 |
| `[^abc]` | 괄호 안 글자를 **뺀** 하나 | `[^\d]` | 숫자가 아닌 글자 |
| `\|` | 또는 | `라떼\|모카` | `라떼` 또는 `모카` |
| `( )` | 묶기 · 그룹 | `(샷)+` | `샷샷` |

```python
# re_meta.py
import re

tests = [
    (r"라.떼", ["라떼", "라테떼", "라뗴", "라-떼"]),
    (r"^아메", ["아메리카노", "핫 아메리카노"]),
    (r"노$", ["아메리카노", "아메리카노 R"]),
    (r"샷+", ["샷", "샷샷샷", "추가"]),
    (r"샷*추가", ["추가", "샷추가", "샷샷추가"]),
    (r"colou?r", ["color", "colour", "colouur"]),
    (r"\d{2,4}", ["7", "45", "2026", "123456"]),
]
for pat, words in tests:
    print(pat, "→", [w for w in words if re.search(pat, w)])
```

```text
라.떼 → ['라테떼', '라-떼']
^아메 → ['아메리카노']
노$ → ['아메리카노']
샷+ → ['샷', '샷샷샷']
샷*추가 → ['추가', '샷추가', '샷샷추가']
colou?r → ['color', 'colour']
\d{2,4} → ['45', '2026', '123456']
```

- `라.떼`는 "라"와 "떼" 사이에 **정확히 한 글자**가 있어야 해서 `라떼`(사이에 아무것도 없음)는 맞지 않았습니다.
- `\d{2,4}`에 `123456`이 맞은 이유: `search`는 **일부분**만 맞아도 찾습니다(`1234`). 전체가 2~4자리인지 보려면 `fullmatch`를 씁니다.
- `*` · `+` · `?` · `{}`는 **바로 앞의 한 글자(또는 괄호 묶음)** 에만 붙습니다. `샷+`는 "샷이 1번 이상"이고, "샷추가"를 통째로 반복하려면 `(샷추가)+`처럼 묶습니다.

### 문자 클래스: \d \w \s

자주 쓰는 글자 묶음에는 줄임 기호가 있습니다.

| 기호 | 뜻 | 반대 |
|---|---|---|
| `\d` | 숫자 한 글자(digit) | `\D` 숫자가 아닌 글자 |
| `\w` | 단어 글자: 문자 · 숫자 · 밑줄(word). **한글도 포함** | `\W` |
| `\s` | 공백 글자: 스페이스 · 탭 · 줄바꿈(space) | `\S` |
| `\b` | 단어의 경계(글자가 아니라 위치) | `\B` |

```python
# re_class.py
import re

text = "Latte 5000원, 아메리카노 4500원! (L) size_R"
print(r"\d+    :", re.findall(r"\d+", text))
print(r"\w+    :", re.findall(r"\w+", text))
print(r"\s     :", len(re.findall(r"\s", text)), "개")
print(r"[A-Z]  :", re.findall(r"[A-Z]", text))
print(r"[가-힣]+:", re.findall(r"[가-힣]+", text))
print(r"[^\w\s]:", re.findall(r"[^\w\s]", text))
print(r"\D+    :", re.findall(r"\D+", "010-1234")[:2])
```

```text
\d+    : ['5000', '4500']
\w+    : ['Latte', '5000원', '아메리카노', '4500원', 'L', 'size_R']
\s     : 5 개
[A-Z]  : ['L', 'L', 'R']
[가-힣]+: ['원', '아메리카노', '원']
[^\w\s]: [',', '!', '(', ')']
\D+    : ['-']
```

- `\w`는 파이썬 3에서 유니코드 문자를 모두 포함하므로 `5000원`, `아메리카노`처럼 한글도 단어 글자로 칩니다. 밑줄(`_`)도 포함입니다(`size_R`).
- `[가-힣]`은 완성형 한글 한 글자(가 ~ 힣)입니다.
- `[^\w\s]`는 "단어 글자도 공백도 아닌 것", 즉 문장 부호를 찾습니다. 대괄호 안에서도 `\w` · `\s`를 쓸 수 있습니다.

### 또는(|)과 그룹( )

```python
# re_alt_group.py
import re

print(re.findall(r"아메리카노|라떼", "라떼 하나, 아메리카노 둘, 모카 셋"))
print(re.findall(r"(?:핫|아이스) 라떼", "핫 라떼, 아이스 라떼, 라떼"))
print(re.findall(r"(핫|아이스) 라떼", "핫 라떼, 아이스 라떼, 라떼"))
```

```text
['라떼', '아메리카노']
['핫 라떼', '아이스 라떼']
['핫', '아이스']
```

- `|`는 "왼쪽 또는 오른쪽"입니다. 범위가 넓어서 `핫|아이스 라떼`라고 쓰면 "핫" 또는 "아이스 라떼"가 됩니다. 일부만 "또는"으로 묶으려면 괄호를 씁니다.
- 괄호 `( )`는 묶기와 동시에 **그룹(캡처)** 을 만듭니다. `findall`은 그룹이 있으면 **그룹 부분만** 돌려주기 때문에 세 번째 줄은 `핫`, `아이스`만 나왔습니다.
- 묶기만 하고 꺼내지는 않으려면 `(?: )`(비캡처 그룹)를 씁니다. 두 번째 줄처럼 전체가 나옵니다.

#### 그룹으로 일부만 꺼내기

그룹은 "찾은 것 중 **일부**"를 따로 꺼낼 때 아주 유용합니다.

```python
# re_group.py
import re

m = re.search(r"(\d{4})-(\d{2})-(\d{2})", "마감일: 2026-12-24")
print(m.group())
print(m.group(1), m.group(2), m.group(3))
print(m.groups())
year, month, day = m.groups()
print(f"{year}년 {int(month)}월 {int(day)}일")
```

```text
2026-12-24
2026 12 24
('2026', '12', '24')
2026년 12월 24일
```

- `group()` 또는 `group(0)`: 전체
- `group(1)`, `group(2)` …: 왼쪽부터 센 괄호 순서대로의 부분
- `groups()`: 모든 그룹을 튜플로. [언패킹](../part3-collections/02-tuple-unpacking)과 잘 어울립니다.
- 찾은 값은 모두 **문자열**입니다. 숫자가 필요하면 `int()`로 바꿉니다.

### findall과 finditer: 모두 찾기

```python
# re_findall_groups.py
import re

log = "아메리카노x2, 라떼x1, 바닐라라떼x3"
print(re.findall(r"(\w+)x(\d+)", log))
for name, qty in re.findall(r"(\w+)x(\d+)", log):
    print(name, int(qty))
```

```text
[('아메리카노', '2'), ('라떼', '1'), ('바닐라라떼', '3')]
아메리카노 2
라떼 1
바닐라라떼 3
```

`findall`의 결과 모양은 그룹 개수에 따라 달라집니다.

| 패턴의 그룹 수 | `findall` 결과 |
|---|---|
| 0개 | 찾은 전체 문자열의 리스트 `['5000', '4500']` |
| 1개 | 그 그룹 문자열의 리스트 `['핫', '아이스']` |
| 2개 이상 | 그룹 튜플의 리스트 `[('아메리카노', '2'), ...]` |

위치 정보나 Match 객체의 기능이 필요하면 `finditer`를 씁니다. Match 객체를 하나씩 돌려줍니다.

```python
# re_finditer.py
import re

text = "A-1024 취소, A-1025 완료, B-0007 완료"
for m in re.finditer(r"([A-Z])-(\d{4})", text):
    print(m.group(), "위치", m.span(), "| 구역", m.group(1), "번호", int(m.group(2)))
```

```text
A-1024 위치 (0, 6) | 구역 A 번호 1024
A-1025 위치 (11, 17) | 구역 A 번호 1025
B-0007 위치 (22, 28) | 구역 B 번호 7
```

### re.sub: 찾아서 바꾸기

```python
# re_sub.py
import re

print(re.sub(r"\s+", " ", "라떼    하나   주세요\t\n감사합니다"))
print(re.sub(r"\d", "*", "카드 1234-5678-9012-3456"))
print(re.sub(r"(\d{3})-(\d{4})-(\d{4})", r"\1-****-\3", "연락처 010-1234-5678"))
print(re.sub(r"[^\d]", "", "₩12,500원"))
print(re.subn(r"라떼", "라테", "라떼, 바닐라라떼, 녹차라떼"))
```

```text
라떼 하나 주세요 감사합니다
카드 ****-****-****-****
연락처 010-****-5678
12500
('라테, 바닐라라테, 녹차라테', 3)
```

- `re.sub(패턴, 바꿀것, 문자열)`: 맞는 부분을 **모두** 바꾼 새 문자열을 돌려줍니다. (원본 문자열은 바뀌지 않습니다.)
- 첫 줄: 여러 개의 공백 · 탭 · 줄바꿈(`\s+`)을 공백 하나로 정리했습니다. 사용자 입력 정리에 자주 씁니다.
- 셋째 줄: 바꿀 문자열 안의 `\1`, `\3`은 **1번 · 3번 그룹이 찾은 글자**입니다. 가운데만 가려 개인정보를 **마스킹**했습니다. 바꿀 문자열도 `r"..."`로 씁니다.
- 넷째 줄: 숫자가 아닌 것을 모두 지워 금액 문자열에서 숫자만 남겼습니다.
- `re.subn`은 바꾼 결과와 **바꾼 횟수**를 튜플로 줍니다.

바꿀 내용에 계산이 필요하면 **함수**를 넘깁니다. 함수는 Match 객체를 받아 바꿀 문자열을 돌려줍니다.

```python
# re_sub_func.py
import re

def add_tax(m):
    price = int(m.group(1))
    return f"{int(price * 1.1)}원"

print(re.sub(r"(\d+)원", add_tax, "아메리카노 4500원, 라떼 5000원"))
```

```text
아메리카노 4950원, 라떼 5500원
```

### re.split: 패턴으로 나누기

```python
# re_split.py
import re

print(re.split(r"[,;/]\s*", "아메리카노, 라떼;모카 / 녹차"))
print("아메리카노, 라떼;모카 / 녹차".split(","))
```

```text
['아메리카노', '라떼', '모카 ', '녹차']
['아메리카노', ' 라떼;모카 / 녹차']
```

구분자가 섞여 있을 때 `str.split`은 한 가지 구분자만 처리하지만, `re.split`은 "쉼표 · 세미콜론 · 슬래시 중 하나 + 뒤따르는 공백"처럼 모양으로 나눕니다. `'모카 '` 뒤의 공백은 패턴이 구분자 **뒤의** 공백만 먹기 때문에 남았습니다. 결과에 `strip()`을 한 번 더 하거나 패턴을 `\s*[,;/]\s*`로 바꾸면 깔끔해집니다.

### 메타문자를 글자 그대로 찾기: 역슬래시와 re.escape

`.`, `+`, `?`, `(`, `)`, `$` 같은 메타문자를 **글자 그대로** 찾으려면 앞에 역슬래시를 붙입니다.

```python
# re_escape.py
import re

price = "4.500"
print(re.findall(r"4.500", "4.500원 4500원 4-500원"))
print(re.findall(r"4\.500", "4.500원 4500원 4-500원"))
print(re.escape("(L) 1+1 행사?"))
print(re.findall(re.escape("1+1"), "1+1 행사, 11 행사"))
```

```text
['4.500', '4-500']
['4.500']
\(L\)\ 1\+1\ 행사\?
['1+1']
```

- `4.500`의 `.`은 "아무 글자"라서 `4-500`까지 찾았습니다. `4\.500`으로 써야 점만 찾습니다.
- 사용자가 입력한 검색어처럼 **어떤 글자가 들어 있을지 모르는 문자열**을 패턴에 넣을 때는 `re.escape()`로 메타문자를 모두 이스케이프합니다. 그러지 않으면 `1+1`의 `+`가 "1번 이상"으로 해석되어 엉뚱한 결과가 나오거나, `(`처럼 짝이 안 맞는 괄호 때문에 오류가 납니다.

### re.compile: 패턴을 미리 만들어 두기

같은 패턴을 여러 번 쓰면 `re.compile()`로 **패턴 객체**를 만들어 둡니다.

```python
# re_compile.py
import re

PHONE = re.compile(r"01[016789]-\d{3,4}-\d{4}")
for line in ["김하나 010-1234-5678", "이두리 02-123-4567", "박세찬 011-123-4567"]:
    m = PHONE.search(line)
    print(line, "→", m.group() if m else "휴대폰 번호 없음")
print(PHONE.pattern)
```

```text
김하나 010-1234-5678 → 010-1234-5678
이두리 02-123-4567 → 휴대폰 번호 없음
박세찬 011-123-4567 → 011-123-4567
01[016789]-\d{3,4}-\d{4}
```

- 패턴 객체에도 `search` · `match` · `fullmatch` · `findall` · `finditer` · `sub` · `split`이 그대로 있습니다(패턴 인수만 빠짐).
- 패턴에 **이름**(`PHONE`)이 붙어 코드가 읽기 쉬워지고, 한 곳에서 고칠 수 있습니다. 모듈 맨 위에 대문자 상수로 두는 경우가 많습니다.
- `re` 모듈은 최근에 쓴 패턴을 내부에 저장해 두기 때문에 성능 차이는 대개 크지 않습니다. 주된 이유는 **읽기 쉬움**입니다.
- 이 예제의 전화번호는 모두 가짜이며, `01[016789]`는 "01 다음에 0 · 1 · 6 · 7 · 8 · 9 중 하나"라는 뜻입니다. 실제 서비스의 번호 규칙은 더 복잡할 수 있습니다.

### 플래그: 대소문자 무시 · 여러 줄

```python
# re_flags.py
import re

print(re.findall(r"latte", "Latte LATTE latte"))
print(re.findall(r"latte", "Latte LATTE latte", flags=re.IGNORECASE))
text = "첫째 줄 주문\n둘째 줄 주문\n셋째 줄 취소"
print(re.findall(r"^\w+", text))
print(re.findall(r"^\w+", text, flags=re.MULTILINE))
```

```text
['latte']
['Latte', 'LATTE', 'latte']
['첫째']
['첫째', '둘째', '셋째']
```

| 플래그 | 줄임 | 뜻 |
|---|---|---|
| `re.IGNORECASE` | `re.I` | 영문 대소문자 무시 |
| `re.MULTILINE` | `re.M` | `^` · `$`가 **각 줄**의 시작 · 끝에도 맞음 |
| `re.DOTALL` | `re.S` | `.`이 줄바꿈까지 맞음 |

여러 개는 `re.I | re.M`처럼 `|`로 합칩니다. 자세한 사용법은 [정규식 심화](../part8-advanced/06-regex-advanced)에서 다룹니다.

### 욕심 많은 반복: .* 와 .*?

`*`, `+`, `{m,n}`은 기본적으로 **가능한 한 길게** 맞추려 합니다(greedy, 욕심 많은). 뒤에 `?`를 붙이면 **가능한 한 짧게** 맞춥니다(lazy, 게으른).

```python
# re_greedy.py
import re

html = "<b>라떼</b>와 <b>모카</b>"
print(re.findall(r"<b>.*</b>", html))
print(re.findall(r"<b>.*?</b>", html))
print(re.findall(r"<b>(.*?)</b>", html))
```

```text
['<b>라떼</b>와 <b>모카</b>']
['<b>라떼</b>', '<b>모카</b>']
['라떼', '모카']
```

`.*`는 첫 `<b>`부터 **마지막** `</b>`까지 한 덩어리로 먹어 버렸습니다. `.*?`는 가장 가까운 `</b>`에서 멈춥니다. "무엇과 무엇 사이"를 꺼낼 때는 거의 항상 `.*?`를 씁니다. (실제 HTML 문서를 분석할 때는 정규식 대신 전용 파서 라이브러리를 쓰는 것이 안전합니다.)

### 실전: 입력값 검증

```python
# re_validate.py
import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
for e in ["hana@example.com", "doori@example", "sechan@@example.com", "nemo.choi+cafe@mail.example.co.kr"]:
    print(f"{e:36} {'통과' if EMAIL.fullmatch(e) else '거절'}")
```

```text
hana@example.com                     통과
doori@example                        거절
sechan@@example.com                  거절
nemo.choi+cafe@mail.example.co.kr    통과
```

- `[\w.+-]+`: 단어 글자 · 점 · 더하기 · 하이픈이 1개 이상(아이디 부분). 대괄호 안에서는 `.`과 `+`가 메타문자가 아니라 글자 그대로입니다. `-`는 범위 기호와 헷갈리지 않게 맨 끝에 둡니다.
- `@`: 골뱅이 하나
- `[\w-]+(\.[\w-]+)+`: 도메인 이름 뒤에 "점 + 이름"이 1번 이상(`.com`, `.example.co.kr`)
- 전체 검증이므로 `fullmatch`를 썼습니다.

이메일 규칙은 실제로 매우 복잡해서, 정규식은 **명백히 잘못된 입력을 걸러 내는 1차 검사**로만 쓰고, 진짜 확인은 인증 메일을 보내는 식으로 합니다.

## 자주 하는 실수

### 실수 1: 못 찾았는데 group() 부르기

```python
# re_group_none.py
import re

m = re.search(r"\d+원", "가격 미정")
print(m.group())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\re_group_none.py", line 5, in <module>
    print(m.group())
          ^^^^^^^
AttributeError: 'NoneType' object has no attribute 'group'
```

- **원인**: `search` · `match` · `fullmatch`는 못 찾으면 `None`을 돌려주고, `None`에는 `group()`이 없습니다. 정규식에서 가장 흔한 오류입니다.
- **해결**: `if m:`으로 확인한 뒤 씁니다. 3.8부터는 `if (m := re.search(...)):`처럼 대입과 확인을 한 줄에 쓸 수도 있습니다(왈러스 연산자).

### 실수 2: raw 문자열을 빼먹기

```text
SyntaxWarning: invalid escape sequence '\d'
```

- **원인**: `"\d+"`처럼 일반 문자열로 썼습니다. 경고만 나고 동작하는 경우도 있지만, `"\b"`처럼 파이썬 이스케이프와 겹치면 경고도 없이 아무것도 못 찾습니다(위 `re_b_bug.py`).
- **해결**: 정규식은 항상 `r"\d+"`처럼 raw 문자열로 씁니다. `re.sub`의 바꿀 문자열(`r"\1-****-\3"`)도 마찬가지입니다.

### 실수 3: 검증에 search · match를 쓰기

```python
>>> import re
>>> bool(re.match(r"\d{4}", "20261130"))
True
>>> bool(re.fullmatch(r"\d{4}", "20261130"))
False
```

- **원인**: "4자리 숫자인지" 검사하려 했는데 `match`는 **앞부분**만 맞으면 통과시킵니다. 8자리도 통과했습니다.
- **해결**: 입력값 전체가 모양에 맞는지 볼 때는 `fullmatch`를 씁니다(또는 패턴을 `^...$`로 감쌉니다).

### 실수 4: 메타문자를 이스케이프하지 않기

- **증상**: `re.findall(r"4.500", ...)`이 `4-500`까지 찾거나, 사용자 검색어 `"(L)"`로 패턴을 만들었더니 엉뚱한 결과가 나옵니다.
- **원인**: `.`, `+`, `(`, `?` 등은 정규식에서 특별한 뜻이 있습니다.
- **해결**: 글자 그대로 찾을 메타문자 앞에는 역슬래시(`\.`)를 붙이고, 외부에서 들어온 문자열은 `re.escape()`로 감쌉니다.

### 실수 5: 괄호 짝이 안 맞는 패턴

```python
# re_bad_pattern.py
import re

re.findall(r"(\d+원", "5000원")
```

트레이스백 중간의 `re` 모듈 내부 줄은 생략했습니다.

```text
Traceback (most recent call last):
  File "C:\py-practice\re_bad_pattern.py", line 4, in <module>
    re.findall(r"(\d+원", "5000원")
    ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
  ...
re.PatternError: missing ), unterminated subpattern at position 0
```

- **원인**: 0번 위치의 여는 괄호 `(`에 짝이 되는 `)`가 없습니다. 오류 이름 `re.PatternError`는 Python 3.13에서 붙은 새 이름이고, 3.12 이하에서는 `re.error`로 나옵니다(3.13에서도 `re.error`로 잡을 수 있습니다).
- **해결**: 괄호 짝을 맞춥니다. 괄호를 글자로 찾으려던 것이라면 `\(`로 이스케이프합니다.

## 직접 해 보기

### 문제 1 ⭐ 가격 모두 찾기

`"아메리카노 4,500원 / 카페라떼 5,000원 / 시즌 음료 6,800원"`에서 가격을 모두 찾아 정수 리스트와 합계를 출력하세요. 천 단위 쉼표가 있다는 점에 주의합니다.

::: details 정답 보기
```python
# ex1b_find_prices.py
import re

menu_text = "아메리카노 4,500원 / 카페라떼 5,000원 / 시즌 음료 6,800원"
prices = [int(p.replace(",", "")) for p in re.findall(r"([\d,]+)원", menu_text)]
print(prices, sum(prices))
```

```text
[4500, 5000, 6800] 16300
```

`([\d,]+)원`은 "숫자나 쉼표가 1개 이상 이어지고 바로 뒤에 '원'"입니다. 그룹이 하나라서 `findall`은 그룹 부분(`'4,500'`)만 돌려줍니다. 쉼표를 지운 뒤 `int()`로 바꿨습니다.
:::

### 문제 2 ⭐⭐ 휴대폰 번호 마스킹

문장 안의 휴대폰 번호(`01X-XXX(X)-XXXX`)의 가운데 자리를 `****`로 가리는 `mask_phone(text)`를 만드세요.

::: details 정답 보기
```python
# ex2_mask.py
import re

def mask_phone(text):
    return re.sub(r"(01[016789])-(\d{3,4})-(\d{4})", r"\1-****-\3", text)

print(mask_phone("고객 김하나(010-1234-5678), 이두리(011-987-6543) 문의"))
```

```text
고객 김하나(010-****-5678), 이두리(011-****-6543) 문의
```

로그나 화면에 개인정보를 남겨야 할 때 이렇게 마스킹한 값만 남기는 것이 좋습니다. 가운데가 3자리든 4자리든 `\d{3,4}`로 함께 처리했습니다.
:::

### 문제 3 ⭐⭐ 주문 코드 검증

주문 코드 규칙은 "`HB-` + 연도 4자리 + `-` + 일련번호 4자리"입니다. `["HB-2026-0001", "HB-2026-12", "hb-2026-0002", "HB-2026-0003 ", "XX-2026-0004"]` 각각이 올바른지 출력하세요.

::: details 정답 보기
```python
# ex3_codes.py
import re

codes = ["HB-2026-0001", "HB-2026-12", "hb-2026-0002", "HB-2026-0003 ", "XX-2026-0004"]
pattern = re.compile(r"HB-\d{4}-\d{4}")
for c in codes:
    print(f"{c!r:18} {'올바름' if pattern.fullmatch(c) else '틀림'}")
```

```text
'HB-2026-0001'     올바름
'HB-2026-12'       틀림
'hb-2026-0002'     틀림
'HB-2026-0003 '    틀림
'XX-2026-0004'     틀림
```

끝에 공백이 붙은 `'HB-2026-0003 '`도 `fullmatch`라서 틀림으로 걸렀습니다. 사용자 입력이라면 검증 전에 `strip()`을 하는 것이 친절합니다. 소문자도 허용하려면 `flags=re.IGNORECASE`를 줍니다.
:::

### 문제 4 ⭐⭐⭐ 주문 로그 분석

아래 로그에서 시각(시:분), 동작(ORDER/CANCEL), 메뉴, 수량을 꺼내 출력하고, 주문은 더하고 취소는 빼서 메뉴별 최종 판매량을 구하세요.

```text
2026-11-30 09:01:12 ORDER menu=아메리카노 qty=2
2026-11-30 09:05:40 ORDER menu=라떼 qty=1
2026-11-30 09:06:02 CANCEL menu=라떼 qty=1
2026-11-30 09:10:55 ORDER menu=아메리카노 qty=3
```

::: details 정답 보기
```python
# ex4_parse_log.py
import re
from collections import Counter

log = """2026-11-30 09:01:12 ORDER menu=아메리카노 qty=2
2026-11-30 09:05:40 ORDER menu=라떼 qty=1
2026-11-30 09:06:02 CANCEL menu=라떼 qty=1
2026-11-30 09:10:55 ORDER menu=아메리카노 qty=3"""

pattern = re.compile(r"(\d{2}:\d{2}):\d{2} (ORDER|CANCEL) menu=(\w+) qty=(\d+)")
sold = Counter()
for m in pattern.finditer(log):
    hhmm, action, menu, qty = m.groups()
    sign = 1 if action == "ORDER" else -1
    sold[menu] += sign * int(qty)
    print(hhmm, action, menu, qty)
print(dict(sold))
```

```text
09:01 ORDER 아메리카노 2
09:05 ORDER 라떼 1
09:06 CANCEL 라떼 1
09:10 ORDER 아메리카노 3
{'아메리카노': 5, '라떼': 0}
```

시각 패턴에서 초(`:\d{2}`)는 그룹 밖에 두어 꺼내지 않았습니다. 그룹 네 개를 `groups()`로 한 번에 풀었습니다. 이 방식은 [실습 프로젝트 3: 로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer)에서 확장합니다.
:::

### 문제 5 ⭐⭐⭐ 전화번호 정규화

여러 모양으로 입력된 휴대폰 번호(`"  010 1234 5678 "`, `"010.9876.5432"`, `"01055556666"`)를 모두 `010-1234-5678` 모양으로 바꾸고, 휴대폰 번호가 아니면(`"02-123-4567"`) `None`을 돌려주는 `normalize(phone)`을 만드세요.

::: details 정답 보기
```python
# ex5_normalize.py
import re

raw = ["  010 1234 5678 ", "010.9876.5432", "01055556666", "02-123-4567"]

def normalize(phone):
    digits = re.sub(r"\D", "", phone)
    m = re.fullmatch(r"(01[016789])(\d{3,4})(\d{4})", digits)
    if not m:
        return None
    return "-".join(m.groups())

for p in raw:
    print(f"{p!r:20} → {normalize(p)}")
```

```text
'  010 1234 5678 '   → 010-1234-5678
'010.9876.5432'      → 010-9876-5432
'01055556666'        → 010-5555-6666
'02-123-4567'        → None
```

먼저 숫자가 아닌 것(`\D`)을 모두 지워 모양을 통일한 뒤, 숫자만 남은 문자열을 그룹으로 나눴습니다. "정리 → 검증 → 다시 조립" 순서는 지저분한 입력을 다룰 때 자주 쓰는 패턴입니다.
:::

## 확인 퀴즈

**1.** 정규식 패턴을 `r"..."`로 써야 하는 이유는?

::: details 정답
파이썬 문자열이 역슬래시를 먼저 이스케이프로 해석하기 때문입니다. 예를 들어 `"\b"`는 백스페이스 문자로 바뀌어 정규식의 "단어 경계"로 전달되지 않습니다. raw 문자열은 역슬래시를 그대로 둡니다.
:::

**2.** `re.search`, `re.match`, `re.fullmatch`의 차이는?

::: details 정답
`search`는 문자열 어디서든 첫 번째로 맞는 부분을, `match`는 문자열 맨 앞에서 시작하는 부분을, `fullmatch`는 문자열 전체가 패턴과 맞는지를 봅니다. 입력값 검증에는 `fullmatch`를 씁니다.
:::

**3.** `re.findall(r"(\w+)x(\d+)", "라떼x2")`의 결과는?

::: details 정답
`[('라떼', '2')]`입니다. 그룹이 두 개 이상이면 그룹 튜플의 리스트를 돌려줍니다.
:::

**4.** `<b>라떼</b>와 <b>모카</b>`에서 `<b>.*</b>`와 `<b>.*?</b>`의 결과 차이는?

::: details 정답
`.*`는 가능한 한 길게 맞춰 전체 `'<b>라떼</b>와 <b>모카</b>'` 하나를 찾고, `.*?`는 가능한 한 짧게 맞춰 `'<b>라떼</b>'`, `'<b>모카</b>'` 두 개를 찾습니다.
:::

**5.** 사용자가 입력한 검색어를 정규식 패턴에 넣을 때 해야 할 일은?

::: details 정답
`re.escape(검색어)`로 메타문자(`.`, `+`, `(` 등)를 이스케이프합니다. 그러지 않으면 검색어의 기호가 정규식 문법으로 해석되어 엉뚱한 결과나 `re.PatternError`가 납니다.
:::

## 정리

- 정규식은 "모양"으로 문자열을 찾는 도구이며, 단순한 글자 찾기는 문자열 메서드가 낫습니다. 패턴은 항상 `r"..."`로 씁니다.
- `search`(어디서든 하나), `match`(맨 앞), `fullmatch`(전체, 검증용)는 Match 또는 `None`을 돌려주므로 `if m:`으로 확인합니다.
- `findall`은 모두를 리스트로, `finditer`는 Match를 하나씩, `sub`는 바꾸기(`\1` 그룹 참조, 함수 가능), `split`은 패턴으로 나누기입니다.
- 메타문자 `.` `^` `$` `*` `+` `?` `{m,n}` `[]` `|` `()`와 `\d` `\w` `\s`로 모양을 적고, 메타문자를 글자로 찾을 때는 `\`나 `re.escape`를 씁니다.
- 괄호 그룹으로 일부를 꺼내고, 자주 쓰는 패턴은 `re.compile`로 이름을 붙이며, "사이의 것"은 `.*?`로 찾습니다.

## 다음 단계

지금까지는 프로그램의 진행 상황을 `print()`로 확인했습니다. 실제 서비스에서는 언제, 어느 모듈에서, 얼마나 심각한 일이 있었는지를 파일에 남겨야 합니다. `print` 대신 쓰는 표준 기록 도구를 배웁니다. → [logging: print 대신 로그 남기기](./05-logging)
