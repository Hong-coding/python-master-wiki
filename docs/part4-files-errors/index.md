---
title: 'Part 4. 예외와 파일'
---

# Part 4. 예외와 파일

지금까지 만든 프로그램은 모든 데이터를 코드 안에 직접 적었고, 사용자가 숫자 자리에 글자를 넣기만 해도 트레이스백을 찍고 멈췄습니다. 이 파트에서는 그 두 가지 한계를 넘습니다. **예외 처리**로 오류가 나도 멈추지 않고 알맞게 대응하는 프로그램을 만들고, **파일**에서 데이터를 읽어 오고 결과를 파일로 저장하는 법을 배웁니다.

앞의 두 레슨은 예외(`try` · `except` · `raise` · 사용자 정의 예외)를, 뒤의 네 레슨은 파일(텍스트 · 경로 · CSV · JSON)을 다룹니다. 파일을 다루는 코드는 "파일이 없다", "인코딩이 다르다", "형식이 깨졌다" 같은 예외를 자주 만나기 때문에 두 주제를 한 파트에 묶었습니다.

## 이 파트가 왜 필요한가요?

실무에서 쓰는 프로그램은 거의 모두 **바깥 세계와 데이터를 주고받습니다.** 엑셀에서 내려받은 CSV를 정리하고, 설정을 JSON 파일에서 읽고, 결과를 보고서 파일로 남깁니다. 그리고 바깥 세계의 데이터는 언제나 **틀릴 수 있습니다.** 빈칸, 오타, 다른 인코딩, 없는 파일이 늘 섞여 들어옵니다.

특히 세 가지를 이 파트에서 확실히 잡고 갑니다.

- **오류를 숨기지 않고 처리하는 습관.** 맨 `except:`로 모든 오류를 삼키면 프로그램은 돌아가는 것처럼 보이지만 결과가 조용히 틀립니다. 잡을 예외를 좁게 고르고, 처리할 수 없는 문제는 `raise`로 정확히 알리는 법을 배웁니다.
- **`encoding="utf-8"`을 항상 적는 습관.** 한국어 Windows에서 파이썬 3.14 이하는 기본 인코딩이 cp949라서, 이 한 줄을 빠뜨리면 macOS에서 잘 되던 코드가 `UnicodeDecodeError`로 멈춥니다. 이 오류를 직접 재현하고 고쳐 보며, 3.15에서 바뀐 기본값(UTF-8 모드 기본화)도 확인합니다.
- **형식에 맞는 도구 쓰기.** 경로는 문자열 대신 `pathlib`, CSV는 `split(",")` 대신 `csv` 모듈, JSON은 `str()` 대신 `json` 모듈을 씁니다. 손으로 처리하면 언젠가 반드시 깨지는 경우(쉼표가 든 값, 역슬래시 경로, 작은따옴표 JSON)를 도구가 대신 처리해 줍니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 예외 처리<br/>try · except · else · finally"] --> l2["02 raise와 사용자 정의 예외<br/>raise from · ExceptionGroup"]
  l2 --> l3["03 파일 읽기 · 쓰기<br/>open · with · 인코딩"]
  l3 --> l4["04 pathlib<br/>경로 · 폴더 · glob"]
  l4 --> l5["05 CSV<br/>reader · DictReader · 엑셀"]
  l4 --> l6["06 JSON<br/>dump · load · 직렬화 오류"]
  l5 --> p5["Part 5 모듈과 패키지"]
  l6 --> p5
```

01 · 02에서 예외를 잡고 일으키는 법을 먼저 익힙니다. 03에서 파일을 열고 닫는 기본과 인코딩을 배우고, 04에서 경로와 폴더를 다루는 `pathlib`을 배웁니다. 05(CSV)와 06(JSON)은 둘 다 03 · 04를 바탕으로 하며 서로는 독립적이라 어느 것을 먼저 해도 되지만, 순서대로 하는 것을 권합니다. 모든 파일 레슨에서 01 · 02의 예외 처리를 계속 씁니다.

이 파트에서 다루는 데이터의 흐름은 이렇습니다.

```mermaid
flowchart LR
  subgraph disk["디스크의 파일"]
    txt["memo.txt<br/>텍스트"]
    csvf["orders.csv<br/>표"]
    jsonf["cafe.json<br/>중첩 데이터"]
  end
  subgraph prog["파이썬 프로그램"]
    s["str"]
    rows["list · dict 행"]
    obj["dict · list"]
  end
  txt <-->|"open · read · write<br/>encoding='utf-8'"| s
  csvf <-->|"csv 모듈<br/>newline=''"| rows
  jsonf <-->|"json 모듈<br/>ensure_ascii=False"| obj
