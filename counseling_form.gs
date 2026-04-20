/**
 * Google Apps Script — 학생상담 예약 올인원 자동화
 *
 * 실행 순서:
 * 1. createCounselingForm  → 폼 + 시트 생성
 * 2. installTriggers       → 폼 제출 트리거 + 매일 아침 알림 트리거 설치
 * 3. testSMS               → 문자 발송 테스트
 */

// ========== 설정 ==========
var PROFESSOR_NAME = "홍길동";
var OFFICE_LOCATION = "온라인상담";
var SLOT_SHEET_NAME = "슬롯마스터";
var CALENDAR_NAME = "학생상담";

// Solapi SMS 설정 — 본인 정보로 변경
var SOLAPI_API_KEY = "YOUR_SOLAPI_API_KEY";
var SOLAPI_API_SECRET = "YOUR_SOLAPI_API_SECRET";
var SENDER_PHONE = "01012345678";

var ALL_SLOTS = [
  "S001 | 4/7(화) 13:00",
  "S002 | 4/7(화) 13:15",
  "S003 | 4/7(화) 13:30",
  "S004 | 4/7(화) 13:45",
  "S005 | 4/7(화) 14:00",
  "S006 | 4/7(화) 14:15",
  "S007 | 4/7(화) 14:30",
  "S008 | 4/7(화) 14:45",
  "S009 | 4/7(화) 15:00",
  "S010 | 4/7(화) 15:15",
  "S011 | 4/7(화) 15:30",
  "S012 | 4/8(수) 15:00",
  "S013 | 4/8(수) 15:15",
  "S014 | 4/8(수) 15:30",
  "S015 | 4/9(목) 15:00",
  "S016 | 4/9(목) 15:15",
  "S017 | 4/9(목) 15:30",
  "S018 | 4/13(월) 14:00",
  "S019 | 4/13(월) 14:15",
  "S020 | 4/13(월) 14:30",
  "S021 | 4/13(월) 14:45",
  "S022 | 4/13(월) 15:00",
  "S023 | 4/13(월) 15:15",
  "S024 | 4/13(월) 15:30",
  "S025 | 4/14(화) 13:00",
  "S026 | 4/14(화) 13:15",
  "S027 | 4/14(화) 13:30",
  "S028 | 4/14(화) 13:45",
  "S029 | 4/14(화) 14:00",
  "S030 | 4/14(화) 14:15",
  "S031 | 4/14(화) 14:30",
  "S032 | 4/14(화) 14:45",
  "S033 | 4/14(화) 15:00",
  "S034 | 4/14(화) 15:15",
  "S035 | 4/14(화) 15:30",
  "S036 | 4/15(수) 15:00",
  "S037 | 4/15(수) 15:15",
  "S038 | 4/15(수) 15:30",
  "S039 | 4/16(목) 15:00",
  "S040 | 4/16(목) 15:15",
  "S041 | 4/16(목) 15:30",
  "S042 | 4/20(월) 14:00",
  "S043 | 4/20(월) 14:15",
  "S044 | 4/20(월) 14:30",
  "S045 | 4/20(월) 14:45",
  "S046 | 4/20(월) 15:00",
  "S047 | 4/20(월) 15:15",
  "S048 | 4/20(월) 15:30",
  "S049 | 4/21(화) 13:00",
  "S050 | 4/21(화) 13:15",
  "S051 | 4/21(화) 13:30",
  "S052 | 4/21(화) 13:45",
  "S053 | 4/21(화) 14:00",
  "S054 | 4/21(화) 14:15",
  "S055 | 4/21(화) 14:30",
  "S056 | 4/21(화) 14:45",
  "S057 | 4/21(화) 15:00",
  "S058 | 4/21(화) 15:15",
  "S059 | 4/21(화) 15:30",
  "S060 | 4/22(수) 15:00",
  "S061 | 4/22(수) 15:15",
  "S062 | 4/22(수) 15:30",
  "S063 | 4/23(목) 15:00",
  "S064 | 4/23(목) 15:15",
  "S065 | 4/23(목) 15:30",
  "S066 | 4/27(월) 14:00",
  "S067 | 4/27(월) 14:15",
  "S068 | 4/27(월) 14:30",
  "S069 | 4/27(월) 14:45",
  "S070 | 4/27(월) 15:00",
  "S071 | 4/27(월) 15:15",
  "S072 | 4/27(월) 15:30",
  "S073 | 4/29(수) 15:00",
  "S074 | 4/29(수) 15:15",
  "S075 | 4/29(수) 15:30",
  "S076 | 4/30(목) 15:00",
  "S077 | 4/30(목) 15:15",
  "S078 | 4/30(목) 15:30"
];
// ============================


