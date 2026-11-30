---
title: 'pip와 가상 환경(venv), requirements.txt'
---

# pip와 가상 환경(venv), requirements.txt

<LessonMeta level="초급" :minutes="50" prev="logging으로 수준 · 형식 · 파일 · 모듈별 로거를 설정해 로그를 남겼습니다." />

## 이번에 배울 것

- **외부 패키지**와 **PyPI**가 무엇인지, `pip`가 하는 일
- 왜 패키지를 컴퓨터 전체가 아니라 **프로젝트마다 따로** 설치해야 하는지
- `python -m venv .venv`로 **가상 환경** 만들기와 폴더 구조
- 가상 환경 **활성화 · 비활성화**: Windows PowerShell · CMD, macOS · 리눅스
- PowerShell의 **실행 정책 오류**(`running scripts is disabled on this system`) 원인과 해결
- `pip install` · `list` · `show` · `uninstall`, 버전 지정하기
- `pip freeze`와 `requirements.txt`로 **다른 PC에서 같은 환경 재현**하기
- "설치했는데 `ModuleNotFoundError`"가 나는 이유와 진단법, `.gitignore`

## 먼저 알아 둘 것

- 터미널에서 폴더를 옮기고(`cd`) 명령을 실행하는 법 → [설치](../part0-start/02-install), [첫 프로그램](../part0-start/05-first-program)
- `python -m 모듈` 실행 방식 → [실행 진입점과 패키지 구조](./02-main-package)
- `sys.path`와 `site-packages` → [import와 모듈 만들기](./01-import)

이 레슨의 명령은 Windows 11 + Python 3.13 + PowerShell에서 실행했습니다. 실습 폴더는 `C:\py-practice`이고, 설치 예제에는 HTTP 요청 패키지 `requests`를 씁니다([웹 요청 레슨](../part10-practice/03-http-api)에서 본격적으로 사용). **패키지 버전 번호는 설치하는 시점에 따라 달라집니다.**

## 비유로 이해하기

