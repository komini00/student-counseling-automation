/**
 * 항공서비스이해 — 특화 기내서비스
 * 조별 학습 → 발표 → 크로스 퀴즈 수업용 구글 폼 생성 스크립트
 *
 * 사용법:
 *   1) https://script.google.com 에서 새 프로젝트 생성
 *   2) 이 파일 전체 내용을 코드 영역에 붙여넣기
 *   3) 상단에서 createLectureForm 함수 선택 후 ▶ 실행
 *   4) 처음 실행 시 권한 승인 요청 → 허용
 *   5) 실행 로그에서 폼 URL / 응답 시트 URL 확인
 *   6) 폼 URL을 학생들에게 공유 (QR코드: https://api.qrserver.com/v1/create-qr-code/?data=폼URL )
 */

const SUBJECT = "항공서비스이해";
const TOPIC = "특화 기내서비스의 의미와 발전방향";
const PROFESSOR = "고민환";

const GROUPS = [
  { no: 1, title: "특화 기내서비스의 정의", case: "다양한 명칭과 개념 정립" },
  { no: 2, title: "제주항공의 특화 기내서비스", case: "Jeju Air (LCC)" },
  { no: 3, title: "카타르항공 특화 서비스 개요 + PIL", case: "Qatar Airways (FSC)" },
  { no: 4, title: "영유아 동반 고객 응대 (Mother with Infant)", case: "Qatar - Infant" },
  { no: 5, title: "비동반 미성년자 응대 (UM)", case: "Qatar - UM" },
  { no: 6, title: "특화 기내서비스 발전방향", case: "Aim & Future Direction" },
];

function createLectureForm() {
  const formTitle = `${SUBJECT} | ${TOPIC} | 조별 학습`;
  const form = FormApp.create(formTitle);
  form.setDescription(
    `[${SUBJECT}] ${TOPIC}\n` +
    `담당: ${PROFESSOR} 교수\n\n` +
    "조별 발표를 듣고 본인의 학습 정리·퀴즈 답안·성찰을 제출하세요.\n" +
    "1회 제출, 수정 가능. 학교 계정으로 로그인 필요.");

  form.setCollectEmail(true);
  form.setLimitOneResponsePerUser(true);
  form.setAllowResponseEdits(true);
  form.setRequireLogin(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage(
    "제출 완료! 수업 후 30분 안에 수정 가능합니다.\n\n" +
    "수고하셨습니다. 감사합니다.");

  // ============ 섹션 0: 기본 정보 ============
  form.addPageBreakItem()
    .setTitle("0. 기본 정보")
    .setHelpText("본인 정보를 정확히 입력해주세요.");

  form.addTextItem()
    .setTitle("이름")
    .setRequired(true);

  form.addTextItem()
    .setTitle("학번")
    .setRequired(true);

  const groupChoices = GROUPS.map(g => `${g.no}조 — ${g.title}`);
  form.addListItem()
    .setTitle("본인 소속 조")
    .setChoiceValues(groupChoices)
    .setRequired(true);

  // ============ 섹션 1: 워크시트 C - 종합 비교표 ============
  form.addPageBreakItem()
    .setTitle("1. 워크시트 C — 종합 비교표")
    .setHelpText("각 조의 발표를 들으며 핵심 내용을 정리하세요. 본인 조도 작성합니다.");

  GROUPS.forEach(g => {
    form.addSectionHeaderItem()
      .setTitle(`${g.no}조 — ${g.title}`)
      .setHelpText(`담당 사례: ${g.case}`);

    form.addParagraphTextItem()
      .setTitle(`[${g.no}조] 핵심 정의 / 개요 (간단히 정리)`)
      .setRequired(g.no === 1 || g.no === 6); // 1조와 6조만 필수

    form.addParagraphTextItem()
      .setTitle(`[${g.no}조] 구체적 방법·사례 (3가지 이상)`)
      .setRequired(false);

    form.addTextItem()
      .setTitle(`[${g.no}조] 핵심 차이 한마디 (다른 조와 비교했을 때)`)
      .setRequired(false);
  });

  // ============ 섹션 2: 워크시트 D - 퀴즈 답안 ============
  form.addPageBreakItem()
    .setTitle("2. 워크시트 D — 크로스 퀴즈 답안")
    .setHelpText("각 조가 출제한 퀴즈에 답하세요. (본인 조 퀴즈는 빈칸 또는 '본인 조'로 표시)");

  GROUPS.forEach(g => {
    form.addParagraphTextItem()
      .setTitle(`${g.no}조 (${g.title})의 퀴즈 답안`)
      .setHelpText("퀴즈 문제와 본인의 답을 함께 적어주세요.")
      .setRequired(false);
  });

  // ============ 섹션 3: 워크시트 E - 마무리 성찰 ============
  form.addPageBreakItem()
    .setTitle("3. 워크시트 E — 마무리 성찰")
    .setHelpText("오늘 수업을 통한 본인의 생각을 정리하세요.");

  form.addParagraphTextItem()
    .setTitle("Q1. 오늘 배운 내용 중 가장 인상 깊었던 차이점은? 왜?")
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle("Q2. 본인이 항공사 사장이라면 어떤 특화 서비스를 도입하시겠습니까? 그 이유는?")
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle("Q3. 한국 항공사에 이러한 특화 서비스를 적용한다면 어떤 점을 강조해야 할까요? (한국 시장·문화 맥락)")
    .setRequired(true);

  form.addScaleItem()
    .setTitle("Q4. 오늘 수업의 만족도 (1: 매우 불만 ~ 5: 매우 만족)")
    .setBounds(1, 5)
    .setLabels("매우 불만", "매우 만족")
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle("Q5. (자유) 수업 개선 의견 / 교수자에게 한마디")
    .setRequired(false);

  // ============ 응답 시트 자동 연결 ============
  const sheet = SpreadsheetApp.create(`${formTitle} - 응답`);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  // 로그 출력
  Logger.log("===== 생성 완료 =====");
  Logger.log("폼 편집 URL: " + form.getEditUrl());
  Logger.log("폼 응답 URL: " + form.getPublishedUrl());
  Logger.log("폼 짧은 URL: " + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log("응답 시트 URL: " + sheet.getUrl());
  Logger.log("");
  Logger.log("학생 공유용 QR: https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
    encodeURIComponent(form.shortenFormUrl(form.getPublishedUrl())));

  return {
    editUrl: form.getEditUrl(),
    publishedUrl: form.getPublishedUrl(),
    sheetUrl: sheet.getUrl(),
  };
}
