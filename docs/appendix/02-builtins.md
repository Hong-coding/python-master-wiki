---
title: 내장 함수 표
---

# 내장 함수 표

**내장 함수**(built-in function)는 `import` 없이 바로 쓸 수 있는 함수입니다. 이 표는 Python 3.13.3에서 아래 코드로 `builtins` 모듈의 목록을 직접 뽑아 정리했습니다.

```python
# list_builtins.py
import builtins

names = [n for n in dir(builtins) if not n.startswith("_")]
funcs = [
    n for n in names
    if callable(getattr(builtins, n))
    and not (isinstance(getattr(builtins, n), type) and issubclass(getattr(builtins, n), BaseException))
]
print(len(names), len(funcs))
print(" ".join(funcs))
```

```text
151 75
abs aiter all anext any ascii bin bool breakpoint bytearray bytes callable chr classmethod compile complex copyright credits delattr dict dir divmod enumerate eval exec exit filter float format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len license list locals map max memoryview min next object oct open ord pow print property quit range repr reversed round set setattr slice sorted staticmethod str sum super tuple type vars zip
```

- `builtins`에는 이름이 151개 있고, 그중 예외 클래스(`ValueError` 등)와 상수(`True`, `None` 등)를 뺀 호출 가능한 것이 75개입니다.
- 공식 문서 "Built-in Functions" 표에는 이 75개 중 70개(`help` 포함)와 밑줄로 시작해 위 목록에서 빠진 `__import__`를 더해 **71개**가 실려 있습니다. 나머지 `copyright`, `credits`, `exit`, `license`, `quit` 5개는 파이썬이 시작할 때 `site` 모듈이 대화형 사용을 위해 넣어 주는 것입니다(맨 아래 표).
- `int`, `str`, `list`처럼 사실은 **클래스**(타입)인 것도 함수처럼 불러 쓰므로 공식 문서와 같이 이 표에 함께 넣었습니다.

표의 "예 → 결과"는 실제 실행 결과입니다. 집합처럼 순서가 없는 결과와 `id()`·메모리 주소는 실행할 때마다 달라질 수 있습니다.

## 숫자 · 수학

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `abs(x)` | 절댓값. 복소수는 크기 | `abs(-4500)` → `4500`, `abs(3+4j)` → `5.0` |
| `divmod(a, b)` | 몫과 나머지를 튜플로 | `divmod(17, 5)` → `(3, 2)`, `divmod(-7, 2)` → `(-4, 1)` |
| `max(...)` | 가장 큰 값. `key`, `default` 지정 가능 | `max([3, 9, 2])` → `9`, `max(['라테', '모카'], key=len)` → `'라테'` |
| `min(...)` | 가장 작은 값. 빈 것은 `default` 필요 | `min(3, 9, 2)` → `2`, `min([], default=0)` → `0` |
| `pow(base, exp, mod=None)` | 거듭제곱. `mod`를 주면 나머지까지(빠름) | `pow(2, 10)` → `1024`, `pow(2, 10, 1000)` → `24`, `pow(3, -1, 7)` → `5` |
| `round(x, n=None)` | 반올림. **0.5는 짝수 쪽으로**(은행가 반올림) | `round(2.5)` → `2`, `round(-2.5)` → `-2`, `round(3.14159, 2)` → `3.14`, `round(1234, -2)` → `1200` |
| `sum(iterable, start=0)` | 합계 | `sum([1, 2, 3], 10)` → `16`, `sum([0.1]*3)` → `0.30000000000000004` |

`round()`가 "사사오입"이 아니라는 점, 실수 합계에 오차가 생긴다는 점에 주의하세요. 돈 계산은 정수(원 단위)나 `decimal` 모듈을 씁니다.

## 형 변환 · 값 만들기

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `bool(x)` | 참/거짓으로. 빈 값·0·`None`은 `False` | `bool('')` → `False`, `bool('0')` → `True` |
| `int(x, base=10)` | 정수로. 실수는 **버림**, 문자열은 진법 지정 가능 | `int('42')` → `42`, `int('ff', 16)` → `255`, `int(True)` → `1` |
| `float(x)` | 실수로 | `float('3.5')` → `3.5`, `float('inf')` → `inf` |
| `complex(re, im)` | 복소수 | `complex(1, 2)` → `(1+2j)` |
| `str(x)` | 사람이 읽는 문자열로 | `str(4500)` → `'4500'`, `str(b'ab')` → `"b'ab'"` |
| `repr(x)` | 개발자용 표현(따옴표 포함) | `repr('a')` → `"'a'"` |
| `ascii(x)` | `repr`와 같되 ASCII 밖 글자는 이스케이프 | `ascii('café')` → `"'caf\xe9'"` |
| `format(x, spec)` | 서식 지정. f-string의 `:` 뒤와 같은 규칙 | `format(1234567, ',')` → `'1,234,567'`, `format(0.5, '.0%')` → `'50%'` |
| `bin(x)` | 2진 문자열 | `bin(10)` → `'0b1010'` |
| `oct(x)` | 8진 문자열 | `oct(8)` → `'0o10'` |
| `hex(x)` | 16진 문자열 | `hex(255)` → `'0xff'` |
| `chr(i)` | 유니코드 번호 → 글자 | `chr(44032)` → `'가'` |
| `ord(c)` | 글자 → 유니코드 번호 | `ord('A')` → `65`, `ord('가')` → `44032` |
| `bytes(...)` | 바뀌지 않는 바이트열 | `bytes([65, 66])` → `b'AB'`, `bytes('카페', 'utf-8')` → `b'\xec\xb9\xb4\xed\x8e\x98'` |
| `bytearray(...)` | 바뀔 수 있는 바이트열 | `bytearray(b'ab')` → `bytearray(b'ab')`, `bytearray(3)` → `bytearray(b'\x00\x00\x00')` |
| `memoryview(obj)` | 바이트 데이터를 복사 없이 들여다보는 창 | `memoryview(b'abc')[0]` → `97` |

