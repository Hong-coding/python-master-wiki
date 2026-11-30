---
title: 자주 묻는 질문
---

# 자주 묻는 질문

공부하면서 자주 막히는 질문을 주제별로 모았습니다. 코드 예의 출력은 Windows 11 + Python 3.13.3에서 실행한 결과입니다. 오류 메시지 자체를 찾고 있다면 [오류 메시지 사전](../part11-master/03-error-dictionary)을 먼저 보세요.

## 설치 · 버전

### Q1. 어떤 버전을 설치해야 하나요?

**python.org의 최신 안정판**을 권합니다. 2026-12-01 현재 최신 안정판은 3.15(최신 패치 3.15.2)이고 3.14도 버그 수정 지원 중입니다. 이 위키의 예제는 3.13에서 확인했고 3.13 이상에서 똑같이 동작합니다. 다만 **쓰려는 외부 라이브러리가 그 버전을 지원하는지** 먼저 확인하세요. 아주 새 버전은 일부 라이브러리의 설치 파일이 늦게 나오기도 합니다. 지원 일정은 [버전별 새 기능](../part11-master/04-version-features)의 표를 보세요.

### Q2. Python 2와 3 중 무엇을 배우나요?

**Python 3**입니다. Python 2는 2020년에 지원이 끝났습니다. `print "안녕"`처럼 괄호 없는 `print`가 나오는 자료는 Python 2용이니 피하세요.

### Q3. `python`과 `py`는 무엇이 다른가요?

`py`는 Windows용 **Python 런처**입니다. 여러 버전이 설치되어 있을 때 `py -3.13 hello.py`처럼 버전을 골라 실행할 수 있고, PATH 설정과 관계없이 동작합니다. `python`은 PATH에서 가장 먼저 찾은 파이썬을 실행합니다. 설치된 버전 목록은 다음으로 봅니다.

```powershell
py --list
```

```text
 -V:3.13 *        Python 3.13 (64-bit)
```

(출력은 설치된 버전에 따라 다릅니다. `*`는 기본 버전입니다. 이 PC에서는 uv로 설치한 3.14 줄도 함께 나왔지만 생략했습니다. 런처는 uv가 설치한 파이썬도 목록에 보여 줄 수 있습니다.) macOS·Linux에는 `py`가 없고 `python3`를 씁니다. 3.14부터 Windows에서는 `py install`·`py list` 명령을 갖춘 **Python install manager**로 설치 방식이 바뀌는 중입니다([설치](../part0-start/02-install) 참고).

### Q4. `python`을 쳤는데 Microsoft Store가 열려요.

Windows의 "앱 실행 별칭"이 `python` 명령을 가로챈 것입니다. 설정 → 앱 → 고급 앱 설정 → 앱 실행 별칭에서 `python.exe`, `python3.exe`를 끄고, python.org에서 설치한 파이썬의 PATH를 확인하세요. `py` 명령은 이 문제와 관계없이 동작합니다.

### Q5. `'python' is not recognized ...` / `'pip' is not recognized ...`가 나요.

PATH에 파이썬이 등록되지 않았거나, 설치 후 터미널을 다시 열지 않은 경우입니다. 터미널(그리고 VS Code)을 닫았다 다시 열고, 그래도 안 되면 `py -m pip install 패키지`처럼 런처를 통해 실행하세요. 오류 전문과 해결은 [오류 메시지 사전](../part11-master/03-error-dictionary)의 pip 절에 있습니다.

### Q6. 여러 버전을 함께 설치해도 되나요?

됩니다. 각 버전은 따로 설치되고, `py -3.13`, `py -3.15`처럼 골라 실행합니다. 프로젝트마다 **가상 환경**을 만들 때 쓸 버전을 정하면 섞이지 않습니다(`py -3.15 -m venv .venv`). uv를 쓰면 `uv python install 3.15`처럼 버전 설치까지 관리할 수 있습니다([uv](../part5-modules/07-uv)).

### Q7. macOS에 원래 있는 `python3`를 써도 되나요?

학습용으로는 동작하지만, 시스템 도구가 쓰는 파이썬이라 직접 패키지를 설치하면 문제가 생길 수 있습니다(`externally-managed-environment` 오류). python.org 설치 파일이나 uv로 따로 설치하고, 프로젝트마다 가상 환경을 쓰세요.

### Q8. 가상 환경은 꼭 써야 하나요?

프로젝트를 두 개 이상 하게 되면 꼭 필요합니다. 프로젝트 A는 pandas 2.x, B는 3.x가 필요할 때 전역에 설치하면 둘 중 하나가 깨집니다. 가상 환경(`.venv` 폴더)은 프로젝트 폴더 안에 만들고, **Git 저장소에는 올리지 않습니다**(`.gitignore`에 추가). 대신 `requirements.txt`나 `pyproject.toml`로 설치 목록을 공유합니다.

