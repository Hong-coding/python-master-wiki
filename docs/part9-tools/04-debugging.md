---
title: '디버깅: pdb와 VS Code 디버거'
---

# 디버깅: pdb와 VS Code 디버거

<LessonMeta level="중급" :minutes="45" prev="PEP 8을 알고 ruff check · ruff format · pyproject.toml 설정으로 코드 스타일과 흔한 실수를 정리했습니다." />

## 이번에 배울 것

- **디버깅**(debugging)이 무엇이고, `print` 디버깅이 어디서 한계에 부딪히는지
- **디버거**(debugger)의 기본 개념: 중단점 · 한 줄씩 실행 · 변수 들여다보기 · 호출 스택
- `breakpoint()`로 원하는 줄에서 프로그램 멈추기
- **pdb** 명령: `n` · `s` · `c` · `p` · `l` · `q`, 그리고 `r` · `w` · `u` · `b` · `cl`
- `python -m pdb`로 처음부터 디버깅하기, 예외가 난 자리에서 멈추는 **사후 디버깅**(post-mortem)
- `pytest --pdb`로 실패한 테스트 안에서 멈추기
- 조건부 중단점, `PYTHONBREAKPOINT=0`
- **VS Code 디버거**: 중단점, 디버그 도구 모음, 변수 · 조사식 · 호출 스택 창, `launch.json`

## 먼저 알아 둘 것

- 트레이스백 읽는 법([에러 메시지(트레이스백) 읽는 법](../part0-start/06-read-traceback))
- 함수와 호출([함수 만들기](../part2-flow/05-functions))
- pytest 실행([pytest로 테스트 쓰기](./01-pytest))
- VS Code와 Python 확장 설치([VS Code 설치와 Python 확장](../part0-start/03-vscode))

pdb는 표준 라이브러리라 설치할 것이 없습니다. pdb는 키보드로 명령을 입력하는 **대화형** 도구입니다. 이 레슨의 pdb 실행 결과는 명령을 미리 파일에 적어 표준 입력으로 넣어 실행한 실제 출력이며, 여러분이 터미널에서 직접 칠 때와 화면 모양이 같도록 `(Pdb)` 뒤에 입력한 명령을 적어 두었습니다. VS Code 디버거는 화면을 말로 설명합니다.

## 비유로 이해하기

한빛 카페 포스기가 가끔 영수증에 "2,250.0원"처럼 이상한 금액을 찍습니다.

- **`print` 디버깅**은 주방 곳곳에 **메모지를 붙여 두는 것**입니다. "여기서 우유 양: 200ml", "여기서 컵 크기: L". 영업이 끝난 뒤 메모지를 모아 읽고 추리합니다. 메모지를 어디에 붙일지 미리 정해야 하고, 빠뜨린 곳이 있으면 다음 날 다시 붙이고 하루를 기다려야 합니다. 다 고친 뒤에는 메모지를 하나하나 떼야 합니다.
- **디버거**는 **영상을 일시 정지하고 한 프레임씩 넘겨 보는 것**입니다. 원하는 장면(중단점)에서 멈추고, 그 순간 주방의 모든 재료 상태(변수)를 마음대로 들여다보고, 한 동작씩(한 줄씩) 넘기며 "어느 순간 금액이 이상해지는지" 직접 봅니다. 확인할 곳을 미리 정하지 않아도 됩니다.

## 개념 설명

### print 디버깅과 그 한계

가장 먼저 떠올리는 방법은 의심 가는 곳에 `print`를 넣는 것입니다.

```python
# print_debug.py
def apply_coupon(total, coupon):
    print("DEBUG apply_coupon:", total, coupon)
    if coupon == "HALF":
        result = total / 2
        print("DEBUG result:", result)
        return result
    return total


for coupon in ["HALF", None, "HALF"]:
    apply_coupon(4500, coupon)
```

```text
DEBUG apply_coupon: 4500 HALF
DEBUG result: 2250.0
DEBUG apply_coupon: 4500 None
DEBUG apply_coupon: 4500 HALF
DEBUG result: 2250.0
```

간단한 문제는 이것으로 충분합니다. 하지만 곧 한계가 옵니다.

| print 디버깅의 한계 | 디버거에서는 |
|---|---|
| 무엇을 찍을지 **미리** 정해야 함. 빠뜨리면 고치고 다시 실행 | 멈춘 뒤 아무 변수나 그 자리에서 확인 |
| 반복문이 1만 번 돌면 출력이 1만 줄 | 조건부 중단점으로 원하는 경우에만 멈춤 |
| "어떤 함수를 거쳐 여기 왔는지" 알기 어려움 | 호출 스택을 바로 봄 |
| 다 고친 뒤 `print`를 지워야 함. 남기면 운영 로그가 지저분해지고 민감정보가 찍힐 위험 | 코드를 고치지 않아도 됨(`breakpoint()` 한 줄도 지우면 끝) |
| 실행을 되돌리거나 값을 바꿔 시험할 수 없음 | 멈춘 상태에서 식을 계산해 보고 값도 바꿔 볼 수 있음 |

계속 남겨 둘 진단 정보는 `print`가 아니라 [logging](../part5-modules/05-logging)으로 남기고, 원인을 추적할 때는 디버거를 씁니다. `print(f"{total=}")`처럼 f-string에 `=`를 붙이면(3.8+) `total=2250.0` 모양으로 이름과 값을 함께 찍을 수 있어 print 디버깅이 조금 편해집니다.

### 디버거의 기본 개념

```mermaid
flowchart TD
  run["프로그램 실행"] --> bp{"중단점에<br/>도착했나?"}
  bp -->|"아니오"| run
  bp -->|"예"| stop["멈춤: 이 줄은 아직 실행 전"]
  stop --> look["변수 보기 · 식 계산 · 호출 스택 확인"]
  look --> choose{"다음 동작"}
  choose -->|"n: 한 줄 실행"| stop
  choose -->|"s: 함수 안으로"| stop
  choose -->|"r: 함수 끝까지"| stop
  choose -->|"c: 다음 중단점까지"| bp
  choose -->|"q: 중단"| quit["종료"]
```

