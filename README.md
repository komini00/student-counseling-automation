# Student Counseling Reservation Automation

Google Apps Script 하나로 학생상담 예약 시스템을 자동 구축하는 도구입니다.

## 기능

- **Google Forms** 예약 폼 자동 생성 (이름, 학번, 전화번호, 학년, 상담주제, 희망슬롯)
- **중복 방지**: 예약된 슬롯은 폼 드롭다운에서 자동 제거
- **Google Sheets** 슬롯 마스터 자동 관리
- **Google Calendar** 상담 일정 자동 등록
- **SMS 알림**: 상담 당일 아침 8시 학생에게 자동 문자 발송 (Solapi API)
- **확인 이메일**: 예약 완료/중복 거절 시 학생에게 이메일 자동 발송

## 전체 흐름

```
교수: 설정 입력 → 스크립트 실행 → 학생에게 폼 링크 문자 발송
학생: 폼에서 상담 예약
자동: 슬롯 업데이트 + 확인 이메일 + 캘린더 등록 + 드롭다운 갱신
자동: 상담 당일 아침 8시 → 학생에게 알림 문자
```

## 설치 방법

### 1. Solapi 가입

- [solapi.com](https://solapi.com) 가입
- API Key / API Secret 발급
- 발신번호 등록

### 2. 슬롯 생성

`generate_slots.py`를 실행하여 상담 슬롯을 생성합니다.

```bash
python generate_slots.py
```

`config.json`에서 설정을 변경할 수 있습니다:

```json
{
  "professor_name": "홍길동",
  "department": "OO학과",
  "office_location": "온라인상담",
  "start_date": "2026-04-07",
  "end_date": "2026-04-30",
  "exclude_dates": ["2026-04-28"],
  "slot_minutes": 15,
  "schedule": {
    "mon": [14, 16],
    "tue": [13, 16],
    "wed": [15, 16],
    "thu": [15, 16]
  }
}
```

실행 결과:
- `counseling_form.gs` — Google Apps Script 코드 (설정 반영)
- `slots.txt` — 폼 드롭다운 선택지 목록

### 3. Google Apps Script 실행

1. [script.google.com](https://script.google.com) 접속
2. 새 프로젝트 생성
3. `counseling_form.gs` 내용 붙여넣기
4. **`SENDER_PHONE`**, **`SOLAPI_API_KEY`**, **`SOLAPI_API_SECRET`** 수정
5. `createCounselingForm` 실행 → 권한 승인
6. `installTriggers` 실행
7. `testSMS` 실행 → 본인 폰 문자 확인

### 4. 학생에게 안내 문자 발송

```bash
python send_sms.py --phones students.txt --url "https://forms.gle/xxxxx"
```

`students.txt`에 학생 전화번호를 한 줄에 하나씩 입력합니다.

## 파일 구조

```
├── README.md
├── config.json              # 상담 설정 (기간, 시간, 교수명 등)
├── generate_slots.py        # 슬롯 생성 + GAS 코드 생성
├── send_sms.py              # Solapi SMS 일괄 발송
├── counseling_form.gs       # Google Apps Script (생성됨)
└── slots.txt                # 폼 선택지 목록 (생성됨)
```

## 매 학기 재사용

`config.json`만 수정하고 다시 실행하면 됩니다:

1. 상담 기간/시간 변경
2. 제외일 업데이트 (공휴일 등)
3. `python generate_slots.py` 실행
4. script.google.com에서 새 코드로 실행
5. `python send_sms.py`로 학생에게 발송

## 기술 스택

- Google Apps Script (Forms, Sheets, Calendar, MailApp)
- Solapi SMS API (HMAC-SHA256 인증)
- Python 3.x (슬롯 생성, SMS 발송)

## 라이선스

MIT License