### Q9. pip와 uv 중 무엇을 써야 하나요?

둘 다 패키지를 설치합니다. pip는 파이썬에 기본으로 들어 있어 어디서나 쓸 수 있고, uv는 별도 설치가 필요하지만 훨씬 빠르고 가상 환경·파이썬 버전·잠금 파일까지 함께 관리합니다. 팀이 이미 쓰는 도구를 따르는 것이 가장 좋습니다. 이 위키는 두 가지를 모두 다룹니다([pip와 가상 환경](../part5-modules/06-pip-venv), [uv](../part5-modules/07-uv)).

## 한글 · 인코딩

### Q10. 파일을 읽으면 `UnicodeDecodeError`가 나요.

파일의 실제 인코딩과 읽을 때 지정한 인코딩이 다릅니다. 한국어 Windows에서 만든 오래된 파일·엑셀 CSV는 CP949인 경우가 많습니다.

```python
with open("data.csv", encoding="cp949") as f:      # CP949 파일
    ...
with open("data.csv", encoding="utf-8-sig") as f:  # 엑셀이 저장한 UTF-8 CSV(BOM 포함)
    ...
```

어떤 인코딩인지 모르면 VS Code 오른쪽 아래 상태 표시줄의 인코딩을 확인하세요. 자세한 내용은 [파일 읽기 · 쓰기](../part4-files-errors/03-file-io)에 있습니다.

### Q11. `encoding`을 안 쓰면 무엇으로 읽고 쓰나요?

Python 3.14 이하에서는 **운영체제 설정**을 따릅니다. 한국어 Windows는 CP949입니다.

```python
>>> import sys, locale
>>> print(sys.getdefaultencoding(), locale.getencoding(), sys.flags.utf8_mode)
utf-8 cp949 0
```

`sys.getdefaultencoding()`은 파이썬 내부 문자열 변환의 기본값(언제나 UTF-8)이고, 파일을 열 때 쓰는 것은 `locale.getencoding()`의 값(CP949)입니다. **3.15부터는 UTF-8 모드가 기본**이라 UTF-8로 바뀝니다(PEP 686). 버전마다 결과가 달라지지 않도록 **`encoding="utf-8"`을 언제나 적으세요.**

### Q12. 내가 만든 CSV를 엑셀로 열면 한글이 깨져요.

엑셀은 BOM이 없는 UTF-8 CSV를 CP949로 잘못 읽는 경우가 있습니다. `encoding="utf-8-sig"`로 저장하면 파일 앞에 BOM(`EF BB BF`)이 붙어 엑셀이 UTF-8로 알아봅니다.

```python
# excel_csv.py
import csv

with open("excel_ok.csv", "w", encoding="utf-8-sig", newline="") as f:
    csv.writer(f).writerows([["메뉴", "가격"], ["라테", 5000]])
print(open("excel_ok.csv", "rb").read()[:3])
```

```text
b'\xef\xbb\xbf'
```

`newline=""`을 빼면 Windows에서 줄 사이에 빈 줄이 생깁니다. 자세히: [CSV](../part4-files-errors/05-csv)

### Q13. `print`로 이모지나 특수 문자를 출력하면 `UnicodeEncodeError`가 나요.

한국어 Windows에서 출력을 파일로 돌리거나(`>`) 다른 프로그램으로 넘기면 CP949로 바꾸려다 실패합니다. `python -X utf8 x.py > out.txt`처럼 UTF-8 모드로 실행하거나 환경 변수 `PYTHONUTF8=1`을 설정하세요. 실제 오류는 [오류 메시지 사전](../part11-master/03-error-dictionary)의 인코딩 절에 있습니다.

### Q14. matplotlib 차트에서 한글이 네모(□)로 나와요.

기본 글꼴에 한글이 없어서입니다. 한글 글꼴을 지정합니다(Windows는 "Malgun Gothic", macOS는 "AppleGothic"이 기본 설치되어 있습니다).

```python
import matplotlib.pyplot as plt
plt.rcParams["font.family"] = "Malgun Gothic"
plt.rcParams["axes.unicode_minus"] = False   # 음수 기호 깨짐 방지
```

matplotlib는 이 위키에서 실행 확인하지 않은 외부 라이브러리라 출력은 싣지 않았습니다. 글꼴 이름은 설치된 글꼴에 따라 다릅니다.

### Q15. 변수 이름을 한글로 써도 되나요?