- **중단점**(breakpoint): "여기서 멈춰라"라고 표시한 곳.
- 멈춘 줄은 **아직 실행되기 전**입니다. `-> total = 0`에서 멈췄다면 `total = 0`은 아직 실행되지 않았습니다.
- 멈춘 상태에서 변수를 보고, 식을 계산하고, 다음에 어떻게 진행할지 고릅니다.
- **호출 스택**(call stack): 지금 함수가 어떤 함수들을 거쳐 불렸는지의 목록입니다. 트레이스백이 보여 주는 것과 같은 정보입니다.

### breakpoint(): 원하는 줄에서 멈추기

영수증 프로그램입니다. HALF 쿠폰을 쓰면 금액에 `.0`이 붙는 버그가 있습니다.

```python
# receipt.py
def apply_coupon(total, coupon):
    if coupon == "WELCOME":
        return total - 1000
    if coupon == "HALF":
        return total / 2
    return total


def make_receipt(order, prices, coupon=None):
    total = 0
    for menu, qty in order.items():
        total += prices[menu] * qty
    total = apply_coupon(total, coupon)
    return f"합계: {total:,}원"


if __name__ == "__main__":
    prices = {"아메리카노": 4500, "카페라테": 5000}
    print(make_receipt({"아메리카노": 1, "카페라테": 1}, prices, "WELCOME"))
    print(make_receipt({"아메리카노": 1}, prices, "HALF"))
```

```text
합계: 8,500원
합계: 2,250.0원
```

`make_receipt` 첫 줄에 `breakpoint()`를 넣습니다(3.7+ 내장 함수, import 필요 없음). 그러면 아래처럼 10번째 줄 `def make_receipt...` 바로 다음, 11번째 줄이 `breakpoint()`가 됩니다.

```python
def make_receipt(order, prices, coupon=None):
    breakpoint()
    total = 0
    ...
```

실행하면 그 줄에서 멈추고 `(Pdb)` 프롬프트가 나옵니다.

```powershell
python receipt.py
```

```text
> C:\py-practice\receipt.py(11)make_receipt()
-> breakpoint()
(Pdb)
```

| 부분 | 뜻 |
|---|---|
| `> C:\py-practice\receipt.py(11)make_receipt()` | 파일, **줄 번호(11)**, 함수 이름 |
| `-> breakpoint()` | 지금 멈춘 줄(다음에 실행할 줄) |
| `(Pdb)` | 명령을 기다리는 프롬프트 |

**pdb**(Python DeBugger)는 표준 라이브러리에 들어 있는 터미널용 디버거입니다. `breakpoint()`는 기본적으로 pdb를 엽니다.

### pdb 기본 명령

| 명령 | 전체 이름 | 하는 일 |
|---|---|---|
| `l` | list | 지금 위치 주변 코드 11줄 보기. `->`가 지금 줄 |
| `ll` | longlist | 지금 함수 전체 보기 |
| `n` | next | 한 줄 실행. 함수 호출이 있어도 **안으로 들어가지 않고** 통째로 실행 |
| `s` | step | 한 줄 실행. 함수 호출이 있으면 **그 함수 안으로 들어감** |
| `r` | return | 지금 함수가 `return`할 때까지 실행 |
| `c` | continue | 다음 중단점까지(없으면 끝까지) 계속 실행 |
| `p 식` | print | 식의 값을 보여 줌. `p total`, `p total / 2`, `p order, coupon` |
| `pp 식` | pretty print | 큰 딕셔너리 · 리스트를 보기 좋게 |
| `w` | where | 호출 스택 보기 |
| `u` / `d` | up / down | 호출 스택에서 위(부른 쪽) / 아래로 이동 |
| `b 위치` | break | 중단점 걸기. `b 15`(줄), `b apply_coupon`(함수), `b 15, 조건` |
| `b` | | 중단점 목록 |
| `cl 번호` | clear | 중단점 지우기 |
| `q` | quit | 디버깅 중단(프로그램도 멈춤) |
| `h` | help | 도움말. `h n`처럼 명령별 설명 |

빈 줄에서 Enter만 누르면 **직전 명령을 반복**합니다. `n`을 한 번 친 뒤 Enter를 연달아 누르면 한 줄씩 계속 나아갑니다.

### 한 줄씩 따라가며 버그 찾기

HALF 쿠폰을 쓰는 두 번째 호출을 따라가 봅니다. 첫 번째 멈춤은 WELCOME 쿠폰 호출이므로 `c`로 넘깁니다.

```text
> C:\py-practice\receipt.py(11)make_receipt()
-> breakpoint()
(Pdb) c
합계: 8,500원
> C:\py-practice\receipt.py(11)make_receipt()
-> breakpoint()
(Pdb) p order, coupon
({'아메리카노': 1}, 'HALF')
(Pdb) n
> C:\py-practice\receipt.py(12)make_receipt()
-> total = 0
(Pdb) n
> C:\py-practice\receipt.py(13)make_receipt()
-> for menu, qty in order.items():
(Pdb) n
> C:\py-practice\receipt.py(14)make_receipt()
-> total += prices[menu] * qty
(Pdb) n
> C:\py-practice\receipt.py(13)make_receipt()
-> for menu, qty in order.items():
(Pdb) n
> C:\py-practice\receipt.py(15)make_receipt()
-> total = apply_coupon(total, coupon)
```

- `c`로 계속 실행하자 첫 번째 영수증 "합계: 8,500원"이 찍히고, 두 번째 호출의 `breakpoint()`에서 다시 멈췄습니다.
- `p order, coupon`으로 이번 호출이 HALF 쿠폰이라는 것을 확인했습니다.
- `n`을 칠 때마다 한 줄씩 나아갑니다. 반복문이라 14 → 13으로 되돌아갔다가, 주문이 하나뿐이라 15로 빠져나왔습니다.

이제 15번 줄의 `apply_coupon` **안으로 들어가려면** `s`를 씁니다.