```

텍스트 파일은 `open`으로 문자열과 주고받고, CSV는 `csv` 모듈로 행(리스트 · 딕셔너리)과, JSON은 `json` 모듈로 딕셔너리 · 리스트와 주고받습니다. 어느 경우든 파일 위치는 `pathlib`으로 정하고, 인코딩은 UTF-8을 명시합니다.

## 레슨 목록

<PartLessons dir="part4-files-errors" />

## 이 파트를 마치면 할 수 있는 것

- 트레이스백의 예외 이름을 보고 `try` / `except`로 알맞게 잡고, `else` · `finally`를 구별해 쓸 수 있습니다.
- 예외 계층(`BaseException` · `Exception`)을 이해하고, 맨 `except:`가 왜 위험한지 설명할 수 있습니다.
- `raise`로 잘못된 입력을 알리고, `raise ... from`으로 원인을 연결하며, 사용자 정의 예외 계층을 설계할 수 있습니다.
- `add_note()`와 `ExceptionGroup` · `except*`(3.11+)가 무엇인지 알고 기본적으로 쓸 수 있습니다.
- 텍스트 파일을 `with open(..., encoding="utf-8")`로 읽고 쓰며, `r` · `w` · `a` · `x` · `b` 모드를 고를 수 있습니다.
- `UnicodeDecodeError` · `UnicodeEncodeError`의 원인(cp949 기본값)을 설명하고 고칠 수 있습니다.
- `pathlib`으로 경로를 만들고, 폴더를 만들고, `glob` · `rglob`으로 파일을 찾을 수 있습니다.
- `csv` 모듈로 CSV를 읽고 쓰며, 엑셀에서 한글이 깨지지 않는 CSV를 만들 수 있습니다.
- `json` 모듈로 JSON을 읽고 쓰며, 직렬화 오류와 형식 오류를 해결할 수 있습니다.

## 시작하기 전에

- [Part 3. 자료구조](../part3-collections/)를 마쳤다고 가정합니다. 특히 리스트 · 딕셔너리 · 언패킹 · 컴프리헨션을 자주 씁니다.
- 실습 폴더는 `C:\py-practice`(macOS · 리눅스는 홈 폴더 아래 `py-practice`)를 기준으로 적었습니다. 예제는 **스크립트가 있는 폴더에서 터미널로 실행**한다고 가정합니다.
- 모든 예제는 Windows 11 + Python 3.13에서 실행했습니다. 인코딩 관련 예제(03 레슨)는 운영체제와 파이썬 버전에 따라 결과가 다를 수 있으며, 그 차이를 본문에서 설명합니다.
- 파일을 만들고 지우는 예제가 있습니다. 실습 폴더 밖의 중요한 파일 경로를 넣지 않도록 주의합니다.

## 막힐 때 팁

- **`FileNotFoundError`가 나요.** 대부분 "현재 작업 폴더"가 예상과 다릅니다. `from pathlib import Path; print(Path.cwd())`로 지금 위치를 찍어 보고, [pathlib 레슨](./04-pathlib)의 `Path(__file__).resolve().parent` 방법을 씁니다. Windows 탐색기에서 확장자가 숨겨져 실제 이름이 `menu.txt.txt`인 경우도 흔합니다.
- **`UnicodeDecodeError: 'cp949' codec ...`가 나요.** `open()`에 `encoding="utf-8"`이 빠졌습니다. [파일 읽기 · 쓰기](./03-file-io)의 인코딩 절을 봅니다.
- **CSV를 엑셀로 열었더니 줄이 하나씩 비어 있어요.** `open()`에 `newline=""`이 빠졌습니다. 한글이 깨지면 `encoding="utf-8-sig"`로 저장합니다. [CSV 레슨](./05-csv)을 봅니다.
- **`KeyError`가 나는데 키 이름은 맞아 보여요.** `print(repr(키))`나 `print(reader.fieldnames)`로 앞뒤 공백 · BOM(`\ufeff`)이 붙었는지 확인합니다.
- **예외를 잡았는데 결과가 이상해요.** `try` 블록이 너무 넓거나 `except Exception`으로 너무 넓게 잡았을 수 있습니다. [예외 처리](./01-exceptions)의 "자주 하는 실수"를 봅니다.

## 다음 단계

[예외 처리: try · except · else · finally](./01-exceptions)부터 시작합니다.