**PyPI는 앱 스토어, pip는 설치 버튼**입니다. 전 세계 개발자가 만든 수십만 개의 파이썬 패키지가 [PyPI(Python Package Index)](https://pypi.org)에 올라와 있고, `pip install 이름`으로 내려받아 설치합니다.

그런데 모든 앱을 **한 서랍**에 넣으면 문제가 생깁니다. 카페 매출 프로그램은 `requests` 2.30 버전에 맞춰 만들었는데, 새로 시작한 프로젝트를 위해 `requests`를 3.0으로 올리면 예전 프로그램이 고장 날 수 있습니다. 한 컴퓨터에 같은 패키지의 버전 하나만 둘 수 있기 때문입니다.

**가상 환경(virtual environment)은 프로젝트마다 따로 쓰는 개인 서랍**입니다.

| 서랍 | 파이썬 |
|---|---|
| 집 공용 서랍 (모두가 함께 씀) | 시스템(전역) 파이썬의 `site-packages` |
| 프로젝트별 개인 서랍 | 프로젝트 폴더 안의 `.venv` |
| 서랍 열기 | 가상 환경 **활성화** |
| 서랍에 든 물건 목록 | `requirements.txt` |
| 목록을 보고 다른 집에 같은 서랍 꾸리기 | `pip install -r requirements.txt` |

## 개념 설명

### pip와 python -m pip

`pip`는 파이썬과 함께 설치되는 **패키지 설치 도구**입니다. 터미널에서 `pip install ...`처럼 바로 써도 되지만, 이 위키는 **`python -m pip ...`** 를 권합니다.

- PC에 파이썬이 여러 개 깔려 있으면 `pip` 명령이 **어느 파이썬의 pip인지** 헷갈릴 수 있습니다.
- `python -m pip`는 "지금 이 `python`의 pip 모듈"을 실행하므로, 패키지가 **방금 실행한 그 파이썬**에 설치된다는 것이 분명합니다.
- Windows에서는 `py -m pip`도 같은 역할을 합니다([py 런처](../part0-start/02-install)).

### 가상 환경이 필요한 이유

```mermaid
flowchart TD
  sys["시스템 파이썬 3.13<br/>공용 site-packages"]
  subgraph a["프로젝트 A: cafe-report"]
    va[".venv<br/>requests 2.30 · openpyxl"]
  end
  subgraph b["프로젝트 B: todo-api"]
    vb[".venv<br/>requests 2.34 · fastapi"]
  end
  sys -->|"python -m venv"| va
  sys -->|"python -m venv"| vb
```

시스템 파이썬 하나를 바탕으로 프로젝트마다 가상 환경(`.venv`)을 만들면, 각 프로젝트는 **자기 패키지 폴더**를 가집니다. 프로젝트 A와 B가 서로 다른 버전의 `requests`를 써도 부딪치지 않습니다. 시스템 파이썬의 공용 `site-packages`는 깨끗하게 유지됩니다.

가상 환경을 쓰면 좋은 점은 이렇습니다.

- **버전 충돌 방지**: 프로젝트마다 필요한 버전을 따로 설치합니다.
- **재현성**: 이 프로젝트에 무엇이 필요한지 목록(`requirements.txt`)으로 정확히 적을 수 있습니다.
- **안전한 정리**: 프로젝트가 끝나면 `.venv` 폴더만 지우면 됩니다. 시스템이 지저분해지지 않습니다.
- **권한 문제 없음**: 관리자 권한 없이 설치할 수 있습니다.

::: tip 규칙
**외부 패키지는 항상 가상 환경 안에 설치합니다.** 시스템 파이썬에 직접 `pip install`하는 습관은 버리는 것이 좋습니다. 최신 리눅스 배포판(Debian · Ubuntu 등)은 시스템 파이썬에 `pip install`하면 `externally-managed-environment` 오류로 아예 막기도 합니다(PEP 668).
:::

### 가상 환경 만들기: python -m venv

프로젝트 폴더로 이동해서 만듭니다.

::: code-group
```powershell [Windows PowerShell]
cd C:\py-practice
python -m venv .venv
```

```bash [macOS/Linux]
cd ~/py-practice
python3 -m venv .venv
```
:::

아무것도 출력되지 않으면 성공입니다. `venv`는 표준 라이브러리 모듈이라 따로 설치할 필요가 없습니다(일부 리눅스는 `python3-venv` 패키지를 따로 설치해야 합니다). 마지막의 `.venv`는 **만들 폴더 이름**이며, 관례상 `.venv`를 씁니다. VS Code와 대부분의 도구가 이 이름을 자동으로 알아봅니다.

만들어진 폴더 구조입니다(Windows).

```text
.venv\
├── Include\
├── Lib\
│   └── site-packages\    ← 이 가상 환경 전용 패키지 설치 위치
├── Scripts\              ← macOS·리눅스에서는 bin/
│   ├── activate          (bash용)
│   ├── activate.bat      (CMD용)
│   ├── Activate.ps1      (PowerShell용)
│   ├── deactivate.bat
│   ├── pip.exe
│   ├── python.exe        ← 이 가상 환경의 파이썬
│   └── pythonw.exe
├── .gitignore
└── pyvenv.cfg            ← 어느 파이썬으로 만들었는지 기록
```

`pyvenv.cfg`를 열어 보면 이런 내용이 있습니다(실제 경로는 PC마다 다르며, 여기서는 일부를 바꿔 적었습니다).

```ini
home = C:\Python313
include-system-site-packages = false
version = 3.13.3
```

- `home`: 이 가상 환경의 바탕이 된 파이썬 설치 위치
- `include-system-site-packages = false`: 시스템 파이썬에 설치된 패키지를 **보지 않는다**는 뜻. 그래서 가상 환경은 텅 빈 상태로 시작합니다.
- 3.13의 `venv`는 `.venv` 안에 `*` 한 줄짜리 `.gitignore`를 자동으로 만들어 줍니다. 그래서 `.venv`가 git에 올라가지 않습니다.

가상 환경은 진짜 파이썬을 통째로 복사하는 것이 아니라, **원래 파이썬을 가리키며 패키지 폴더만 따로 쓰는** 가벼운 구조입니다.

### 활성화와 비활성화

**활성화(activate)** 는 "지금 이 터미널에서 `python`과 `pip`를 치면 가상 환경의 것이 실행되게" 만드는 일입니다. 터미널 창마다 따로 해야 합니다.

::: code-group
```powershell [Windows PowerShell]
.venv\Scripts\Activate.ps1
```

```bat [Windows CMD]
.venv\Scripts\activate.bat
```

```bash [macOS/Linux]
source .venv/bin/activate
```
:::

활성화되면 프롬프트 앞에 `(.venv)`가 붙습니다.

```text
(.venv) PS C:\py-practice>
```

정말 가상 환경의 파이썬이 실행되는지 확인합니다.

::: code-group
```powershell [Windows PowerShell]
(Get-Command python).Source
python -c "import sys; print(sys.prefix != sys.base_prefix)"
```

```bash [macOS/Linux]
which python
python -c "import sys; print(sys.prefix != sys.base_prefix)"
```
:::

Windows에서의 결과입니다(첫 줄 경로는 실습 폴더 기준으로 바꿔 적었습니다).

```text
C:\py-practice\.venv\Scripts\python.exe
True
```

- `Get-Command python`(macOS · 리눅스는 `which python`)은 `python`을 쳤을 때 실행되는 파일의 위치입니다. `.venv` 안의 파일이면 활성화된 것입니다.
- `sys.prefix`(지금 환경의 위치)와 `sys.base_prefix`(원래 파이썬의 위치)가 다르면 가상 환경 안입니다.

다 쓰면 **비활성화(deactivate)** 합니다. 운영체제와 관계없이 같은 명령입니다.

```powershell
deactivate
python -c "import sys; print(sys.prefix != sys.base_prefix)"
```

```text
False
```

프롬프트의 `(.venv)`가 사라지고, `python`은 다시 시스템 파이썬을 가리킵니다. 터미널 창을 닫아도 비활성화됩니다.

```mermaid
flowchart LR
  c["python -m venv .venv<br/>(한 번)"] --> a["활성화<br/>Activate.ps1 / source activate"]
  a --> w["(.venv) 상태에서<br/>pip install · python 실행"]
  w --> d["deactivate"]
  d -->|"다음에 작업할 때"| a
```

가상 환경은 프로젝트마다 **한 번** 만들고, 작업할 때마다 활성화 → 설치 · 실행 → 비활성화를 반복합니다. 새 터미널 창을 열면 다시 활성화해야 합니다.

#### 활성화하지 않고 쓰기

활성화는 편의 기능일 뿐입니다. 가상 환경의 파이썬을 **경로로 직접** 실행해도 똑같이 동작합니다. 예약 작업이나 배치 파일에서는 이 방법이 확실합니다.

::: code-group
```powershell [Windows PowerShell]
.venv\Scripts\python.exe -m pip install requests
.venv\Scripts\python.exe app.py
```

```bash [macOS/Linux]
.venv/bin/python -m pip install requests
.venv/bin/python app.py
```
:::

### PowerShell 실행 정책 오류

Windows PowerShell에서 `.venv\Scripts\Activate.ps1`을 처음 실행하면 이런 오류를 자주 만납니다. 아래는 실행 정책을 `Restricted`(스크립트 금지)로 둔 PowerShell에서 재현한 결과이며, 경로는 실습 폴더 기준으로 바꿔 적었습니다.

```text
.\.venv\Scripts\Activate.ps1 : File C:\py-practice\.venv\Scripts\Activate.ps1 cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
At line:1 char:1
+ .\.venv\Scripts\Activate.ps1
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : SecurityError: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess
```

(이 위키를 만든 PC는 PowerShell 메시지가 영어로 나왔습니다. 한국어 Windows에서는 같은 내용이 한국어로 표시되며, 마지막 두 줄의 `PSSecurityException`, `UnauthorizedAccess`로 같은 오류임을 알 수 있습니다.)

- **원인**: PowerShell은 **실행 정책(execution policy)** 이라는 안전장치로 `.ps1` 스크립트 실행을 막습니다. Windows 데스크톱의 기본값은 `Restricted`(모든 스크립트 금지)인 경우가 많고, `Activate.ps1`도 스크립트이므로 막힙니다.
- 현재 설정은 `Get-ExecutionPolicy -List`로 확인합니다.

해결 방법은 세 가지입니다. 위에서부터 영향 범위가 작습니다.

**① 지금 이 창에서만 허용(권장, 창을 닫으면 원래대로)**

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

**② 내 계정에서 계속 허용**

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

`RemoteSigned`는 "내 PC에서 만든 스크립트는 실행하고, 인터넷에서 내려받은 스크립트는 서명이 있어야 실행"하는 설정입니다. 관리자 권한 없이 내 계정에만 적용됩니다. 확인을 묻는 질문에 `Y`로 답합니다.

**③ 정책을 바꾸지 않고 우회**

- CMD 창에서 `.venv\Scripts\activate.bat`으로 활성화합니다(CMD는 실행 정책의 영향을 받지 않습니다).
- 활성화 없이 `.venv\Scripts\python.exe`로 직접 실행합니다.
- VS Code는 인터프리터로 `.venv`를 선택해 두면 새 터미널에서 알아서 활성화해 줍니다.

::: warning 회사 PC에서는
실행 정책은 보안 설정입니다. 회사 PC는 관리자가 그룹 정책으로 정해 둔 경우(`MachinePolicy`/`UserPolicy`에 값이 있음)가 있어 ②가 적용되지 않거나 바꾸면 안 될 수 있습니다. 이때는 ①이나 ③을 쓰고, 정책 변경이 필요하면 담당 부서에 확인합니다. `Unrestricted`나 `Bypass`를 **계정 전체(CurrentUser · LocalMachine)에 거는 것은 권하지 않습니다.**
:::

### 패키지 설치하기: pip install

가상 환경을 활성화한 상태에서 설치합니다. 먼저 빈 상태를 확인합니다.

```powershell
python -m pip list
```

```text
Package Version
------- -------
pip     25.0.1
```

새 가상 환경에는 `pip` 하나만 있습니다. 이제 `requests`를 설치합니다.

```powershell
python -m pip install requests
```

```text
Collecting requests
  Using cached requests-2.34.2-py3-none-any.whl.metadata (4.8 kB)
Collecting charset_normalizer<4,>=2 (from requests)
  Using cached charset_normalizer-3.5.3-cp313-cp313-win_amd64.whl.metadata (44 kB)
Collecting idna<4,>=2.5 (from requests)
  Using cached idna-3.20-py3-none-any.whl.metadata (7.2 kB)
Collecting urllib3<3,>=1.26 (from requests)
  Using cached urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
Collecting certifi>=2023.5.7 (from requests)
  Using cached certifi-2026.11.20-py3-none-any.whl.metadata (2.5 kB)
Using cached requests-2.34.2-py3-none-any.whl (73 kB)
Using cached certifi-2026.11.20-py3-none-any.whl (127 kB)
Using cached charset_normalizer-3.5.3-cp313-cp313-win_amd64.whl (213 kB)
Using cached idna-3.20-py3-none-any.whl (69 kB)
Using cached urllib3-2.8.0-py3-none-any.whl (135 kB)
Installing collected packages: urllib3, idna, charset_normalizer, certifi, requests
Successfully installed certifi-2026.11.20 charset_normalizer-3.5.3 idna-3.20 requests-2.34.2 urllib3-2.8.0
```

- `requests` 하나를 설치했는데 다섯 개가 설치됐습니다. `requests`가 동작하려면 필요한 **의존성(dependency)** 패키지를 pip가 함께 설치했기 때문입니다(`charset_normalizer<4,>=2`는 "2 이상 4 미만 버전이 필요하다"는 뜻).
- `Using cached`는 전에 내려받은 파일을 다시 썼다는 뜻입니다. 처음이면 `Downloading ...`으로 나옵니다.
- `.whl`(휠)은 바로 설치할 수 있게 미리 만들어 둔 패키지 파일 형식입니다.
- 끝에 `[notice] A new release of pip is available` 같은 안내가 나올 수 있습니다. pip 자체를 새 버전으로 올리라는 안내이며, 원하면 `python -m pip install --upgrade pip`으로 올립니다(이 출력에서는 생략했습니다).

설치한 패키지를 써 봅니다.

```python
# check_requests.py
import sys

import requests

print("requests", requests.__version__)
print("가상 환경 안인가요?", sys.prefix != sys.base_prefix)
```

```text
requests 2.34.2
가상 환경 안인가요? True
```

### 설치 정보 보기 · 지우기 · 버전 지정

```powershell
python -m pip list
```

```text
Package            Version
------------------ ----------
certifi            2026.11.20
charset-normalizer 3.5.3
idna               3.20
pip                25.0.1
requests           2.34.2
urllib3            2.8.0
```

```powershell
python -m pip show requests
```

```text
Name: requests
Version: 2.34.2
Summary: Python HTTP for Humans.
Home-page: 
Author: 
Author-email: Kenneth Reitz <me@kennethreitz.org>
License: Apache-2.0
Location: C:\py-practice\.venv\Lib\site-packages
Requires: certifi, charset_normalizer, idna, urllib3
Required-by: 
```

`pip show`는 버전, 라이선스, **설치 위치**(`Location`), 의존하는 패키지(`Requires`)와 이 패키지를 필요로 하는 패키지(`Required-by`)를 보여 줍니다. `Location`이 `.venv` 안이면 가상 환경에 제대로 설치된 것입니다. 라이선스는 회사 프로젝트에서 쓸 수 있는지 판단할 때 확인하는 항목인데, 판단이 애매하면 담당 부서에 확인합니다.

```powershell
python -m pip uninstall -y requests
```

```text
Found existing installation: requests 2.34.2
Uninstalling requests-2.34.2:
  Successfully uninstalled requests-2.34.2
```

`-y`는 "정말 지울까요?" 질문에 미리 예라고 답하는 옵션입니다. **의존성 패키지(`urllib3` 등)는 함께 지워지지 않습니다.** 가상 환경을 깨끗이 정리하고 싶으면 `.venv` 폴더를 지우고 새로 만드는 편이 확실합니다.

버전을 지정해 설치할 수 있습니다. `<`, `>`가 들어가므로 PowerShell · bash에서는 **따옴표로 감쌉니다.**

```powershell
python -m pip install "requests>=2.30,<3"
```

```text
Collecting requests<3,>=2.30
  Using cached requests-2.34.2-py3-none-any.whl.metadata (4.8 kB)
Requirement already satisfied: charset_normalizer<4,>=2 in C:\py-practice\.venv\lib\site-packages (from requests<3,>=2.30) (3.5.3)
Requirement already satisfied: idna<4,>=2.5 in C:\py-practice\.venv\lib\site-packages (from requests<3,>=2.30) (3.20)
Requirement already satisfied: urllib3<3,>=1.26 in C:\py-practice\.venv\lib\site-packages (from requests<3,>=2.30) (2.8.0)
Requirement already satisfied: certifi>=2023.5.7 in C:\py-practice\.venv\lib\site-packages (from requests<3,>=2.30) (2026.11.20)
Using cached requests-2.34.2-py3-none-any.whl (73 kB)
Installing collected packages: requests
Successfully installed requests-2.34.2
```

이미 있는 의존성은 `Requirement already satisfied`(조건 충족)로 건너뛰었습니다.

| 쓰는 법 | 뜻 |
|---|---|
| `requests` | 최신 버전 |
| `requests==2.34.2` | 정확히 이 버전 |
| `"requests>=2.30"` | 2.30 이상 |
| `"requests>=2.30,<3"` | 2.30 이상 3 미만 |
| `"requests~=2.34.0"` | 2.34.x 범위(2.34.0 이상 2.35 미만) |
| `--upgrade requests` | 이미 있으면 최신으로 올림 |

### pip freeze와 requirements.txt

다른 PC(동료의 PC, 서버)에서 같은 환경을 만들려면 **설치된 패키지와 정확한 버전 목록**이 필요합니다. `pip freeze`가 그 목록을 `requirements.txt` 형식으로 출력합니다.

```powershell
python -m pip freeze
```

```text
certifi==2026.11.20
charset-normalizer==3.5.3
idna==3.20
requests==2.34.2
urllib3==2.8.0
```

파일로 저장합니다.

```powershell
python -m pip freeze > requirements.txt
```

`>`는 명령의 출력을 파일로 보내는 기호입니다. 이제 다른 폴더(또는 다른 PC)에서 새 가상 환경을 만들고 이 파일로 설치합니다.

::: code-group
```powershell [Windows PowerShell]
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

```bash [macOS/Linux]
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```
:::

새 가상 환경에서 실행한 결과입니다.

```text
Collecting certifi==2026.11.20 (from -r requirements.txt (line 1))
  Using cached certifi-2026.11.20-py3-none-any.whl.metadata (2.5 kB)
Collecting charset-normalizer==3.5.3 (from -r requirements.txt (line 2))
  Using cached charset_normalizer-3.5.3-cp313-cp313-win_amd64.whl.metadata (44 kB)
Collecting idna==3.20 (from -r requirements.txt (line 3))
  Using cached idna-3.20-py3-none-any.whl.metadata (7.2 kB)
Collecting requests==2.34.2 (from -r requirements.txt (line 4))
  Using cached requests-2.34.2-py3-none-any.whl.metadata (4.8 kB)
Collecting urllib3==2.8.0 (from -r requirements.txt (line 5))
  Using cached urllib3-2.8.0-py3-none-any.whl.metadata (7.4 kB)
Using cached certifi-2026.11.20-py3-none-any.whl (127 kB)
Using cached charset_normalizer-3.5.3-cp313-cp313-win_amd64.whl (213 kB)
Using cached idna-3.20-py3-none-any.whl (69 kB)
Using cached requests-2.34.2-py3-none-any.whl (73 kB)
Using cached urllib3-2.8.0-py3-none-any.whl (135 kB)
Installing collected packages: urllib3, idna, charset-normalizer, certifi, requests
Successfully installed certifi-2026.11.20 charset-normalizer-3.5.3 idna-3.20 requests-2.34.2 urllib3-2.8.0
```

`-r 파일`은 "파일에 적힌 목록대로 설치하라"는 뜻이고, 각 줄의 버전이 `==`로 고정되어 있어 **원래 환경과 똑같은 버전**이 설치됐습니다.

```mermaid
flowchart LR
  subgraph pc1["내 PC"]
    v1[".venv<br/>requests 2.34.2 …"] -->|"pip freeze"| r["requirements.txt"]
  end
  r -->|"git으로 공유<br/>(.venv는 올리지 않음)"| r2["requirements.txt"]
  subgraph pc2["동료 PC · 서버"]
    r2 -->|"python -m venv .venv<br/>pip install -r"| v2[".venv<br/>같은 버전"]
  end
```

내 PC의 가상 환경에서 `pip freeze`로 목록을 만들고, **목록 파일만** 저장소로 공유합니다. 다른 PC에서는 가상 환경을 새로 만든 뒤 `pip install -r requirements.txt`로 같은 버전을 설치합니다. `.venv` 폴더 자체는 운영체제 · 경로에 묶여 있어 복사해도 제대로 동작하지 않으므로 공유하지 않습니다.

#### requirements.txt 직접 쓰기

`pip freeze`는 **의존성까지 모두** 적기 때문에 목록이 길어지고, 내가 직접 쓰는 패키지가 무엇인지 알아보기 어렵습니다. 그래서 직접 쓰는 패키지만 손으로 적는 경우도 많습니다.

```text
# requirements.txt — 이 프로젝트가 직접 쓰는 패키지
requests>=2.30,<3
openpyxl>=3.1
```

| 방식 | 장점 | 단점 |
|---|---|---|
| `pip freeze` 결과(모두 `==` 고정) | 어디서나 완전히 같은 버전 | 목록이 길고, 직접 쓰는 패키지를 구별하기 어려움 |
| 손으로 쓴 범위 지정 | 읽기 쉽고 관리 쉬움 | 설치 시점에 따라 의존성 버전이 달라질 수 있음 |

이 두 가지 장점을 함께 얻으려고 만든 도구가 [다음 레슨](./07-uv)의 `uv`와 `pyproject.toml` · 잠금 파일(lock file)입니다. 직접 쓰는 패키지만 확인하려면 `python -m pip list --not-required`(다른 패키지의 의존성이 아닌 것만 표시)도 도움이 됩니다.

### 저장소에 올릴 것과 올리지 않을 것

| 파일 · 폴더 | git에 올리나요? |
|---|---|
| 내 코드(`*.py`) | 올림 |
| `requirements.txt` | **올림** |
| `.venv/` | 올리지 않음(3.13의 venv는 안에 `.gitignore`를 자동 생성) |
| `__pycache__/` | 올리지 않음 |
| `.env`(비밀 값) | **절대 올리지 않음** |

프로젝트 맨 위의 `.gitignore` 예입니다.

```text
.venv/
__pycache__/
*.pyc
.env
```

## 자주 하는 실수

### 실수 1: 설치했는데 ModuleNotFoundError

```text
Traceback (most recent call last):
  File "C:\py-practice\check_requests.py", line 4, in <module>
    import requests
ModuleNotFoundError: No module named 'requests'
```

(패키지를 설치하지 않은 다른 가상 환경의 파이썬으로 `check_requests.py`를 실행해 재현했습니다.)

- **원인**: 패키지를 설치한 파이썬과 **실행하는 파이썬이 다릅니다.** 가장 흔한 경우는 이렇습니다.
  - 가상 환경을 활성화하지 않은 터미널에서 실행했다(또는 설치했다).
  - 새 터미널 창을 열고 활성화를 잊었다.
  - VS Code가 다른 인터프리터(시스템 파이썬)를 선택하고 있다.
  - `pip`와 `python`이 서로 다른 파이썬을 가리킨다.
- **해결**: 아래 두 줄로 "실행하는 파이썬"과 "설치하는 pip"를 확인합니다. 두 경로가 같은 `.venv`를 가리켜야 합니다.

  ```powershell
  python -c "import sys; print(sys.executable)"
  python -m pip --version
  ```

  `python -m pip install`로 설치하면 이 불일치를 줄일 수 있습니다. VS Code는 명령 팔레트(Ctrl+Shift+P)의 "Python: Select Interpreter"에서 `.venv`의 파이썬을 고릅니다([VS Code 레슨](../part0-start/03-vscode)).

### 실수 2: 패키지 이름 오타

```powershell
python -m pip install requessts
```

```text
ERROR: Could not find a version that satisfies the requirement requessts (from versions: none)

ERROR: No matching distribution found for requessts
```

- **원인**: PyPI에 그런 이름의 패키지가 없습니다(`from versions: none`). 인터넷에 연결되지 않았거나 회사 프록시가 막을 때도 같은 메시지가 날 수 있습니다.
- **해결**: 이름을 [pypi.org](https://pypi.org)에서 확인합니다. 오타와 비슷한 이름으로 **악성 패키지**를 올려 두는 공격(타이포스쿼팅)도 있으므로, 처음 설치하는 패키지는 이름 · 다운로드 수 · 저장소 주소를 확인합니다.

### 실수 3: import 이름과 설치 이름이 다름

```text
ModuleNotFoundError: No module named 'yaml'
```

- **원인**: 몇몇 패키지는 `pip install` 이름과 `import` 이름이 다릅니다. `pip install yaml`은 엉뚱한(또는 없는) 패키지입니다.
- **해결**: 패키지의 공식 문서에서 설치 이름을 확인합니다.

  | import 이름 | pip install 이름 |
  |---|---|
  | `yaml` | `PyYAML` |
  | `PIL` | `Pillow` |
  | `cv2` | `opencv-python` |
  | `sklearn` | `scikit-learn` |
  | `dotenv` | `python-dotenv` |

### 실수 4: 버전 지정을 따옴표 없이 쓰기

```powershell
python -m pip install requests>=2.30
```

- **원인**: 셸(PowerShell · bash)에서 `>`는 "출력을 파일로 보내기"입니다. 위 명령은 `requests`를 설치하고 그 출력을 `=2.30`이라는 **파일**에 써 버립니다. 오류 없이 이상한 파일이 생깁니다.
- **해결**: 버전 조건은 `"requests>=2.30"`처럼 따옴표로 감쌉니다. 생긴 `=2.30` 파일은 지웁니다.

### 실수 5: .venv 폴더를 복사하거나 옮기기

- **증상**: 가상 환경이 든 프로젝트 폴더를 다른 위치나 다른 PC로 복사했더니 `python`이 실행되지 않거나 엉뚱한 파이썬이 실행됩니다.
- **원인**: 가상 환경 안의 실행 파일 · 스크립트에는 **만든 위치의 절대 경로**가 들어 있습니다(`pyvenv.cfg`의 `home`, `Activate.ps1` 안의 경로).
- **해결**: `.venv`는 옮기지 말고, 새 위치에서 `python -m venv .venv` → `pip install -r requirements.txt`로 다시 만듭니다. 문제가 생긴 가상 환경도 지우고 다시 만드는 것이 가장 빠릅니다.

::: danger 가상 환경 지우기
`.venv` 폴더는 언제든 다시 만들 수 있으므로 지워도 됩니다(Windows: `Remove-Item -Recurse -Force .venv`, macOS · 리눅스: `rm -rf .venv`). 단, 명령의 경로를 잘못 쓰면 다른 폴더가 지워지므로 **지우기 전에 현재 폴더와 대상 이름을 반드시 확인**합니다. 내 코드나 `requirements.txt`가 `.venv` 안에 있지 않은지도 확인합니다.
:::

## 직접 해 보기

### 문제 1 ⭐ 가상 환경 만들고 확인하기

`C:\py-practice\venv-test` 폴더를 만들고 그 안에 `.venv` 가상 환경을 만든 뒤, 활성화하고 `sys.prefix != sys.base_prefix`가 `True`인지, 비활성화 후 `False`인지 확인하세요.

:::: details 정답 보기
::: code-group
```powershell [Windows PowerShell]
mkdir C:\py-practice\venv-test
cd C:\py-practice\venv-test
python -m venv .venv
.venv\Scripts\Activate.ps1
python -c "import sys; print(sys.prefix != sys.base_prefix)"
deactivate
python -c "import sys; print(sys.prefix != sys.base_prefix)"
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/venv-test
cd ~/py-practice/venv-test
python3 -m venv .venv
source .venv/bin/activate
python -c "import sys; print(sys.prefix != sys.base_prefix)"
deactivate
python3 -c "import sys; print(sys.prefix != sys.base_prefix)"
```
:::

```text
True
False
```

PowerShell에서 실행 정책 오류가 나면 먼저 `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`를 실행합니다.
::::

### 문제 2 ⭐ 설치하고 위치 확인하기

문제 1의 가상 환경을 활성화하고 `requests`를 설치한 뒤, `pip show requests`의 `Location`이 `.venv` 안인지 확인하세요. 그리고 `check_requests.py`를 실행해 버전을 출력합니다.

::: details 정답 보기
```powershell
.venv\Scripts\Activate.ps1
python -m pip install requests
python -m pip show requests
python check_requests.py
```

`pip show`의 `Location`이 `...\venv-test\.venv\Lib\site-packages`로 나오면 됩니다. `check_requests.py`의 출력은 이 위키에서 실행했을 때 다음과 같았습니다(버전은 설치 시점에 따라 다름).

```text
requests 2.34.2
가상 환경 안인가요? True
```
:::

### 문제 3 ⭐⭐ 환경 재현하기

문제 2의 가상 환경에서 `requirements.txt`를 만들고, 다른 폴더(`venv-test2`)에 새 가상 환경을 만들어 그 파일로 설치하세요. 두 환경의 `pip freeze` 결과가 같은지 비교합니다.

::: details 정답 보기
```powershell
# venv-test에서 (활성화된 상태)
python -m pip freeze > requirements.txt
deactivate

mkdir ..\venv-test2
copy requirements.txt ..\venv-test2\
cd ..\venv-test2
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m pip freeze
```

두 번째 환경의 `pip freeze` 결과가 `requirements.txt`의 내용과 같으면 성공입니다. 이 위키에서 실행했을 때는 다음 다섯 줄이 같게 나왔습니다.

```text
certifi==2026.11.20
charset-normalizer==3.5.3
idna==3.20
requests==2.34.2
urllib3==2.8.0
```
:::

### 문제 4 ⭐⭐ 어느 파이썬인지 진단하기

동료가 "requests를 설치했는데 `ModuleNotFoundError`가 나요"라고 합니다. 원인을 찾기 위해 동료에게 실행해 달라고 할 명령 두세 개와, 결과를 보고 판단할 기준을 적어 보세요.

::: details 정답 보기
```powershell
python -c "import sys; print(sys.executable)"
python -m pip --version
python -m pip show requests
```

- 첫 줄: 지금 실행하는 파이썬의 위치. 프로젝트의 `.venv\Scripts\python.exe`가 아니라면 가상 환경이 활성화되지 않은 것입니다.
- 둘째 줄: 이 파이썬에 딸린 pip의 위치. 첫 줄과 같은 환경이어야 합니다.
- 셋째 줄: `WARNING: Package(s) not found: requests`가 나오면 **이 파이썬에는** 설치되지 않은 것입니다. 다른 곳에 설치했다는 뜻이므로, 올바른 환경을 활성화한 뒤 `python -m pip install requests`로 다시 설치합니다.

VS Code에서 실행했다면 오른쪽 아래(또는 명령 팔레트의 "Python: Select Interpreter")에 표시된 인터프리터도 확인합니다.
:::

### 문제 5 ⭐⭐⭐ 직접 쓴 requirements.txt

카페 보고서 프로젝트가 `requests`(2.30 이상 3 미만)와 `openpyxl`(3.1 이상)을 직접 쓴다고 할 때, 주석이 달린 `requirements.txt`를 손으로 작성하고, `pip freeze` 결과와 비교해 각각의 장단점을 한 줄씩 적어 보세요.

::: details 정답 보기
```text
# requirements.txt — 한빛 카페 보고서 프로젝트가 직접 쓰는 패키지
requests>=2.30,<3    # 웹 API 호출
openpyxl>=3.1        # 엑셀 보고서 작성
```

- 손으로 쓴 목록: 무엇을 왜 쓰는지 한눈에 보이고 관리하기 쉽지만, 설치하는 날짜에 따라 의존성 버전이 달라질 수 있습니다.
- `pip freeze` 목록: 모든 패키지의 버전이 고정되어 어디서나 똑같이 재현되지만, 의존성까지 모두 섞여 있어 읽기 어렵고 직접 쓰는 패키지를 구별하기 어렵습니다.

(이 문제는 파일 작성과 비교가 목적이라 설치 출력은 싣지 않았습니다. 두 장점을 함께 얻는 방법은 다음 레슨의 `uv`와 잠금 파일입니다.)
:::

## 확인 퀴즈

**1.** 가상 환경을 쓰는 가장 큰 이유는 무엇인가요?

::: details 정답
프로젝트마다 필요한 패키지와 버전을 따로 설치해서 서로 충돌하지 않게 하고, 필요한 패키지 목록을 정확히 관리 · 재현하기 위해서입니다.
:::

**2.** Windows PowerShell, CMD, macOS · 리눅스에서 `.venv`를 활성화하는 명령은 각각 무엇인가요?

::: details 정답
PowerShell은 `.venv\Scripts\Activate.ps1`, CMD는 `.venv\Scripts\activate.bat`, macOS · 리눅스는 `source .venv/bin/activate`입니다. 비활성화는 모두 `deactivate`입니다.
:::

**3.** PowerShell에서 `running scripts is disabled on this system` 오류가 났습니다. 원인과, 영향 범위가 가장 작은 해결책은?

::: details 정답
PowerShell 실행 정책이 `.ps1` 스크립트 실행을 막고 있기 때문입니다. `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`로 지금 창에서만 허용하거나, CMD의 `activate.bat` 또는 `.venv\Scripts\python.exe` 직접 실행으로 우회합니다.
:::

**4.** `pip install` 대신 `python -m pip install`을 권하는 이유는?

::: details 정답
지금 실행한 그 `python`에 설치된다는 것이 분명해서, 파이썬이 여러 개 있는 PC에서 엉뚱한 곳에 설치하는 실수를 줄여 주기 때문입니다.
:::

**5.** 프로젝트를 git에 올릴 때 `.venv`와 `requirements.txt` 중 무엇을 올리나요?

::: details 정답
`requirements.txt`만 올립니다. `.venv`는 만든 위치의 경로에 묶여 있어 다른 PC에서 동작하지 않으므로, 각자 `requirements.txt`로 다시 만듭니다.
:::

## 정리

- 외부 패키지는 PyPI에서 `python -m pip install 이름`으로 설치하고, 항상 **프로젝트별 가상 환경** 안에 설치합니다.
- `python -m venv .venv`로 만들고, PowerShell `.venv\Scripts\Activate.ps1` · CMD `activate.bat` · macOS/리눅스 `source .venv/bin/activate`로 활성화, `deactivate`로 끕니다.
- PowerShell 실행 정책 오류는 `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`(이 창만) 또는 `-Scope CurrentUser RemoteSigned`로 해결하고, 회사 PC는 정책을 확인합니다.
- `pip list` · `show` · `uninstall`로 관리하고, 버전 조건은 따옴표로 감쌉니다.
- `pip freeze > requirements.txt`로 목록을 만들고 `pip install -r requirements.txt`로 재현합니다. `.venv`는 공유하지 않습니다.
- `ModuleNotFoundError`는 대개 "설치한 파이썬 ≠ 실행한 파이썬"이며, `sys.executable`과 `pip --version`으로 진단합니다.

## 다음 단계

venv + pip + requirements.txt는 모든 파이썬 환경에서 통하는 기본기입니다. 최근에는 이 일을 훨씬 빠르게, 한 도구로 처리하는 `uv`가 널리 쓰이고 있습니다. 파이썬 설치부터 가상 환경 · 패키지 · 잠금 파일까지 관리하는 법을 배웁니다. → [최신 도구: uv로 프로젝트 관리하기](./07-uv)