function createCounselingForm() {
  var form = FormApp.create(PROFESSOR_NAME + " 교수 학생상담 예약");
  form.setDescription(
    "상담 예약 신청서입니다.\n\n" +
    "1인 1슬롯만 신청 가능합니다.\n" +
    "이미 예약된 슬롯은 자동으로 목록에서 사라집니다.\n\n" +
    "상담 방식: " + OFFICE_LOCATION + "\n" +
    "상담 시간: 15분\n\n" +
    "문의: " + PROFESSOR_NAME + " 교수"
  );
  form.setLimitOneResponsePerUser(true);
  form.setCollectEmail(true);

  form.addTextItem().setTitle("이름").setRequired(true);
  form.addTextItem().setTitle("학번").setRequired(true).setHelpText("예: 20241234");
  form.addTextItem().setTitle("전화번호").setRequired(true).setHelpText("예: 010-1234-5678");

  var gradeItem = form.addListItem().setTitle("학년").setRequired(true);
  gradeItem.setChoices([
    gradeItem.createChoice("1학년"),
    gradeItem.createChoice("2학년"),
    gradeItem.createChoice("3학년"),
    gradeItem.createChoice("4학년")
  ]);

  var topicItem = form.addCheckboxItem().setTitle("상담 주제 (복수 선택 가능)").setRequired(true);
  topicItem.setChoices([
    topicItem.createChoice("학업 (수업, 성적, 학습방법)"),
    topicItem.createChoice("진로/취업 (직무 탐색, 자격증, 취업 준비)"),
    topicItem.createChoice("대학원 진학"),
    topicItem.createChoice("휴학/복학/전과"),
    topicItem.createChoice("교환학생/해외연수"),
    topicItem.createChoice("대인관계 (친구, 선후배)"),
    topicItem.createChoice("경제적 어려움 (장학금, 학비)"),
    topicItem.createChoice("심리/정서 (스트레스, 불안, 우울)"),
    topicItem.createChoice("기타")
  ]);

  var slotItem = form.addListItem()
    .setTitle("희망 상담 슬롯")
    .setRequired(true)
    .setHelpText("날짜와 시간을 선택하세요 (15분 단위)");
  var choices = [];
  for (var i = 0; i < ALL_SLOTS.length; i++) {
    choices.push(slotItem.createChoice(ALL_SLOTS[i]));
  }
  slotItem.setChoices(choices);

  form.addParagraphTextItem()
    .setTitle("하고 싶은 말 (선택)")
    .setRequired(false)
    .setHelpText("상담에서 이야기하고 싶은 내용을 자유롭게 적어주세요");

  var ss = SpreadsheetApp.create("상담예약_응답시트");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  var masterSheet = ss.insertSheet(SLOT_SHEET_NAME);
  var headers = ["날짜", "요일", "시간", "슬롯ID", "학생이름", "학번", "전화번호", "상태"];
  masterSheet.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight("bold").setBackground("#4472C4").setFontColor("white");

  var slotData = [];
  for (var i = 0; i < ALL_SLOTS.length; i++) {
    var parts = ALL_SLOTS[i].split(" | ");
    var slotId = parts[0].trim();
    var dateMatch = parts[1].trim().match(/(\d+)\/(\d+)\((.)\)\s+(\d+:\d+)/);
    if (dateMatch) {
      var dateStr = "2026-" + ("0" + dateMatch[1]).slice(-2) + "-" + ("0" + dateMatch[2]).slice(-2);
      slotData.push([dateStr, dateMatch[3], dateMatch[4], slotId, "", "", "", "예약가능"]);
    }
  }
  if (slotData.length > 0) {
    masterSheet.getRange(2, 1, slotData.length, 8).setValues(slotData);
    masterSheet.getRange(2, 8, slotData.length, 1).setBackground("#E2EFDA");
  }
  masterSheet.setColumnWidth(1, 110);
  masterSheet.setColumnWidth(5, 100);
  masterSheet.setColumnWidth(6, 110);
  masterSheet.setColumnWidth(7, 130);

  PropertiesService.getScriptProperties().setProperty("FORM_ID", form.getId());
  PropertiesService.getScriptProperties().setProperty("SHEET_ID", ss.getId());

  Logger.log("========================================");
  Logger.log("생성 완료!");
  Logger.log("폼 편집: " + form.getEditUrl());
  Logger.log("폼 URL (학생 배포): " + form.getPublishedUrl());
  Logger.log("시트 URL: " + ss.getUrl());
  Logger.log("========================================");
  Logger.log("다음: installTriggers 함수를 실행하세요");
}