```text
(Pdb) s
--Call--
> C:\py-practice\receipt.py(2)apply_coupon()
-> def apply_coupon(total, coupon):
(Pdb) l
  1  	# receipt.py
  2  ->	def apply_coupon(total, coupon):
  3  	    if coupon == "WELCOME":
  4  	        return total - 1000
  5  	    if coupon == "HALF":
  6  	        return total / 2
  7  	    return total
  8  	
  9  	
 10  	def make_receipt(order, prices, coupon=None):
 11  	    breakpoint()
(Pdb) n
> C:\py-practice\receipt.py(3)apply_coupon()
-> if coupon == "WELCOME":
(Pdb) n
> C:\py-practice\receipt.py(5)apply_coupon()
-> if coupon == "HALF":
(Pdb) n
> C:\py-practice\receipt.py(6)apply_coupon()
-> return total / 2
(Pdb) p total, total / 2
(4500, 2250.0)
(Pdb) p type(total / 2)
<class 'float'>
```

찾았습니다. `total`은 정수 `4500`인데 `total / 2`는 실수 `2250.0`입니다. 파이썬의 `/`는 나누어떨어져도 **항상 float**를 돌려줍니다. 그래서 f-string `{total:,}`가 `2,250.0`으로 찍혔습니다.

- `--Call--`은 "함수가 막 불렸다"는 표시입니다.
- `p`로 변수뿐 아니라 **아무 식**이나 계산해 볼 수 있습니다(`total / 2`, `type(...)`). 코드를 고치기 전에 "이렇게 바꾸면 어떻게 될까"를 미리 시험할 수 있습니다.

나머지도 확인하고 빠져나옵니다.

```text
(Pdb) r
--Return--
> C:\py-practice\receipt.py(6)apply_coupon()->2250.0
-> return total / 2
(Pdb) n
> C:\py-practice\receipt.py(16)make_receipt()
-> return f"합계: {total:,}원"
(Pdb) p total
2250.0
(Pdb) q
Traceback (most recent call last):
  File "C:\py-practice\receipt.py", line 22, in <module>
    print(make_receipt({"아메리카노": 1}, prices, "HALF"))
          ~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\receipt.py", line 16, in make_receipt
    return f"합계: {total:,}원"
             ^^^^^^
  File "C:\Python313\Lib\bdb.py", line 102, in trace_dispatch
    return self.dispatch_line(frame)
           ~~~~~~~~~~~~~~~~~~^^^^^^^
  File "C:\Python313\Lib\bdb.py", line 129, in dispatch_line
    if self.quitting: raise BdbQuit
                      ^^^^^^^^^^^^^
bdb.BdbQuit
```

- `r`은 함수가 `return`하는 지점까지 실행하고 `--Return--`과 함께 **돌려줄 값**(`->2250.0`)을 보여 줍니다.
- `n`으로 한 줄 더 가니 `make_receipt`의 16번 줄로 돌아왔습니다.
- `q`로 끝내면 `bdb.BdbQuit` 트레이스백이 찍힙니다. 디버거가 프로그램을 **중단시켰다는 표시**일 뿐 오류가 아닙니다. 끝까지 실행하고 싶으면 `q` 대신 `c`를 씁니다.

**고치기**: 원 단위 정수가 필요하므로 `total // 2`(정수 나눗셈, 소수점 아래 버림)로 바꾸고 `breakpoint()` 줄은 지웁니다. 실무라면 "50원 미만 처리"를 버림 · 반올림 중 무엇으로 할지 업무 규칙을 확인해야 합니다.

```python
    if coupon == "HALF":
        return total // 2          # 원 단위 정수로 유지(50원 미만 버림 정책이라고 가정)
```

```text
합계: 8,500원
합계: 2,250원
```

### n과 s의 차이

```mermaid
flowchart LR
  a["15: total = apply_coupon(total, coupon)"] -->|"n"| b["16: return ...<br/>(apply_coupon은 통째로 실행됨)"]
  a -->|"s"| c["2: def apply_coupon(...)<br/>(함수 안으로 들어감)"]
  c -->|"r"| d["6: return total / 2<br/>(함수 끝, 반환값 표시)"]
```

함수 호출이 있는 줄에서 `n`은 그 함수를 한 번에 실행하고 다음 줄로 가고, `s`는 그 함수 안의 첫 줄로 들어갑니다. 안으로 들어갔다가 나머지가 궁금하지 않으면 `r`로 함수 끝까지 갑니다. 보통은 `n`으로 진행하다가 의심 가는 함수에서만 `s`를 씁니다. `print`나 `len` 같은 내장 함수, 표준 라이브러리 함수까지 `s`로 들어가면 시간만 걸립니다.

### python -m pdb: 코드를 고치지 않고 디버깅

`breakpoint()`를 넣지 않아도 `python -m pdb 파일.py`로 실행하면 **첫 줄에서 멈춘 상태로** 시작합니다. 거기서 `b`로 중단점을 걸고 `c`로 진행합니다. 여기서는 `breakpoint()`가 없는 원래 `receipt.py`를 씁니다.

```powershell
python -m pdb receipt.py
```

```text
> C:\py-practice\receipt.py(2)<module>()
-> def apply_coupon(total, coupon):
(Pdb) b apply_coupon
Breakpoint 1 at C:\py-practice\receipt.py:3
(Pdb) b
Num Type         Disp Enb   Where
1   breakpoint   keep yes   at C:\py-practice\receipt.py:3
(Pdb) c
> C:\py-practice\receipt.py(3)apply_coupon()
-> if coupon == "WELCOME":
(Pdb) p total, coupon
(9500, 'WELCOME')
(Pdb) w
  C:\Python313\lib\bdb.py(666)run()
-> exec(cmd, globals, locals)
  <string>(1)<module>()
  C:\py-practice\receipt.py(20)<module>()
-> print(make_receipt({"아메리카노": 1, "카페라테": 1}, prices, "WELCOME"))
  C:\py-practice\receipt.py(14)make_receipt()
-> total = apply_coupon(total, coupon)
> C:\py-practice\receipt.py(3)apply_coupon()
-> if coupon == "WELCOME":
(Pdb) c
합계: 8,500원
> C:\py-practice\receipt.py(3)apply_coupon()
-> if coupon == "WELCOME":
(Pdb) p total, coupon
(4500, 'HALF')
(Pdb) cl 1
Deleted breakpoint 1 at C:\py-practice\receipt.py:3
(Pdb) c
합계: 2,250.0원
The program finished and will be restarted
> C:\py-practice\receipt.py(2)<module>()
-> def apply_coupon(total, coupon):
(Pdb) q
```