## 자료구조 만들기

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `list(iterable)` | 리스트 | `list('abc')` → `['a', 'b', 'c']` |
| `tuple(iterable)` | 튜플 | `tuple([1, 2])` → `(1, 2)` |
| `dict(...)` | 딕셔너리 | `dict(a=1, b=2)` → `{'a': 1, 'b': 2}` |
| `set(iterable)` | 집합(중복 제거, 순서 없음) | `set('hello')` → `{'h', 'o', 'l', 'e'}`(순서는 실행마다 다름) |
| `frozenset(iterable)` | 바뀌지 않는 집합(딕셔너리 키로 쓸 수 있음) | `frozenset([1, 1, 2])` → `frozenset({1, 2})` |
| `range(start, stop, step)` | 정수 범위(필요할 때 하나씩 만듦) | `list(range(0, 10, 3))` → `[0, 3, 6, 9]` |
| `slice(start, stop, step)` | 슬라이스 객체. `s[1:4]`와 같음 | `'abcdef'[slice(1, 4)]` → `'bcd'` |

## 반복 · 시퀀스 다루기

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `len(s)` | 길이(원소 수, 글자 수) | `len('한빛 카페')` → `5` |
| `enumerate(it, start=0)` | `(번호, 값)` 쌍 | `list(enumerate('ab', 1))` → `[(1, 'a'), (2, 'b')]` |
| `zip(*its, strict=False)` | 같은 위치끼리 묶기. `strict`는 3.10+ | `list(zip('ab', [1, 2]))` → `[('a', 1), ('b', 2)]` |
| `map(func, *its)` | 각 원소에 함수 적용 | `list(map(int, ['1', '2']))` → `[1, 2]`, `list(map(pow, [2, 3], [2, 2]))` → `[4, 9]` |
| `filter(func, it)` | 조건이 참인 것만. `None`이면 참인 값만 | `list(filter(None, [0, 1, '', 'a']))` → `[1, 'a']` |
| `sorted(it, key=None, reverse=False)` | 정렬한 **새 리스트** | `sorted([3, 1, 2], reverse=True)` → `[3, 2, 1]` |
| `reversed(seq)` | 거꾸로 순회하는 이터레이터 | `list(reversed([1, 2, 3]))` → `[3, 2, 1]` |
| `all(it)` | 모두 참이면 `True`(빈 것도 `True`) | `all([1, 2, 0])` → `False` |
| `any(it)` | 하나라도 참이면 `True` | `any([0, '', 3])` → `True` |
| `iter(obj)` | 이터레이터 얻기 | `type(iter([1])).__name__` → `'list_iterator'` |
| `next(it, default)` | 다음 값. 끝나면 `default` 또는 `StopIteration` | `next(iter([7, 8]))` → `7`, `next(filter(str.isdigit, ['a', '7']))` → `'7'` |
| `aiter(obj)` | 비동기 이터레이터 얻기(3.10+) | `async for`에서 쓰는 객체용 |
| `anext(it)` | 비동기 이터레이터의 다음 값(3.10+, `await` 필요) | 비동기 제너레이터에서 `await anext(aiter(gen()))` → 첫 값 |