문법적으로는 됩니다(`가격 = 4500`). 하지만 영어 입력과 한글 입력을 오가며 오타가 나기 쉽고, 협업하는 사람이 읽기 어렵고, 일부 도구에서 문제가 생길 수 있어 **영어 이름을 권합니다**. 한글은 문자열 값과 주석에 씁니다.

## Windows 특이점

### Q16. 경로를 문자열로 쓰면 이상한 글자가 나와요.

역슬래시(`\`)가 이스케이프 문자로 해석되어서입니다. `\n`은 줄바꿈, `\t`는 탭이 됩니다.

```python
# path_string.py
print("C:\new\table.txt")
print(r"C:\new\table.txt")
print("C:/new/table.txt")

from pathlib import Path
print(Path("C:/py-practice") / "data" / "sales.csv")
```

```text
C:
ew	able.txt
C:\new\table.txt
C:/new/table.txt
C:\py-practice\data\sales.csv
```

해결은 셋 중 하나입니다: 앞에 `r`을 붙인 **raw 문자열**, **슬래시(`/`)**(Windows에서도 동작), 가장 좋은 방법인 **`pathlib.Path`**와 `/` 연산자. 마지막 줄처럼 `Path`는 운영체제에 맞는 구분자로 바꿔 줍니다.

### Q17. 가상 환경을 활성화하려는데 "running scripts is disabled"가 나와요.

PowerShell 실행 정책 때문입니다. `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`로 내 계정에서만 허용하거나, 활성화 없이 `.\.venv\Scripts\python.exe`를 직접 실행하세요. 회사 PC는 바꾸기 전에 보안 담당자에게 확인하세요. 자세한 내용은 [오류 메시지 사전](../part11-master/03-error-dictionary)에 있습니다.

### Q18. 파일에 쓰려는데 `PermissionError`가 나요.

가장 흔한 원인은 **그 파일을 엑셀 등에서 열어 둔 것**입니다. Windows는 열린 파일을 다른 프로그램이 고치지 못하게 잠급니다. 파일을 닫고 다시 실행하세요. 그 밖에 읽기 전용 파일, `C:\Program Files` 같은 보호된 폴더, 폴더를 파일처럼 연 경우가 있습니다.

### Q19. Windows에서 만든 스크립트를 리눅스 서버에서 실행하면 이상해요.

줄바꿈 문자가 다릅니다. Windows는 CRLF(`\r\n`), 리눅스·macOS는 LF(`\n`)입니다. 셸 스크립트나 첫 줄에 `#!/usr/bin/env python3`이 있는 파일은 CRLF면 리눅스에서 실행되지 않을 수 있습니다. VS Code 오른쪽 아래의 "CRLF"를 눌러 "LF"로 바꾸고, Git의 `core.autocrlf` 설정을 팀과 맞추세요.

### Q20. 파일 이름의 대소문자가 다른데 Windows에서는 되고 서버에서는 안 돼요.

Windows와 macOS(기본 설정)는 파일 이름 대소문자를 구별하지 않지만 리눅스는 구별합니다. `import Utils`와 파일 `utils.py`처럼 대소문자가 다르면 리눅스에서 `ModuleNotFoundError`가 납니다. 모듈·파일 이름은 **소문자와 밑줄**로 통일하세요(PEP 8).

### Q21. 경로가 너무 길다는 오류가 나요.

Windows는 기본적으로 경로 길이를 약 260자로 제한합니다. 폴더를 얕게 만들거나(`C:\py-practice`처럼 짧은 곳), python.org 설치 프로그램 마지막 화면의 "Disable path length limit" 옵션으로 제한을 풀 수 있습니다(관리자 권한 필요, 시스템 설정 변경이므로 회사 PC는 담당자 확인).

## 코드 · 계산

### Q22. `0.1 + 0.2`가 `0.3`이 아니에요.

```python
>>> 0.1 + 0.2
0.30000000000000004
>>> round(0.1 + 0.2, 2)
0.3
>>> from decimal import Decimal
>>> Decimal("0.1") + Decimal("0.2")
Decimal('0.3')
```

컴퓨터는 실수를 2진수로 저장하는데 0.1은 2진수로 정확히 표현되지 않아 아주 작은 오차가 생깁니다. 파이썬만의 문제가 아니라 대부분의 언어가 같습니다. 비교할 때는 `math.isclose(a, b)`, 돈 계산은 정수(원 단위)나 `Decimal`(문자열로 만들기)을 씁니다.

### Q23. `round(2.5)`가 3이 아니라 2예요.

```python
>>> round(2.5), round(3.5)
(2, 4)
```

파이썬의 `round()`는 딱 중간(.5)일 때 **짝수 쪽으로** 반올림합니다(은행가 반올림). 여러 번 반올림해도 한쪽으로 치우치지 않게 하려는 방식입니다. 학교에서 배운 사사오입이 필요하면 `decimal` 모듈의 `ROUND_HALF_UP`을 씁니다.

### Q24. 파이썬은 느리다던데 실무에서 괜찮나요?

대부분의 업무 프로그램은 계산보다 **파일·네트워크·DB를 기다리는 시간**이 길어서 언어 속도가 문제가 되지 않습니다. 계산이 많은 부분은 C로 만든 라이브러리(pandas, NumPy 등)가 처리합니다. 느리다면 먼저 측정하고 자료구조·알고리즘을 바꾸세요([성능](../part11-master/02-performance)). 3.11부터는 버전을 올리는 것만으로도 빨라지는 경우가 많습니다.

### Q25. 들여쓰기는 탭인가요, 스페이스인가요?

**스페이스 4칸**이 표준입니다(PEP 8). VS Code는 파이썬 파일에서 Tab 키를 누르면 스페이스 4칸을 넣도록 기본 설정되어 있습니다. 탭과 스페이스를 섞으면 `TabError`가 납니다.

### Q26. `if __name__ == "__main__":`은 꼭 써야 하나요?

파일을 직접 실행할 때만 동작할 코드를 감싸는 관용구입니다. 다른 파일에서 `import`할 때 그 코드가 실행되지 않게 합니다. 작은 스크립트 하나라면 없어도 되지만, 함수를 다른 곳에서 가져다 쓰거나 테스트할 가능성이 있으면 쓰는 것이 좋습니다([실행 진입점](../part5-modules/02-main-package)).

## 공부 방법 · 도구

### Q27. 어떤 편집기를 써야 하나요?

이 위키는 **VS Code + Python 확장**을 기준으로 합니다([VS Code](../part0-start/03-vscode)). PyCharm 같은 파이썬 전용 IDE도 많이 쓰입니다. 어느 것이든 **인터프리터(가상 환경) 선택**, 실행, 디버거 사용법만 익히면 됩니다.

### Q28. VS Code에서 패키지를 설치했는데 `ModuleNotFoundError`가 나요.

VS Code가 고른 인터프리터와 pip가 설치한 파이썬이 다른 경우가 대부분입니다. 명령 팔레트(Ctrl+Shift+P) → "Python: Select Interpreter"에서 프로젝트의 `.venv`를 고르고, 터미널을 새로 연 뒤 `python -m pip install 패키지`로 설치하세요.

### Q29. Jupyter 노트북과 `.py` 파일 중 무엇으로 공부하나요?

데이터 분석처럼 **결과를 보며 조금씩 실행**하는 작업은 노트북이 편합니다. 프로그램을 만들고 테스트·재사용하려면 `.py` 파일이 맞습니다. 이 위키는 `.py` 파일과 REPL을 기본으로 했습니다. 노트북은 셀을 실행한 순서에 따라 결과가 달라질 수 있으니, 완성되면 "모두 다시 실행"으로 확인하세요.

### Q30. 질문할 때 무엇을 알려 줘야 하나요?

1. 하려던 일(목표)
2. 실행한 코드(가능하면 문제를 재현하는 **가장 짧은** 코드)
3. 오류 메시지 **전체**(트레이스백 첫 줄부터 끝까지, 화면 캡처보다 글자로)
4. 환경: 운영체제, `python --version`, 관련 패키지 버전(`pip show 패키지`)
5. 이미 해 본 것

질문을 올리기 전에 **비밀번호·API 키·토큰·회사 서버 주소·사용자 이름이 든 경로·고객 데이터**가 없는지 확인하고 지우세요(예: `C:\Users\실제이름\...` → `C:\py-practice\...`).

### Q31. AI 도구가 써 준 코드를 그대로 써도 되나요?

도움을 받는 것은 좋지만, **실행해 보고 이해한 코드만** 쓰세요. 존재하지 않는 함수나 오래된 문법을 그럴듯하게 만들어 내기도 하고, 설치하라고 제안한 패키지 이름이 틀리거나 신뢰할 수 없는 것일 수도 있습니다. 회사 코드나 개인정보를 외부 서비스에 붙여 넣기 전에는 회사 정책을 확인하세요.

### Q32. 무엇을 만들어 보면 좋을까요?

내가 매일 하는 반복 작업이 가장 좋은 주제입니다. 다운로드 폴더 정리, 엑셀 보고서 합치기, 가계부 CSV 요약, 자주 보는 공개 API 데이터 정리 등. [Part 10 실습 프로젝트](../part10-practice/)를 변형해 시작하고, 분야별 로드맵은 [다음 단계](../part11-master/06-next-steps)를 보세요.