- `b apply_coupon`은 함수 이름으로 중단점을 겁니다. 함수의 첫 실행 줄(3번)에 걸립니다. `b 14`처럼 줄 번호로도 겁니다.
- `w`는 호출 스택을 위(가장 바깥)에서 아래(지금 위치, `>` 표시)로 보여 줍니다. 맨 위 두 줄은 pdb 자신의 실행 코드이고, 그 아래로 `<module>`(20번 줄) → `make_receipt`(14번 줄) → `apply_coupon`(3번 줄) 순서로 불렸다는 것을 알 수 있습니다.
- `cl 1`로 1번 중단점을 지우고 `c`로 끝까지 실행했습니다. `python -m pdb`는 프로그램이 끝나면 "끝났으니 다시 시작한다(will be restarted)"며 처음으로 돌아가므로, `q`로 나옵니다.
- `cl`만 치면 "모든 중단점을 지울까요?"라고 확인을 묻습니다(`y`로 대답).

### 사후 디버깅: 예외가 난 자리에서 멈추기

평균 매출 계산에 버그가 있습니다.

```python
# bug_avg.py
def average_sales(daily):
    total = 0
    for day, amount in daily.items():
        total += amount
    return total / len(daily)


sales = {"월": 152000, "화": 98000, "수": 0, "목": 131000}
closed = {}
print(f"평균 매출: {average_sales(sales):,.0f}원")
print(f"휴무 주 평균: {average_sales(closed):,.0f}원")
```

`python -m pdb`로 실행하고 `c`로 계속하면, 처리되지 않은 예외가 나는 순간 **그 자리에서** 멈춥니다. 이것을 **사후 디버깅**(post-mortem debugging)이라고 합니다.

```text
> C:\py-practice\bug_avg.py(2)<module>()
-> def average_sales(daily):
(Pdb) c
평균 매출: 95,250원
Traceback (most recent call last):
  File "C:\Python313\Lib\pdb.py", line 2480, in main
    pdb._run(target)
    ~~~~~~~~^^^^^^^^
  File "C:\Python313\Lib\pdb.py", line 2220, in _run
    self.run(target.code)
    ~~~~~~~~^^^^^^^^^^^^^
  File "C:\Python313\Lib\bdb.py", line 666, in run
    exec(cmd, globals, locals)
    ~~~~^^^^^^^^^^^^^^^^^^^^^^
  File "<string>", line 1, in <module>
  File "C:\py-practice\bug_avg.py", line 12, in <module>
    print(f"휴무 주 평균: {average_sales(closed):,.0f}원")
                           ~~~~~~~~~~~~~^^^^^^^^
  File "C:\py-practice\bug_avg.py", line 6, in average_sales
    return total / len(daily)
           ~~~~~~^~~~~~~~~~~~
ZeroDivisionError: division by zero
Uncaught exception. Entering post mortem debugging
Running 'cont' or 'step' will restart the program
> C:\py-practice\bug_avg.py(6)average_sales()
-> return total / len(daily)
(Pdb) p daily
{}
(Pdb) p total
0
(Pdb) u
> C:\py-practice\bug_avg.py(12)<module>()
-> print(f"휴무 주 평균: {average_sales(closed):,.0f}원")
(Pdb) p closed, sales
({}, {'월': 152000, '화': 98000, '수': 0, '목': 131000})
(Pdb) q
```

- `Uncaught exception. Entering post mortem debugging`: "처리되지 않은 예외가 나서 사후 디버깅으로 들어간다".
- 예외가 난 6번 줄에서 멈춘 상태입니다. `p daily`로 빈 딕셔너리가 들어왔다는 것, 곧 `len(daily)`가 0이라 0으로 나눴다는 것을 바로 확인했습니다.
- `u`(up)로 호출 스택을 한 칸 올라가 **부른 쪽**(12번 줄)의 변수 `closed`를 볼 수 있습니다. "누가 빈 딕셔너리를 넘겼는가"를 추적할 때 씁니다. `d`(down)는 반대 방향입니다.
- 트레이스백만으로는 "그때 `daily`가 무엇이었는지" 알 수 없지만, 사후 디버깅에서는 예외 순간의 모든 변수를 볼 수 있습니다.

**고치기**: 빈 입력을 어떻게 처리할지 정합니다. 여기서는 0으로 봅니다.

```python
def average_sales(daily):
    if not daily:            # 영업일이 없으면 평균은 0으로 본다
        return 0
    ...
```

```text
평균 매출: 95,250원
휴무 주 평균: 0원
```

### pytest --pdb: 실패한 테스트 안에서 멈추기

01 레슨에서 배운 테스트와 디버거를 함께 씁니다. `--pdb`를 붙이면 테스트가 실패하거나 예외가 나는 순간 그 자리에서 pdb가 열립니다. (`breakpoint()` 줄이 없고 HALF 버그가 남아 있는 원래 `receipt.py`에 대해 실행했습니다.)

```python
# test_receipt.py
from receipt import make_receipt

PRICES = {"아메리카노": 4500, "카페라테": 5000}


def test_half_coupon():
    assert make_receipt({"아메리카노": 1}, PRICES, "HALF") == "합계: 2,250원"
```

```powershell
pytest --pdb -q
```