## 객체 · 타입 · 속성

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `type(obj)` | 타입 확인(인수 셋이면 새 클래스 생성) | `type(3.0)` → `<class 'float'>` |
| `isinstance(obj, cls)` | 그 타입(또는 자식)인가. 튜플로 여러 개 | `isinstance(3, (int, float))` → `True` |
| `issubclass(cls, base)` | 그 클래스의 자식인가 | `issubclass(bool, int)` → `True` |
| `callable(obj)` | 함수처럼 부를 수 있나 | `callable(print)` → `True`, `callable(3)` → `False` |
| `id(obj)` | 객체 고유 번호(실행마다 다름) | `id(None) == id(None)` → `True` |
| `hash(obj)` | 해시값. 바뀌는 객체는 `TypeError` | `hash(1)` → `1` |
| `dir(obj)` | 속성·메서드 이름 목록 | `dir([])[:3]` → `['__add__', '__class__', '__class_getitem__']` |
| `vars(obj)` | 객체의 속성 딕셔너리(`__dict__`) | `vars(type('T', (), {'x': 1}))['x']` → `1` |
| `getattr(obj, name, default)` | 이름(문자열)으로 속성 읽기 | `getattr('abc', 'upper')()` → `'ABC'`, 없는 속성은 `default` |
| `setattr(obj, name, value)` | 이름으로 속성 쓰기 | `setattr(c, 'price', 5000)` 후 `c.price` → `5000` |
| `hasattr(obj, name)` | 속성이 있나 | `hasattr([], 'append')` → `True` |
| `delattr(obj, name)` | 이름으로 속성 지우기 | `delattr(c, 'price')` 후 `hasattr(c, 'price')` → `False` |
| `object()` | 모든 클래스의 조상. 고유한 표식 값으로 쓰기도 함 | `object()` → `<object object at 0x...>`(주소는 실행마다 다름) |
| `property(...)` | 메서드를 속성처럼 쓰게 함(주로 `@property`) | `type(property())` → `<class 'property'>` |
| `classmethod(func)` | 클래스 메서드로 만듦(주로 `@classmethod`) | 첫 인수로 클래스(`cls`)를 받음 |
| `staticmethod(func)` | 정적 메서드로 만듦(주로 `@staticmethod`) | `self`·`cls` 없이 동작 |
| `super()` | 부모 클래스의 메서드 호출 | `super().__init__(name, price)` |

## 입출력

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `print(*values, sep=' ', end='\n', file=None)` | 화면(또는 파일)에 출력 | `print('a', 'b', sep='-', end='!\n')` → `a-b!` |
| `input(prompt='')` | 한 줄 입력. **언제나 문자열** | `qty = int(input('수량: '))` |
| `open(file, mode='r', encoding=None, ...)` | 파일 열기. 텍스트 파일은 `encoding='utf-8'` 명시 권장 | `with open('a.txt', encoding='utf-8') as f:` |

## 코드 실행 · 이름 공간 · 기타

| 함수 | 설명 | 예 → 결과 |
|---|---|---|
| `eval(expr)` | 문자열 **식**을 실행해 값 반환 | `eval('1 + 2')` → `3` |
| `exec(code)` | 문자열 **문장**을 실행(반환값 없음) | `exec('y = 10')` 후 `y` → `10` |
| `compile(src, name, mode)` | 소스를 코드 객체로 컴파일 | `eval(compile('x * 2', '<string>', 'eval'))`(x=21) → `42` |
| `globals()` | 모듈 전역 이름 딕셔너리 | `'x' in globals()` → `True` |
| `locals()` | 현재 지역 이름 딕셔너리 | 함수 안에서 `locals()` → `{'y': 1}` |
| `breakpoint()` | 그 자리에서 디버거(pdb) 시작 | [디버깅](../part9-tools/04-debugging) 참고 |
| `help(obj)` | 도움말 보기 | `help(str.split)` |
| `__import__(name)` | `import` 문이 내부에서 쓰는 함수. 직접 쓸 일은 드묾(`importlib.import_module` 권장) | `__import__('math').pi` → `3.141592653589793` |

::: danger eval과 exec는 외부 입력에 쓰지 마세요
`eval()`과 `exec()`는 문자열을 **파이썬 코드로 실행**합니다. 사용자 입력·파일·웹에서 받은 문자열을 넣으면 그 안의 어떤 코드든(파일 삭제 등) 실행될 수 있습니다. 숫자·리스트 같은 값만 읽고 싶다면 `ast.literal_eval()`이나 `json.loads()`를 쓰세요.
:::

## 대화형 사용을 위한 이름 (site 모듈)

파이썬을 시작할 때 `site` 모듈이 넣어 주는 것들입니다. 프로그램 코드에서는 쓰지 않습니다.

| 이름 | 설명 |
|---|---|
| `exit`, `quit` | REPL 종료. 3.13+ 새 REPL에서는 괄호 없이 `exit`만 쳐도 됨. 프로그램에서는 `sys.exit()`를 씁니다 |
| `copyright` | 저작권 문구 출력 |
| `credits` | 기여자 감사 문구 출력 |
| `license` | 파이썬 라이선스 전문 보기 |

## 버전에 따라 추가된 것

| 함수·인수 | 버전 |
|---|---|
| `breakpoint()` | 3.7+ |
| `aiter()`, `anext()` | 3.10+ |
| `zip(..., strict=True)` | 3.10+ |
| `min()`·`max()`의 `default` | 3.4+ |
| `sum()`의 `start` 키워드 | 3.8+ |
| `round()`가 `int`를 반환(인수 하나일 때) | 3.0+ |
| `frozendict` (내장 타입) | 3.15+ (이 위키는 3.13 기준이라 위 표에 없음) |
| `sentinel` (내장 타입) | 3.15+ (이 위키는 3.13 기준이라 위 표에 없음) |

3.15의 새 내장 타입은 [버전별 새 기능](../part11-master/04-version-features)을 보세요.