function installTriggers() {
  var formId = PropertiesService.getScriptProperties().getProperty("FORM_ID");
  if (!formId) { Logger.log("ERROR: 먼저 createCounselingForm을 실행하세요"); return; }

  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) { ScriptApp.deleteTrigger(triggers[i]); }

  ScriptApp.newTrigger("onFormSubmit").forForm(formId).onFormSubmit().create();
  ScriptApp.newTrigger("sendMorningReminder").timeBased().everyDays(1).atHour(8).nearMinute(0).create();

  Logger.log("트리거 설치 완료!");
}


function onFormSubmit(e) {
  var sheetId = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  var formId = PropertiesService.getScriptProperties().getProperty("FORM_ID");
  var ss = SpreadsheetApp.openById(sheetId);
  var master = ss.getSheetByName(SLOT_SHEET_NAME);

  var responses = e.response.getItemResponses();
  var name = responses[0].getResponse();
  var studentId = responses[1].getResponse();
  var phone = responses[2].getResponse();
  var grade = responses[3].getResponse();
  var topics = responses[4].getResponse();
  var selectedSlot = responses[5].getResponse();
  var freeText = responses.length > 6 ? responses[6].getResponse() : "";

  var slotId = selectedSlot.split(" | ")[0].trim();
  var data = master.getDataRange().getValues();
  var targetRow = -1, alreadyBooked = false, slotDate = "", slotTime = "";

  for (var i = 1; i < data.length; i++) {
    if (data[i][3] === slotId) {
      targetRow = i + 1;
      slotDate = data[i][0];
      slotTime = data[i][2];
      if (data[i][7] === "예약됨") alreadyBooked = true;
      break;
    }
  }
  if (targetRow === -1) return;

  var responseSheet = ss.getSheets()[0];
  var lastRow = responseSheet.getLastRow();
  var lastCol = responseSheet.getLastColumn();
  if (responseSheet.getRange(1, lastCol).getValue() !== "처리상태") {
    responseSheet.getRange(1, lastCol + 1).setValue("처리상태");
    lastCol = lastCol + 1;
  }

  if (alreadyBooked) {
    responseSheet.getRange(lastRow, lastCol).setValue("중복_거절").setBackground("#FF6B6B").setFontColor("white");
    var email = e.response.getRespondentEmail();
    if (email) {
      MailApp.sendEmail({
        to: email,
        subject: "[상담예약] 선택하신 슬롯이 이미 예약되었습니다",
        body: name + "님,\n\n선택하신 " + selectedSlot + " 슬롯은 이미 예약되었습니다.\n다른 시간으로 다시 신청해주세요.\n\n" + PROFESSOR_NAME + " 교수 드림"
      });
    }
  } else {
    master.getRange(targetRow, 5).setValue(name);
    master.getRange(targetRow, 6).setValue(studentId);
    master.getRange(targetRow, 7).setValue(phone);
    master.getRange(targetRow, 8).setValue("예약됨").setBackground("#FFC000");
    responseSheet.getRange(lastRow, lastCol).setValue("예약완료").setBackground("#70AD47").setFontColor("white");

    var email = e.response.getRespondentEmail();
    if (email) {
      MailApp.sendEmail({
        to: email,
        subject: "[상담예약 확인] " + selectedSlot,
        body: name + "님,\n\n상담 예약이 확인되었습니다.\n\n일시: " + selectedSlot.split(" | ")[1] + "\n방식: " + OFFICE_LOCATION + "\n시간: 15분\n\n당일 아침에 알림 문자를 보내드리겠습니다.\n\n" + PROFESSOR_NAME + " 교수 드림"
      });
    }

    var topicStr = Array.isArray(topics) ? topics.join(", ") : topics;
    createCalendarEvent(name, studentId, phone, slotDate, slotTime, grade, topicStr, freeText);
  }

  updateFormChoices(formId, master);
}