```text
F
>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> traceback >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

    def test_half_coupon():
>       assert make_receipt({"아메리카노": 1}, PRICES, "HALF") == "합계: 2,250원"
E       AssertionError: assert '합계: 2,250.0원' == '합계: 2,250원'
E         
E         - 합계: 2,250원
E         + 합계: 2,250.0원
E         ?          ++

test_receipt.py:8: AssertionError
>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> entering PDB >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

>>>>>>>>>>>>>>>>>> PDB post_mortem (IO-capturing turned off) >>>>>>>>>>>>>>>>>>
> C:\py-practice\test_receipt.py(8)test_half_coupon()
-> assert make_receipt({"아메리카노": 1}, PRICES, "HALF") == "합계: 2,250원"
(Pdb) p PRICES
{'아메리카노': 4500, '카페라테': 5000}
(Pdb) p make_receipt({"아메리카노": 1}, PRICES, "HALF")
'합계: 2,250.0원'
(Pdb) q

=========================== short test summary info ===========================
FAILED test_receipt.py::test_half_coupon - AssertionError: assert '합계: 2,25...
!!!!!!!!!!!!!!!!!! _pytest.outcomes.Exit: Quitting debugger !!!!!!!!!!!!!!!!!!!
1 failed in 0.23s
```

- 문자열 비교 차이에서 `?` 줄의 `++`는 "오른쪽(실제 값)에 `.0` 두 글자가 더 있다"는 표시입니다.
- 멈춘 곳은 **테스트 함수** 안이라 `make_receipt` 안의 `total` 같은 변수는 보이지 않습니다. 대신 함수를 직접 불러 보며 확인할 수 있습니다. 더 안쪽을 보려면 `make_receipt` 안에 `breakpoint()`를 넣고 `pytest -s`로 실행하거나(출력 가로채기를 꺼야 pdb와 대화할 수 있음), `--trace`로 테스트 시작부터 한 줄씩 따라갑니다.

### 조건부 중단점

반복문이 수백 번 돈다면 매번 멈추는 것은 고역입니다. `b 줄번호, 조건`으로 **조건이 참일 때만** 멈추게 합니다.

```python
# order_total.py
PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}
order = [("아메리카노", 2), ("녹차", 1), ("카페라테", 3), ("녹차", 2)]

total = 0
for menu, qty in order:
    total += PRICES[menu] * qty
print(f"합계: {total:,}원")
```

```text
> C:\py-practice\order_total.py(2)<module>()
-> PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}
(Pdb) b 7, menu == "녹차"
Breakpoint 1 at C:\py-practice\order_total.py:7
(Pdb) c
> C:\py-practice\order_total.py(7)<module>()
-> total += PRICES[menu] * qty
(Pdb) p menu, qty, total
('녹차', 1, 9000)
(Pdb) c
> C:\py-practice\order_total.py(7)<module>()
-> total += PRICES[menu] * qty
(Pdb) p menu, qty, total
('녹차', 2, 28800)
(Pdb) c
합계: 38,400원
The program finished and will be restarted
> C:\py-practice\order_total.py(2)<module>()
-> PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}
(Pdb) q
```

4번 도는 반복문에서 녹차일 때 두 번만 멈췄습니다. 실무에서는 "주문 번호가 1037번일 때만", "금액이 음수일 때만"처럼 문제가 되는 경우만 골라 멈추는 데 씁니다.

### breakpoint() 끄기: PYTHONBREAKPOINT

`breakpoint()`는 환경 변수 `PYTHONBREAKPOINT`로 동작을 바꿀 수 있습니다. `0`이면 아무 일도 하지 않습니다.

::: code-group

```powershell [Windows]
$env:PYTHONBREAKPOINT = "0"
python split.py
Remove-Item Env:PYTHONBREAKPOINT
```

```bash [macOS/Linux]
PYTHONBREAKPOINT=0 python3 split.py
```

:::

```text
4666
```

(`split.py`는 아래 자주 하는 실수 4의 파일입니다. `breakpoint()`가 있지만 멈추지 않고 끝까지 실행되었습니다.) 그래도 `breakpoint()`를 코드에 남긴 채 커밋하지는 않습니다. ruff의 `T100` 규칙(`debugger`, 0.16 이후 기본 규칙에 포함)이 남아 있는 `breakpoint()`를 찾아 줍니다.

### VS Code 디버거 (화면 설명)

터미널 pdb와 같은 일을 마우스와 화면으로 합니다. 이 절은 VS Code와 Python 확장(Microsoft)이 설치되어 있다고 가정하고 화면을 말로 설명합니다. 메뉴 이름은 한국어 언어 팩 기준이며, 영어 화면에서는 괄호 안 이름으로 보입니다.

**1) 중단점 걸기**

- 편집기에서 줄 번호 **왼쪽 여백**(gutter)에 마우스를 올리면 흐린 빨간 점이 보입니다. 클릭하면 진한 빨간 점이 찍히며 중단점이 걸립니다. 다시 클릭하면 지워집니다. 단축키는 그 줄에 커서를 두고 `F9`입니다.
- 빨간 점을 오른쪽 클릭 → "중단점 편집(Edit Breakpoint)"에서 **식**(조건)을 넣으면 조건부 중단점이 됩니다. 예: `coupon == "HALF"`.
- `breakpoint()`를 코드에 넣을 필요가 없습니다.

**2) 디버깅 시작**

- 디버깅할 `.py` 파일을 연 상태에서 `F5`(또는 메뉴 "실행(Run) → 디버깅 시작(Start Debugging)")를 누릅니다.
- 처음이면 "디버거 선택"이 나오고 **Python Debugger** → **Python 파일(Python File)**을 고릅니다. 지금 연 파일이 실행되다가 중단점에서 멈추고, 멈춘 줄이 노란색으로 칠해집니다.
- 왼쪽 활동 막대의 "실행 및 디버그(Run and Debug)" 아이콘(재생 버튼에 벌레 모양, `Ctrl+Shift+D`)을 누르면 디버깅 관련 창이 모두 보입니다.

**3) 디버그 도구 모음**

멈추면 화면 위쪽 가운데에 작은 도구 모음이 뜹니다. 각 버튼이 pdb 명령과 대응합니다.

| 버튼 | 단축키 | pdb 대응 | 하는 일 |
|---|---|---|---|
| 계속(Continue) ▶ | `F5` | `c` | 다음 중단점까지 실행 |
| 단위 실행(Step Over) | `F10` | `n` | 한 줄 실행, 함수 안으로 안 들어감 |
| 단계 정보(Step Into) | `F11` | `s` | 함수 안으로 들어감 |
| 단계 출력(Step Out) | `Shift+F11` | `r` | 지금 함수 끝까지 실행하고 부른 쪽으로 |
| 다시 시작(Restart) | `Ctrl+Shift+F5` | | 처음부터 다시 |
| 중지(Stop) ■ | `Shift+F5` | `q` | 디버깅 끝 |

