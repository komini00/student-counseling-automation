"""
Solapi SMS 일괄 발송 스크립트

사용법:
    python send_sms.py --phones students.txt --url "https://forms.gle/xxxxx"
    python send_sms.py --phones students.txt --url "https://forms.gle/xxxxx" --test

옵션:
    --phones    학생 전화번호 파일 (한 줄에 하나)
    --url       Google Forms 단축 URL
    --test      본인 번호로만 테스트 발송
"""

import argparse
import hashlib
import hmac
import json
import time
import uuid
from datetime import datetime
from urllib import request as urllib_request


def load_config():
    with open("config.json", "r", encoding="utf-8") as f:
        return json.load(f)


def send_solapi(api_key, api_secret, sender, to, text):
    date = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%S.000Z")
    salt = str(uuid.uuid4())
    signature = hmac.new(
        api_secret.encode(), (date + salt).encode(), hashlib.sha256
    ).hexdigest()

    auth = f"HMAC-SHA256 apiKey={api_key}, date={date}, salt={salt}, signature={signature}"

    payload = json.dumps({"message": {"to": to, "from": sender, "text": text}}).encode()

    req = urllib_request.Request(
        "https://api.solapi.com/messages/v4/send",
        data=payload,
        headers={"Authorization": auth, "Content-Type": "application/json"},
        method="POST",
    )

    try:
        resp = urllib_request.urlopen(req)
        return True, json.loads(resp.read().decode())
    except Exception as e:
        error_body = e.read().decode() if hasattr(e, "read") else str(e)
        return False, error_body


def main():
    parser = argparse.ArgumentParser(description="학생상담 안내 SMS 발송")
    parser.add_argument("--phones", required=True, help="전화번호 파일 경로")
    parser.add_argument("--url", required=True, help="Google Forms URL")
    parser.add_argument("--test", action="store_true", help="본인 번호로만 테스트")
    args = parser.parse_args()

    config = load_config()
    api_key = config["solapi_api_key"]
    api_secret = config["solapi_api_secret"]
    sender = config["sender_phone"]
    prof = config["professor_name"]
    dept = config["department"]
    start = config["start_date"].split("-", 1)[1].replace("-", "/")
    end = config["end_date"].split("-", 1)[1].replace("-", "/")
    slot_min = config.get("slot_minutes", 15)
    location = config["office_location"]

    msg = (
        f"[{dept}]\n"
        f"안녕하세요, {prof} 교수입니다.\n\n"
        f"학생상담을 진행합니다.\n"
        f"아래 링크에서 희망 날짜/시간을 선택해주세요.\n\n"
        f"선착순 마감! 빈 슬롯이 채워지면 선택할 수 없으니 빨리 신청해주세요.\n\n"
        f"상담기간: {start}~{end}\n"
        f"{slot_min}분 {location}\n"
        f"신청링크: {args.url}"
    )

    with open(args.phones, "r") as f:
        phones = [line.strip() for line in f if line.strip()]

    if args.test:
        phones = [sender]
        print(f"테스트 모드: {sender}로만 발송")

    print(f"발송 대상: {len(phones)}명")
    print(f"문자 내용:\n{msg}\n")

    success, fail = 0, 0
    for phone in phones:
        ok, result = send_solapi(api_key, api_secret, sender, phone, msg)
        if ok:
            print(f"OK: {phone}")
            success += 1
        else:
            print(f"FAIL: {phone} - {result}")
            fail += 1
        time.sleep(0.3)

    print(f"\n완료: 성공 {success}명 / 실패 {fail}명")


if __name__ == "__main__":
    main()