function createCalendarEvent(name, studentId, phone, dateStr, timeStr, grade, topicStr, freeText) {
  var calendars = CalendarApp.getCalendarsByName(CALENDAR_NAME);
  var cal = calendars.length > 0 ? calendars[0] : CalendarApp.createCalendar(CALENDAR_NAME, {color: CalendarApp.Color.RED});

  var dateParts = dateStr.toString().split("-");
  var timeParts = timeStr.split(":");
  var startTime = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]), parseInt(timeParts[0]), parseInt(timeParts[1]));
  var endTime = new Date(startTime.getTime() + 15 * 60000);

  var description = "학번: " + studentId + "\n학년: " + grade + "\n연락처: " + phone + "\n상담 주제: " + topicStr;
  if (freeText) description += "\n하고 싶은 말: " + freeText;

  cal.createEvent("상담 - " + name, startTime, endTime, { description: description, location: OFFICE_LOCATION });
}


function sendMorningReminder() {
  var sheetId = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  var ss = SpreadsheetApp.openById(sheetId);
  var master = ss.getSheetByName(SLOT_SHEET_NAME);
  var data = master.getDataRange().getValues();
  var today = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd");

  var sentCount = 0;
  for (var i = 1; i < data.length; i++) {
    var rowDate = Utilities.formatDate(new Date(data[i][0]), "Asia/Seoul", "yyyy-MM-dd");
    if (rowDate === today && data[i][7] === "예약됨") {
      var phone = data[i][6].toString().replace(/-/g, "");
      var msg = "[학생상담 알림] " + data[i][4] + "님, 오늘 " + data[i][2] + " " + OFFICE_LOCATION + " 예정입니다. / " + PROFESSOR_NAME + " 교수";
      sendSolapi(phone, msg);
      sentCount++;
    }
  }
  Logger.log("오늘(" + today + ") " + sentCount + "건 SMS 발송");
}


function sendSolapi(to, text) {
  var date = new Date().toISOString();
  var salt = Utilities.getUuid();
  var signature = computeHmac(date + salt, SOLAPI_API_SECRET);

  var options = {
    method: "post",
    contentType: "application/json",
    headers: { "Authorization": "HMAC-SHA256 apiKey=" + SOLAPI_API_KEY + ", date=" + date + ", salt=" + salt + ", signature=" + signature },
    payload: JSON.stringify({ "message": { "to": to, "from": SENDER_PHONE, "text": text } }),
    muteHttpExceptions: true
  };

  var response = UrlFetchApp.fetch("https://api.solapi.com/messages/v4/send", options);
  Logger.log("Solapi: " + response.getContentText());
}


function computeHmac(message, secret) {
  return Utilities.computeHmacSha256Signature(message, secret).map(function(b) {
    return ("0" + (b & 0xFF).toString(16)).slice(-2);
  }).join("");
}


function updateFormChoices(formId, master) {
  var form = FormApp.openById(formId);
  var items = form.getItems();
  var slotItem = null;
  for (var i = 0; i < items.length; i++) {
    if (items[i].getTitle() === "희망 상담 슬롯") { slotItem = items[i].asListItem(); break; }
  }
  if (!slotItem) return;

  var data = master.getDataRange().getValues();
  var availableChoices = [];
  for (var i = 1; i < data.length; i++) {
    if (data[i][7] === "예약가능") {
      var slotId = data[i][3];
      for (var j = 0; j < ALL_SLOTS.length; j++) {
        if (ALL_SLOTS[j].indexOf(slotId) === 0) { availableChoices.push(slotItem.createChoice(ALL_SLOTS[j])); break; }
      }
    }
  }

  if (availableChoices.length > 0) slotItem.setChoices(availableChoices);
  else slotItem.setChoices([slotItem.createChoice("모든 슬롯이 예약되었습니다")]);
}


function testSMS() {
  sendSolapi(SENDER_PHONE, "[테스트] 상담 알림 문자가 정상 발송됩니다.");
  Logger.log("테스트 문자 발송 완료");
}

function refreshFormChoices() {
  var formId = PropertiesService.getScriptProperties().getProperty("FORM_ID");
  var sheetId = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  var ss = SpreadsheetApp.openById(sheetId);
  var master = ss.getSheetByName(SLOT_SHEET_NAME);
  updateFormChoices(formId, master);
  Logger.log("폼 선택지 새로고침 완료");
}