**4) 왼쪽 창들**

- **변수(Variables)**: 지금 함수의 지역 변수(Locals)와 전역 변수(Globals)가 자동으로 보입니다. 딕셔너리 · 리스트는 펼쳐서 안을 볼 수 있고, 값을 두 번 클릭하면 **바꿀 수도** 있습니다.
- **조사식(Watch)**: `+`를 눌러 `total / 2`, `type(total)`처럼 계속 지켜볼 식을 등록합니다. 한 줄씩 진행할 때마다 값이 갱신됩니다.
- **호출 스택(Call Stack)**: pdb의 `w`와 같습니다. 줄을 클릭하면 그 함수의 위치와 변수로 이동합니다(`u` · `d`와 같음).
- **중단점(Breakpoints)**: 건 중단점 목록. 체크 상자로 잠시 끄거나 켭니다. "발생한 예외(Raised Exceptions)" · "처리되지 않은 예외(Uncaught Exceptions)"를 켜 두면 사후 디버깅처럼 예외가 난 자리에서 멈춥니다.
- 아래쪽 **디버그 콘솔(Debug Console)**에서는 멈춘 상태에서 파이썬 식을 입력해 계산해 볼 수 있습니다(pdb의 `p`와 같음).
- 편집기에서 변수 이름 위에 마우스를 올리면 그 순간의 값이 말풍선으로 보입니다.

**5) launch.json: 실행 설정 저장하기**

명령행 인수를 넘기거나, 모듈로 실행하거나, 환경 변수를 주고 싶으면 실행 설정을 파일로 저장합니다. "실행 및 디버그" 창에서 "launch.json 파일 만들기(create a launch.json file)"를 누르면 프로젝트 폴더에 `.vscode/launch.json`이 생깁니다. 다음은 그 파일의 예입니다.

```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "영수증 프로그램",
            "type": "debugpy",
            "request": "launch",
            "program": "${workspaceFolder}/receipt.py",
            "console": "integratedTerminal",
            "args": ["--coupon", "HALF"],
            "env": {"CAFE_STORE": "판교점"},
            "justMyCode": true
        },
        {
            "name": "pytest 실행",
            "type": "debugpy",
            "request": "launch",
            "module": "pytest",
            "args": ["-q", "tests"],
            "console": "integratedTerminal"
        }
    ]
}
```

| 키 | 뜻 |
|---|---|
| `name` | "실행 및 디버그" 창 위쪽 드롭다운에 보이는 이름 |
| `type` | `debugpy`(Python Debugger 확장). 예전 설정 파일에는 `python`으로 적혀 있기도 합니다 |
| `request` | `launch`(새로 실행) 또는 `attach`(이미 실행 중인 프로세스에 붙기) |
| `program` | 실행할 파일. `${workspaceFolder}`는 VS Code로 연 폴더 |
| `module` | `python -m 모듈`처럼 실행할 때(`program` 대신) |
| `args` | 명령행 인수 리스트(이 예의 `--coupon`은 설명용이며, 위 `receipt.py`는 인수를 읽지 않습니다) |
| `env` | 추가 환경 변수. **비밀번호 · API 키는 여기 적지 말고** `.env` 파일(`envFile` 키)이나 시스템 환경 변수로 넘깁니다. `launch.json`은 저장소에 함께 올라가는 경우가 많기 때문입니다 |
| `console` | `integratedTerminal`이면 VS Code 터미널에서 실행(`input()`을 쓸 수 있음) |
| `justMyCode` | `true`면 내 코드만 따라가고 라이브러리 내부로는 들어가지 않음 |

이 레슨의 `launch.json` 키와 값은 Python Debugger 확장 문서를 기준으로 적었고, 이 위키 환경에서 VS Code로 직접 실행해 보지는 않았습니다. 확장 버전에 따라 자동 생성되는 내용이 조금 다를 수 있습니다.

**테스트 디버깅**: Python 확장의 테스트 탐색기(왼쪽 비커 모양 아이콘)에서 pytest를 설정해 두면, 테스트 이름 옆의 "테스트 디버그(Debug Test)" 버튼으로 그 테스트만 디버거로 실행할 수 있습니다.

## 자주 하는 실수

### 실수 1: q로 끝냈더니 트레이스백이 나와 놀라기

```text
(Pdb) q
Traceback (most recent call last):
  ...
bdb.BdbQuit
```

- **원인**: `q`는 디버거와 함께 **프로그램을 강제로 멈춥니다**. 그 표시로 `BdbQuit` 예외가 찍힙니다. 프로그램의 버그가 아닙니다.
- **해결**: 놀라지 않아도 됩니다. 프로그램을 끝까지 실행하고 싶으면 `q` 대신 `c`를 씁니다(남은 중단점은 `cl`로 먼저 지움).

### 실수 2: 멈춘 줄이 이미 실행된 줄이라고 착각하기

```text
> C:\py-practice\receipt.py(12)make_receipt()
-> total = 0
```

- **원인**: `->`가 가리키는 줄은 **다음에 실행할 줄**입니다. 이 상태에서 `p total`을 하면 아직 만들어지지 않은 변수라 `NameError`가 납니다.
- **해결**: `n`을 한 번 더 실행한 뒤 확인합니다. 아직 만들어지지 않은 변수는 `*** NameError: name 'menu' is not defined`처럼 `***`가 붙은 오류로 알려 줍니다. 이 오류는 pdb 안의 오류일 뿐 프로그램을 멈추지 않습니다.

### 실수 3: 함수 안으로 들어가려다 n을 누르기

- **원인**: `n`은 함수 호출이 있는 줄을 통째로 실행합니다. `total = apply_coupon(total, coupon)`에서 `n`을 누르면 `apply_coupon` 안을 보지 못하고 다음 줄로 넘어갑니다.
- **해결**: 함수 안이 궁금하면 그 줄에서 `s`를 누릅니다. 이미 지나쳤다면 `b apply_coupon`으로 중단점을 걸고 처음부터 다시 실행합니다(`python -m pdb`에서는 `restart`).

### 실수 4: 변수 이름이 pdb 명령과 같을 때

```python
# split.py
def split_bill(total, n):
    breakpoint()
    share = total // n
    return share


print(split_bill(14000, 3))
```

`n`의 값을 보려고 `n`을 쳤습니다.

```text
> C:\py-practice\split.py(3)split_bill()
-> breakpoint()
(Pdb) n
> C:\py-practice\split.py(4)split_bill()
-> share = total // n
(Pdb) p n
3
(Pdb) p total
14000
(Pdb) c
4666
```

- **원인**: `n`은 pdb의 "다음 줄" 명령이라 값을 보여 주지 않고 한 줄 실행했습니다. `c`, `l`, `s`, `b`, `p`, `q`, `r`, `w`, `u`, `d` 같은 한 글자 변수 이름도 모두 같은 문제가 있습니다.
- **해결**: 변수는 항상 `p 이름`으로 봅니다. 명령 이름과 겹치는 변수 이름은 애초에 피하는 편이 좋습니다(`n` 대신 `people` 등). pdb 안에서 파이썬 문장을 실행하려면 앞에 `!`를 붙입니다(예: `!n = 4`).

### 실수 5: breakpoint()를 남긴 채 커밋하기

- **원인**: 디버깅을 마치고 `breakpoint()`를 지우지 않으면, 그 코드를 실행한 서버나 CI가 입력을 기다리며 멈추거나 오류를 냅니다.
- **해결**: 커밋 전에 `ruff check`로 찾습니다(`T100` 규칙). VS Code의 중단점(빨간 점)은 코드에 남지 않으므로 이런 걱정이 없습니다.

## 직접 해 보기

### 문제 1 ⭐ 0으로 나누는 버그 고치기

본문의 `bug_avg.py`를 `python -m pdb bug_avg.py`로 실행하고 `c`로 사후 디버깅에 들어가 `p daily`, `u`, `p closed`로 원인을 확인한 뒤, 빈 딕셔너리면 0을 돌려주도록 고치세요.

::: details 정답 보기
사후 디버깅 출력은 본문과 같습니다. `daily`가 `{}`라서 `len(daily)`가 0이었습니다.

```python
# bug_avg.py
def average_sales(daily):
    if not daily:            # 영업일이 없으면 평균은 0으로 본다
        return 0
    total = 0
    for day, amount in daily.items():
        total += amount
    return total / len(daily)


sales = {"월": 152000, "화": 98000, "수": 0, "목": 131000}
closed = {}
print(f"평균 매출: {average_sales(sales):,.0f}원")
print(f"휴무 주 평균: {average_sales(closed):,.0f}원")
```

```text
평균 매출: 95,250원
휴무 주 평균: 0원
```

빈 입력에 0을 돌려줄지, 예외를 낼지, `None`을 돌려줄지는 업무 규칙에 따라 정합니다. 결정한 내용은 테스트로 남겨 둡니다.
:::

### 문제 2 ⭐⭐ 함수에 중단점 걸기

`breakpoint()`가 없는 원래 `receipt.py`를 `python -m pdb receipt.py`로 실행해 `apply_coupon`에 중단점을 걸고, 두 번 멈출 때마다 `p total, coupon`으로 인수를 확인하세요. `w`로 호출 스택도 확인합니다.

::: details 정답 보기
본문 "python -m pdb: 코드를 고치지 않고 디버깅" 절의 실행 결과와 같습니다. 첫 번째 멈춤에서 `(9500, 'WELCOME')`, 두 번째 멈춤에서 `(4500, 'HALF')`가 나옵니다. `w`로 보면 `<module>`(20번 줄) → `make_receipt`(14번 줄) → `apply_coupon`(3번 줄) 순서로 불렸습니다.

첫 번째 멈춤의 `total`이 9500인 것은 아메리카노 4500 + 카페라테 5000이 이미 더해진 뒤 `apply_coupon`이 불렸기 때문입니다.
:::

### 문제 3 ⭐⭐ 영수증 버그를 고치고 테스트로 확인

`pytest --pdb`로 `test_receipt.py`의 실패를 확인한 뒤, `receipt.py`의 HALF 쿠폰 계산을 정수 나눗셈으로 고쳐 테스트가 통과하게 하세요.

::: details 정답 보기
```python
# receipt.py
def apply_coupon(total, coupon):
    if coupon == "WELCOME":
        return total - 1000
    if coupon == "HALF":
        return total // 2          # 원 단위 정수로 유지(50원 미만 버림 정책이라고 가정)
    return total


def make_receipt(order, prices, coupon=None):
    total = 0
    for menu, qty in order.items():
        total += prices[menu] * qty
    total = apply_coupon(total, coupon)
    return f"합계: {total:,}원"


if __name__ == "__main__":
    prices = {"아메리카노": 4500, "카페라테": 5000}
    print(make_receipt({"아메리카노": 1, "카페라테": 1}, prices, "WELCOME"))
    print(make_receipt({"아메리카노": 1}, prices, "HALF"))
```

```text
합계: 8,500원
합계: 2,250원
```

```powershell
pytest -q test_receipt.py
```

```text
1 passed in 0.01s
```

(앞의 진행 표시 줄은 줄였습니다.) 버그를 고칠 때는 이렇게 **버그를 재현하는 테스트를 먼저** 만들어 두면, 같은 버그가 다시 생겨도 바로 알 수 있습니다.
:::

### 문제 4 ⭐⭐ 조건부 중단점

`order_total.py`에서 녹차를 처리할 때만 멈추도록 7번 줄에 조건부 중단점을 걸고, 멈출 때마다 `menu`, `qty`, `total`을 확인하세요.

::: details 정답 보기
```text
(Pdb) b 7, menu == "녹차"
Breakpoint 1 at C:\py-practice\order_total.py:7
(Pdb) c
> C:\py-practice\order_total.py(7)<module>()
-> total += PRICES[menu] * qty
(Pdb) p menu, qty, total
('녹차', 1, 9000)
(Pdb) c
> C:\py-practice\order_total.py(7)<module>()
-> total += PRICES[menu] * qty
(Pdb) p menu, qty, total
('녹차', 2, 28800)
(Pdb) c
합계: 38,400원
```

(앞뒤 줄은 줄였습니다.) 첫 번째 녹차 직전의 `total` 9000은 아메리카노 2잔, 두 번째 녹차 직전의 28800은 거기에 녹차 1잔(4800)과 카페라테 3잔(15000)이 더해진 값입니다. 7번 줄은 아직 실행 전이라 이번 녹차 금액은 포함되지 않았습니다.
:::

### 문제 5 ⭐⭐⭐ VS Code로 같은 버그 추적하기

VS Code에서 버그가 있는 원래 `receipt.py`를 열고, `apply_coupon`의 `if coupon == "HALF":` 줄에 조건부 중단점(`coupon == "HALF"`)을 걸어 `F5`로 실행하세요. 멈추면 조사식 창에 `total / 2`와 `type(total / 2)`를 등록하고, `F10`으로 한 줄 진행한 뒤 `Shift+F11`로 함수를 빠져나와 변수 창에서 `make_receipt`의 `total` 값을 확인하세요.

::: details 정답 보기
(화면 설명입니다.)

1. 5번 줄(`if coupon == "HALF":`) 왼쪽 여백을 오른쪽 클릭 → "조건부 중단점 추가(Add Conditional Breakpoint)" → 식에 `coupon == "HALF"` 입력 후 Enter. 일반 중단점과 모양이 다른 빨간 점이 찍힙니다.
2. `F5` → Python Debugger → Python 파일. 첫 번째 호출(WELCOME)에서는 멈추지 않고 "합계: 8,500원"이 터미널에 찍힌 뒤, 두 번째 호출에서 5번 줄이 노랗게 칠해지며 멈춥니다.
3. 조사식 창의 `+`로 `total / 2`, `type(total / 2)`를 등록하면 `2250.0`, `<class 'float'>`이 보입니다. 원인이 여기서 드러납니다.
4. `F10`으로 6번 줄로 진행, `Shift+F11`로 함수를 빠져나오면 `make_receipt`의 15번 줄로 돌아갑니다. 한 번 더 `F10`을 누른 뒤 변수 창의 Locals에서 `total`이 `2250.0`인 것을 확인합니다.
5. `Shift+F5`로 중지하고 `//`로 고칩니다.

pdb의 `b 5, coupon == "HALF"` → `c` → `p total / 2` → `n` → `r` → `n` → `p total`과 같은 흐름입니다.
:::

## 확인 퀴즈

1. `print` 디버깅의 한계 두 가지와, 디버거가 그것을 어떻게 해결하는지 말해 보세요.
2. pdb에서 `n`, `s`, `r`, `c`는 각각 무엇을 하나요?
3. pdb에서 `-> total = 0`에서 멈췄을 때 `p total`을 하면 어떻게 되나요? 왜 그런가요?
4. 사후 디버깅이란 무엇이며, `python -m pdb`와 `pytest`에서 각각 어떻게 들어가나요?
5. VS Code 디버그 도구 모음의 `F10`, `F11`, `Shift+F11`은 pdb의 어떤 명령과 같나요?

::: details 정답 보기
1. 무엇을 찍을지 미리 정해야 하고(빠뜨리면 다시 실행), 다 고친 뒤 지워야 하며, 호출 경로를 알기 어렵고, 반복문에서 출력이 너무 많아집니다. 디버거는 멈춘 뒤 아무 변수나 그 자리에서 보고, 코드를 고치지 않아도 되며, 호출 스택을 보여 주고, 조건부 중단점으로 필요한 경우에만 멈춥니다.
2. `n`은 한 줄 실행(함수 안으로 안 들어감), `s`는 함수 안으로 들어감, `r`은 지금 함수가 return할 때까지 실행, `c`는 다음 중단점까지 계속 실행입니다.
3. `->` 줄은 아직 실행 전이므로 `total`이 아직 만들어지지 않았다면 `*** NameError`가 납니다(이미 다른 값이 있었다면 이전 값이 보입니다).
4. 처리되지 않은 예외가 난 바로 그 자리에서 멈춰, 그 순간의 변수와 호출 스택을 살펴보는 것입니다. `python -m pdb 파일.py`로 실행해 `c`로 계속하면 예외 순간에 들어가고, pytest는 `pytest --pdb`로 실행하면 실패 · 예외 순간에 들어갑니다.
5. `F10`(단위 실행)은 `n`, `F11`(단계 정보)은 `s`, `Shift+F11`(단계 출력)은 `r`과 같습니다.
:::

## 정리

- `print` 디버깅은 간단하지만 미리 정한 것만 보이고 지우는 수고가 듭니다. 원인을 추적할 때는 디버거를 씁니다.
- `breakpoint()`를 넣거나 `python -m pdb 파일.py`로 실행하면 pdb가 열립니다. `->` 줄은 아직 실행 전입니다.
- pdb 기본 명령은 `l`(코드 보기) · `n`(다음 줄) · `s`(함수 안으로) · `r`(함수 끝까지) · `c`(계속) · `p`(값 보기) · `q`(중단)이고, `w` · `u` · `b` · `cl`로 호출 스택과 중단점을 다룹니다.
- 예외가 난 자리에서 멈추는 사후 디버깅은 `python -m pdb` + `c`, 테스트는 `pytest --pdb`로 합니다. 조건부 중단점은 `b 줄, 조건`입니다.
- VS Code에서는 여백 클릭(`F9`)으로 중단점을 걸고 `F5` · `F10` · `F11` · `Shift+F11`로 진행하며, 변수 · 조사식 · 호출 스택 창으로 살펴봅니다. 실행 설정은 `.vscode/launch.json`에 저장하되 비밀값은 넣지 않습니다.
- `breakpoint()`를 남긴 채 커밋하지 않습니다(ruff `T100`).

## 다음 단계

[패키징: pyproject.toml과 배포](./05-packaging)에서 지금까지 만든 코드와 테스트 · ruff 설정을 하나의 설치 가능한 패키지로 묶습니다.
