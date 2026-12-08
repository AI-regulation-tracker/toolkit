(function () {
  "use strict";

  var OECD = window.LC_STAGES || [];
  var ISO = window.ISO_STAGES || [];
  var STAGES = OECD;
  var CATS = window.LC_CATEGORIES || {};
  var TOOLS = (window.LC_TOOLS || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var BY_ID = {};
  TOOLS.forEach(function (t) { BY_ID[t.id] = t; });
  var CAT_KEYS = Object.keys(CATS);
  var DIMS = window.TRUST_DIMS || [];
  var ISO_LAYERS = window.ISO_LAYERS || [];
  var STDS = window.ISO_STANDARDS || [];
  var LAYER_BY = {}; ISO_LAYERS.forEach(function (l) { LAYER_BY[l.id] = l; });
  var STD_BY = {}; STDS.forEach(function (x) { STD_BY[x.id] = x; });
  var ISO2OECD = { inception: ["plan"], design: ["data", "build"], vv: ["verify"], deployment: ["deploy"], operation: ["operate"], contval: ["operate"], reeval: ["operate"], retirement: ["operate"] };
  function stdStages(x) {
    if (state.lens === "iso") return x.stages;
    var out = []; x.stages.forEach(function (s) { (ISO2OECD[s] || []).forEach(function (o) { if (out.indexOf(o) < 0) out.push(o); }); }); return out;
  }
  var TMAP = window.TRUST_MAP || {};
  var DIM_BY = {}; DIMS.forEach(function (d) { DIM_BY[d.id] = d; });
  function dimsOf(x) { return TMAP[x.id] || []; }
  function dimChip(id, on) { var d = DIM_BY[id]; return '<a class="dchip' + (on ? " on" : "") + '" style="--c:' + d.color + '" href="#/trust/' + id + '">' + d.icon + " " + esc(L(d.name)) + "</a>"; }
  var ISO_ICON = { inception: "◎", design: "⚙", vv: "✓", deployment: "⇪", operation: "◉", contval: "↻", reeval: "⟲", retirement: "⏏" };
  var TYPES = ["oss", "framework", "method", "directory"];
  var TYPE_COLOR = { oss: "#0D9488", framework: "#2563EB", method: "#F59E0B", directory: "#7C3AED" };

  var T = {
    ko: {
      brand: "AI 라이프사이클 도구 트래커",
      navHome: "홈", navTools: "도구 목록", navMap: "규제 대응 지도", navTrust: "신뢰성 관점",
      trustTitle: "신뢰성 관점으로 찾기", trustSub: "영향평가, 위험관리, 편향, 안전성처럼 지금 필요한 신뢰성 과제에서 출발해 도구를 찾아보세요.",
      trustHead: "신뢰할 수 있는 AI의 핵심 과제", trustHeadSub: "과제를 고르면 의미, 관련 규제, 점검 질문, 쓸 수 있는 도구를 한 번에 보여 줍니다.",
      tWhat: "무엇인가", tRules: "관련 규제·기준", tQuestions: "스스로 점검할 질문", tWhere: "생애주기에서 어디에 쓰이나", tTools: "이 과제에 쓸 수 있는 도구",
      navIso: "ISO 지도", isoTitle: "AI 관련 ISO 표준 지도", isoSub: "AI·안전·윤리 관련 ISO/IEC 표준을 계층별로 정리하고, 생애주기 단계와 신뢰성 원칙에 연결했습니다. 행을 누르면 자세히 볼 수 있습니다.",
      isoLayer: "계층", isoPrinciple: "원칙", isoMatrix: "표준 × 생애주기", isoByPrinciple: "원칙별 관련 표준", isoStdNote: "표준과 단계·원칙의 연결은 이 사이트의 해석입니다. 표준 본문은 ISO에서 구매해야 하며, 여기에는 공개된 개요만 정리했습니다.",
      dev: "개발 중", pub: "발행", kindLbl: { IS: "국제표준", TS: "기술규격", TR: "기술보고서", PAS: "공개규격" }, stdCount: function (n) { return n + "개 표준"; },
      backIso: "← ISO 지도", relTools: "관련 도구", openIso: "ISO 페이지 열기 ↗", principles: "관련 원칙", layerLbl: "계층", statusLbl: "상태", kindTitle: "문서 유형",
      fDim: "신뢰성", dimsOfTool: "도움이 되는 신뢰성 과제", trustNote: "도구와 과제의 연결은 이 사이트의 분류입니다.",
      eyebrow: "신뢰할 수 있는 AI 도구", heroA: "AI 생애주기 단계마다", heroB: "쓸 수 있는 도구를 한눈에",
      lead: "기획부터 운영까지, 각 단계에서 위험관리·공정성·설명가능성·보안·모니터링에 쓸 수 있는 도구를 모았습니다. 각 도구가 어떤 규제 의무에 도움이 되는지도 함께 보여 줍니다.",
      ctaTools: "도구 둘러보기", ctaMap: "규제 대응 지도",
      stTools: "추적 중인 도구", stStages: "생애주기 단계", stCats: "도구 분야", stOss: "오픈소스",
      lifecycle: "AI 생애주기", lifecycleSub: "단계를 누르면 해당 단계에서 쓰는 도구를 보여 줍니다.",
      lifecycleSubIso: "ISO/IEC 5338의 8개 생애주기 단계로 본 도구입니다. 'AI' 표시는 AI 특화 단계입니다.",
      lensLbl: "보기 기준", lensOecd: "OECD 생애주기", processes: "관련 프로세스",
      isoNote: "AI 시스템 생애주기 프로세스에 관한 국제표준으로, ISO/IEC/IEEE 15288·12207을 바탕으로 AI 데이터 엔지니어링, 지식 획득, 지속적 확인 같은 AI 특화 프로세스를 더했습니다. 단계 이름은 ISO/IEC 22989의 생애주기 모델을 따릅니다.",
      isoMapNote: "ISO/IEC 5338 단계 배치는 이 사이트의 해석이며 표준이 정한 것이 아닙니다.",
      crosswalk: "OECD ↔ ISO/IEC 5338 대응표", crosswalkSub: "두 생애주기 모델의 단계 대응과 ISO/IEC 5338의 관련 프로세스. 대응 관계는 이 사이트의 해석입니다.", noOecd: "직접 대응 단계 없음",
      govern: "거버넌스는 전 단계에 걸쳐 적용됩니다:", tools: "개 도구",
      seeStage: "이 단계 도구 전체 보기 →",
      byCat: "분야별 도구", byCatSub: "각 분야가 주로 대응하는 규제 의무",
      helps: "대응 의무",
      allTitle: "도구 목록", allSub: "단계, 분야, 유형으로 걸러 보세요. 카드를 누르면 자세한 설명과 규제 대응 관계를 볼 수 있습니다.",
      search: "검색 (예: 편향, 워터마크, 레드티밍, SHAP)",
      fStage: "단계", fCat: "분야", fType: "유형", all: "전체",
      type: { oss: "오픈소스", framework: "프레임워크·표준", method: "문서화 방법론", directory: "목록·DB" },
      nTools: function (n) { return n + "개 도구"; }, empty: "조건에 맞는 도구가 없습니다.",
      back: "← 도구 목록", about: "소개", stagesUsed: "쓰이는 단계", duties: "도움이 되는 규제 의무",
      dutiesNote: "도구를 쓴다고 의무가 자동으로 충족되지는 않습니다. 의무 이행의 근거 자료를 만드는 데 도움이 됩니다.",
      details: "기본 정보", maintainer: "관리 주체", license: "라이선스", category: "분야", visit: "공식 페이지·저장소 열기 ↗",
      related: "같은 분야의 다른 도구",
      mapTitle: "규제 대응 지도", mapSub: "분야 × 생애주기 단계별 도구 배치와, 주요 규제 의무별로 쓸 수 있는 도구를 정리했습니다.",
      matrix: "분야 × 단계 매트릭스", dutyMap: "의무별 도구",
      sisterT: "AI 규제 트래커도 함께 보세요", sisterP: "EU, 한국, 미국 등 18개 AI 규제의 의무와 일정을 정리한 자매 사이트입니다.", sisterBtn: "규제 트래커 열기 →",
      sister: "자매 사이트: AI 규제 트래커 ↗",
      footer: "도구 정보는 각 공식 페이지를 바탕으로 정리했으며, 특정 도구를 보증하거나 법률 자문을 제공하지 않습니다. 라이선스와 최신 상태는 원 저장소에서 확인하세요.",
      notFound: "해당 도구를 찾을 수 없습니다.",
      startTitle: "무엇부터 찾을까요?", startSub: "지금 상황에 맞는 입구를 고르세요. 필요한 것만 보여 드립니다.",
      paths: [
        { ic: "◎", h: "생애주기 단계로 찾기", p: "기획, 데이터, 개발, 검증, 배포, 운영 중 지금 단계의 도구", href: "#/tools?focus=stage" },
        { ic: "⚖", h: "신뢰성 과제로 찾기", p: "영향평가, 편향, 안전성, 프라이버시 등 해결할 과제부터", href: "#/trust/impact" },
        { ic: "§", h: "규제 의무로 찾기", p: "EU AI법·AI기본법 의무별로 쓸 수 있는 도구", href: "#/map?go=duty" },
        { ic: "▦", h: "ISO 표준으로 찾기", p: "AI·안전·윤리 표준과 생애주기의 연결", href: "#/iso" }
      ],
      finderTitle: "빠른 찾기", finderStage: "지금 단계", finderNeed: "필요한 과제", finderBtn: "도구 보기", anyStage: "모든 단계", anyNeed: "모든 과제",
      moreFilters: "분야·유형 필터", showing: function (n, all) { return "전체 " + all + "개 중 " + n + "개"; }, clearAll: "모두 지우기",
      guideTitle: "사용 가이드 · 워크시트", gTime: "소요 시간", gWho: "참여자", gOut: "결과물", gBefore: "시작 전 준비", gSteps: "단계별 사용법", gRead: "결과 해석", gPitfalls: "자주 하는 실수", gWorksheet: "워크시트", gWsNote: "입력한 내용은 이 브라우저에만 저장되며 어디로도 전송되지 않습니다.", gPrint: "인쇄 / PDF 저장", gCopy: "마크다운으로 복사", gClear: "모두 지우기", gCopied: "복사했습니다", gSources: "출처", gRecord: "기록할 것", gBadge: "가이드", gOnly: "가이드 있는 도구만", gJump: "사용 가이드 보기 ↓", copyCode: "복사", gCount: function (n) { return n + "개 도구에 단계별 가이드와 워크시트가 있습니다"; }, gConfirm: "워크시트 입력 내용을 모두 지울까요?",
      kNewB: "NEW", wnK: "새 소식", wnGuides: function (n, names) { return n + "개 도구에 단계별 사용 가이드·워크시트 추가 (" + names + " 등)"; }, wnTools: function (n) { return "신뢰성 도구 " + n + "개 새로 추가"; },
      drStage: "생애주기 6단계", drNeed: "신뢰성 과제 9개", drDuty: function () { return "EU · 한국 규제 의무"; }, drIso: function (n) { return "ISO/IEC 표준 " + n + "개"; },
      kGuides: "단계별 가이드가 있는 도구", kGuidesSub: "눌러서 가이드 있는 도구만 보기", kAdded: "최근 30일에 추가된 도구", kAddedSub: function (d) { return d + " 업데이트"; },
      kDuties: "매핑된 규제 의무", kDutiesSub: "EU AI법 · 한국 AI기본법 등", kRich: "도구가 가장 많은 분야", kThin: "도구가 가장 적은 분야",
      kKey: "핵심 요약", kType: "유형", kStages: "생애주기 적용", kStagesSub: function (n, all) { return all + "단계 중 " + n + "단계"; }, kGuide: "사용 가이드", kGuideYes: "단계별 가이드 있음", kGuideGo: "가이드 보기 ↓", kGuideNo: "가이드 준비 중",
      kNeeds: "관련 신뢰성 과제", kHere: "이 과제의 도구", kStart: "먼저 볼 도구", kStartSub: "단계별 가이드가 있는 도구 우선", kPeak: "도구가 가장 많은 단계",
      kStd: "매핑된 표준", kPub: "발행된 표준", kDev: "개발 중인 표준", kDevSub: "발행되면 매월 점검에서 갱신",
      vGlance: "툴킷 한눈에 보기", vGlanceSub: "생애주기 단계마다 어떤 유형의 도구가 있는지 보여 줍니다.", vByStage: "단계별 도구 수 (유형별)", vByType: "도구 유형", vTypesHere: "이 과제의 도구 유형", vTools: "개",
      onPage: "이 페이지에서", toTop: "맨 위로", moreTools: function (n) { return "+ " + n + "개 더 보기 →"; }
    },
    en: {
      brand: "AI Lifecycle Toolkit",
      navHome: "Home", navTools: "Tools", navMap: "Compliance map", navTrust: "Trust focus",
      trustTitle: "Start from a trust need", trustSub: "Begin with the trustworthiness task in front of you — impact assessment, risk management, bias, safety — and find the tools for it.",
      trustHead: "Core trustworthy-AI tasks", trustHeadSub: "Pick a task to see what it means, the rules behind it, questions to check, and the tools that help.",
      tWhat: "What it is", tRules: "Related rules and standards", tQuestions: "Questions to ask yourself", tWhere: "Where it sits in the lifecycle", tTools: "Tools for this task",
      navIso: "ISO map", isoTitle: "Map of AI-related ISO standards", isoSub: "AI, safety and ethics ISO/IEC standards, grouped in layers and linked to lifecycle stages and trust principles. Click a row for details.",
      isoLayer: "Layer", isoPrinciple: "Principle", isoMatrix: "Standards × lifecycle", isoByPrinciple: "Standards by principle", isoStdNote: "Linking standards to stages and principles is this site's interpretation. Full texts are sold by ISO; only public summaries are used here.",
      dev: "In development", pub: "Published", kindLbl: { IS: "International Standard", TS: "Technical Specification", TR: "Technical Report", PAS: "Publicly Available Spec." }, stdCount: function (n) { return n + (n === 1 ? " standard" : " standards"); },
      backIso: "← ISO map", relTools: "Related tools", openIso: "Open ISO page ↗", principles: "Related principles", layerLbl: "Layer", statusLbl: "Status", kindTitle: "Document type",
      fDim: "Trust need", dimsOfTool: "Trust tasks it supports", trustNote: "Linking tools to tasks is this site's own classification.",
      eyebrow: "Trustworthy AI tools", heroA: "The right tool for", heroB: "every stage of the AI lifecycle",
      lead: "Tools for risk management, fairness, explainability, security and monitoring — from planning to operation — with the regulatory duties each one helps you meet.",
      ctaTools: "Browse tools", ctaMap: "Compliance map",
      stTools: "Tools tracked", stStages: "Lifecycle stages", stCats: "Tool categories", stOss: "Open source",
      lifecycle: "The AI lifecycle", lifecycleSub: "Pick a stage to see the tools used there.",
      lifecycleSubIso: "Tools viewed through the eight ISO/IEC 5338 life cycle stages. 'AI' marks AI-specific stages.",
      lensLbl: "View by", lensOecd: "OECD lifecycle", processes: "Related processes",
      isoNote: "the international standard for AI system life cycle processes. It builds on ISO/IEC/IEEE 15288 and 12207 and adds AI-specific processes such as AI data engineering, knowledge acquisition and continuous validation. Stage names follow the ISO/IEC 22989 life cycle model.",
      isoMapNote: "Placement in ISO/IEC 5338 stages is this site's interpretation, not part of the standard.",
      crosswalk: "OECD ↔ ISO/IEC 5338 crosswalk", crosswalkSub: "How the two lifecycle models line up, with the related ISO/IEC 5338 processes. The mapping is this site's interpretation.", noOecd: "No direct OECD stage",
      govern: "Governance runs across every stage:", tools: " tools",
      seeStage: "See all tools for this stage →",
      byCat: "Tools by category", byCatSub: "The regulatory duties each category mainly supports",
      helps: "Supports",
      allTitle: "All tools", allSub: "Filter by stage, category or type. Open a card for details and the duties it supports.",
      search: "Search (e.g. bias, watermark, red teaming, SHAP)",
      fStage: "Stage", fCat: "Category", fType: "Type", all: "All",
      type: { oss: "Open source", framework: "Framework / standard", method: "Documentation method", directory: "Directory / DB" },
      nTools: function (n) { return n + (n === 1 ? " tool" : " tools"); }, empty: "No tools match these filters.",
      back: "← All tools", about: "About", stagesUsed: "Lifecycle stages", duties: "Regulatory duties it supports",
      dutiesNote: "Using a tool doesn't satisfy a duty by itself; it helps you produce the evidence that you have.",
      details: "Details", maintainer: "Maintainer", license: "Licence", category: "Category", visit: "Open official page / repository ↗",
      related: "Other tools in this category",
      mapTitle: "Compliance map", mapSub: "Where each tool sits by category and lifecycle stage, and which tools help with each major regulatory duty.",
      matrix: "Category × stage matrix", dutyMap: "Tools by duty",
      sisterT: "See the AI Regulation Tracker too", sisterP: "Our sister site covering obligations and deadlines for 18 AI laws across the EU, Korea, the US and more.", sisterBtn: "Open the tracker →",
      sister: "Sister site: AI Regulation Tracker ↗",
      footer: "Tool details are summarised from each project's official pages. We don't endorse any tool, and this isn't legal advice. Check the original repository for current licence and status.",
      notFound: "We couldn't find that tool.",
      startTitle: "Where do you want to start?", startSub: "Pick the way in that matches your situation — you'll only see what's relevant.",
      paths: [
        { ic: "◎", h: "By lifecycle stage", p: "Tools for the stage you're in: plan, data, build, verify, deploy, operate", href: "#/tools?focus=stage" },
        { ic: "⚖", h: "By trust need", p: "Start from the task: impact assessment, bias, safety, privacy and more", href: "#/trust/impact" },
        { ic: "§", h: "By regulatory duty", p: "Tools that help with each EU AI Act and Korea AI Basic Act duty", href: "#/map?go=duty" },
        { ic: "▦", h: "By ISO standard", p: "AI, safety and ethics standards linked to the lifecycle", href: "#/iso" }
      ],
      finderTitle: "Quick finder", finderStage: "Your stage", finderNeed: "Your need", finderBtn: "Show tools", anyStage: "Any stage", anyNeed: "Any need",
      moreFilters: "Category & type filters", showing: function (n, all) { return n + " of " + all + " tools"; }, clearAll: "Clear all",
      guideTitle: "How to use · worksheet", gTime: "Time", gWho: "Who", gOut: "You'll get", gBefore: "Before you start", gSteps: "Step by step", gRead: "Reading the results", gPitfalls: "Common mistakes", gWorksheet: "Worksheet", gWsNote: "What you type is saved only in this browser and never sent anywhere.", gPrint: "Print / save as PDF", gCopy: "Copy as Markdown", gClear: "Clear all", gCopied: "Copied", gSources: "Sources", gRecord: "Record", gBadge: "Guide", gOnly: "Only tools with a guide", gJump: "Open the usage guide ↓", copyCode: "Copy", gCount: function (n) { return n + " tools have a step-by-step guide and worksheet"; }, gConfirm: "Clear everything in this worksheet?",
      kNewB: "NEW", wnK: "What's new", wnGuides: function (n, names) { return "Step-by-step guides and worksheets for " + n + " tools (" + names + " and more)"; }, wnTools: function (n) { return n + " new trustworthy-AI tools added"; },
      drStage: "6 lifecycle stages", drNeed: "9 trust needs", drDuty: function () { return "EU & Korea duties"; }, drIso: function (n) { return n + " ISO/IEC standards"; },
      kGuides: "Tools with a step-by-step guide", kGuidesSub: "Click to show only those tools", kAdded: "Tools added in the last 30 days", kAddedSub: function (d) { return "Update of " + d; },
      kDuties: "Regulatory duties mapped", kDutiesSub: "EU AI Act, Korea AI Basic Act and more", kRich: "Best-equipped area", kThin: "Thinnest area",
      kKey: "Key points", kType: "Type", kStages: "Lifecycle coverage", kStagesSub: function (n, all) { return n + " of " + all + " stages"; }, kGuide: "Usage guide", kGuideYes: "Step-by-step guide available", kGuideGo: "Open guide ↓", kGuideNo: "Guide coming later",
      kNeeds: "Trust needs it helps with", kHere: "Tools for this need", kStart: "Start with", kStartSub: "Tools with a step-by-step guide first", kPeak: "Stage with the most tools",
      kStd: "Standards mapped", kPub: "Published", kDev: "In development", kDevSub: "Updated by the monthly check once published",
      vGlance: "The toolkit at a glance", vGlanceSub: "What kinds of tools exist for each lifecycle stage.", vByStage: "Tools per stage, by type", vByType: "Tool types", vTypesHere: "Tool types for this need", vTools: "tools",
      onPage: "On this page", toTop: "Back to top", moreTools: function (n) { return "+ " + n + " more →"; }
    }
  };

  var lang = "ko";
  try {
    var saved = localStorage.getItem("toolkit-lang");
    if (saved === "ko" || saved === "en") lang = saved;
    else if ((navigator.language || "").indexOf("ko") !== 0) lang = "en";
  } catch (e) {}
  var GUIDES = window.TOOL_GUIDES || {};
  var state = { guide: false, stage: "all", cat: "all", type: "all", dim: "all", q: "", homeStage: "plan", lens: "oecd", isoLayer: "all", isoDim: "all" };
  try { if (localStorage.getItem("toolkit-lens") === "iso") state.lens = "iso"; } catch (e) {}
  function setLens(l) {
    state.lens = l; STAGES = l === "iso" ? ISO : OECD;
    state.stage = "all"; state.homeStage = STAGES[0].id;
    try { localStorage.setItem("toolkit-lens", l); } catch (e) {}
  }
  setLens(state.lens);
  function isoStagesOf(x) {
    return ISO.filter(function (st) {
      var byFrom = st.from.some(function (f) { return x.stages.indexOf(f) >= 0; });
      var byRule = (st.rule || []).indexOf(x.category) >= 0;
      return byFrom || byRule;
    }).map(function (st) { return st.id; });
  }
  TOOLS.forEach(function (x) { x.iso = isoStagesOf(x); });
  function stagesOf(x) { return state.lens === "iso" ? x.iso : x.stages; }

  function t() { return T[lang]; }
  function L(o) { return o ? (o[lang] != null ? o[lang] : o.en) : ""; }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function stageName(id) { var s = OECD.concat(ISO).filter(function (x) { return x.id === id; })[0]; return s ? L(s.name) : id; }
  function toolsIn(stage) { return TOOLS.filter(function (x) { return stagesOf(x).indexOf(stage) >= 0; }); }
  function lensToggle() {
    var tt = t();
    return '<div class="lens" role="group"><span class="lbl">' + esc(tt.lensLbl) + '</span><button data-lens="oecd" class="' + (state.lens === "oecd" ? "on" : "") + '">' + esc(tt.lensOecd) +
      '</button><button data-lens="iso" class="' + (state.lens === "iso" ? "on" : "") + '">ISO/IEC 5338</button></div>';
  }
  function bindLens() {
    document.querySelectorAll(".lens button").forEach(function (b) {
      b.addEventListener("click", function () { setLens(b.getAttribute("data-lens")); render(true); });
    });
  }
  function catTag(c) { return '<span class="ctag" style="background:' + CATS[c].color + '">' + esc(L(CATS[c].name)) + "</span>"; }

  function daysAgo(d) { var p = String(d).split("-").map(Number); var t0 = new Date(p[0], (p[1] || 1) - 1, p[2] || 1); var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((n - t0) / 864e5); }
  function recent(d) { return d && daysAgo(d) >= 0 && daysAgo(d) <= 30; }
  function newB(d) { return recent(d) ? '<span class="newb">' + esc(t().kNewB) + "</span>" : ""; }
  function fmtD(d) { var p = String(d).split("-").map(Number); var x = new Date(p[0], p[1] - 1, p[2]); return lang === "ko" ? p[0] + "년 " + p[1] + "월 " + p[2] + "일" : x.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function allDuties() { var n = 0; CAT_KEYS.forEach(function (c) { n += ((CATS[c].duties || {})[lang] || []).length; }); return n; }

  function toolCard(x) {
    var dots = STAGES.map(function (s) { return '<i class="' + (stagesOf(x).indexOf(s.id) >= 0 ? "on" : "") + '" title="' + esc(L(s.name)) + '"></i>'; }).join("");
    return '<a class="card tool fade" href="#/tool/' + x.id + '"><div class="top">' + catTag(x.category) + '<span class="ttype">' + (GUIDES[x.id] ? '<span class="gbadge">✎ ' + esc(t().gBadge) + "</span> " : "") + esc(t().type[x.type]) + "</span></div>" +
      "<h3>" + esc(x.name) + newB(x.added) + '</h3><div class="by">' + esc(x.maintainer) + " · " + esc(L(x.license)) + "</div>" +
      "<p>" + esc(L(x.desc)) + "</p>" +
      '<div class="dots">' + dots + '</div><div class="dots-lbl"><span>' + esc(stageName(STAGES[0].id)) + "</span><span>" + esc(stageName(STAGES[STAGES.length - 1].id)) + "</span></div></a>";
  }
  function chipRow(label, key, values, labelFn, current) {
    var h = '<div class="chips" data-key="' + key + '"><span class="lbl">' + esc(label) + "</span>";
    h += '<button class="chip' + (current === "all" ? " on" : "") + '" data-v="all">' + esc(t().all) + "</button>";
    values.forEach(function (v) { h += '<button class="chip' + (current === v ? " on" : "") + '" data-v="' + v + '">' + esc(labelFn(v)) + "</button>"; });
    return h + "</div>";
  }
  function crosslink() {
    var tt = t();
    return '<section class="block"><div class="card crosslink"><div><h3>' + esc(tt.sisterT) + "</h3><p>" + esc(tt.sisterP) + '</p></div><a class="btn primary" href="https://ai-regulation-tracker.github.io/tracker/">' + esc(tt.sisterBtn) + "</a></div></section>";
  }

  /* ---------- pages ---------- */
  function kp(items) {
    return '<section class="kp-wrap"><div class="kp-lbl">' + esc(t().kKey) + '</div><div class="kp kp-' + items.length + '">' + items.map(function (x) {
      var inner = '<span class="kp-k">' + esc(x.k) + '</span><b class="kp-v">' + x.v + "</b>" + (x.sub ? '<span class="kp-s">' + x.sub + "</span>" : "");
      return x.href ? '<a class="kp-t tone-' + (x.tone || "blue") + '" href="' + x.href + '"' + (x.id ? ' id="' + x.id + '"' : "") + ">" + inner + "</a>" : '<div class="kp-t tone-' + (x.tone || "blue") + '">' + inner + "</div>";
    }).join("") + "</div></section>";
  }

  function glanceHtml() {
    var tt = t(), h = "";
    h += '<section class="block"><div class="sec-head"><div><h2>' + esc(tt.vGlance) + "</h2><p>" + esc(tt.vGlanceSub) + '</p></div></div><div class="glance"><div class="card fig"><h3>' + esc(tt.vByStage) + "</h3>" +
      CH.columns(OECD.map(function (s) { return { label: L(s.name), parts: TYPES.map(function (ty) { return { k: tt.type[ty], color: TYPE_COLOR[ty], v: TOOLS.filter(function (x) { return x.type === ty && (x.stages || []).indexOf(s.id) >= 0; }).length }; }) }; }), { h: 160 }) +
      '<ul class="ch-leg row">' + TYPES.map(function (ty) { return '<li><i style="background:' + TYPE_COLOR[ty] + '"></i>' + esc(tt.type[ty]) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="card fig"><h3>' + esc(tt.vByType) + "</h3>" + CH.donut(TYPES.map(function (ty) { return { v: TOOLS.filter(function (x) { return x.type === ty; }).length, color: TYPE_COLOR[ty], label: tt.type[ty] }; }), { n: TOOLS.length, label: tt.vTools }) + "</div></div></section>";
    return h;
  }

  function pageHome() {
    var tt = t();
    var oss = TOOLS.filter(function (x) { return x.type === "oss"; }).length;
    var h = '<section class="hero"><div class="wrap"><span class="eyebrow"><span class="pulse"></span>' + esc(tt.eyebrow) + "</span>" +
      "<h1>" + esc(tt.heroA) + "<br><em>" + esc(tt.heroB) + "</em></h1>" +
      '<p class="lead">' + esc(tt.lead) + "</p>" +
      '<div class="cta"><a class="btn primary" href="#/tools">' + esc(tt.ctaTools) + ' →</a><a class="btn ghost" href="#/map">' + esc(tt.ctaMap) + "</a></div>" +
      (function () {
        var gk = Object.keys(GUIDES), gd = gk.map(function (k) { return GUIDES[k].added || ""; }).sort().pop() || "";
        var nt = TOOLS.filter(function (x) { return x.added; }), td = nt.map(function (x) { return x.added; }).sort().pop() || "";
        if (!gd && !td) return "";
        var useG = gd >= td, d = useG ? gd : td;
        var txt = useG ? tt.wnGuides(gk.length, gk.slice(0, 2).map(function (k) { return BY_ID[k] ? BY_ID[k].name : k; }).join(", ")) : tt.wnTools(nt.length);
        return '<a class="ticker" href="' + (useG ? "#/tools?guide=1" : "#/tools") + '"><span class="tk-k">' + (recent(d) ? esc(tt.kNewB) : esc(tt.wnK)) + '</span><span class="tk-t">' + esc(txt) + '</span><span class="tk-d">' + fmtD(d) + " →</span></a>";
      })() +
      "</div></section>";

    h += '<div class="wrap"><section class="block start"><div class="sec-head"><div><h2>' + esc(tt.startTitle) + "</h2><p>" + esc(tt.startSub) + "</p></div></div>" +
      '<div class="finder card"><b class="ft">' + esc(tt.finderTitle) + '</b><label><span>' + esc(tt.finderStage) + '</span><select id="f-stage"><option value="all">' + esc(tt.anyStage) + "</option>" +
      STAGES.map(function (s) { return '<option value="' + s.id + '">' + esc(L(s.name)) + "</option>"; }).join("") + '</select></label><label><span>' + esc(tt.finderNeed) + '</span><select id="f-dim"><option value="all">' + esc(tt.anyNeed) + "</option>" +
      DIMS.map(function (d) { return '<option value="' + d.id + '">' + esc(L(d.name)) + "</option>"; }).join("") + '</select></label><button class="btn primary" id="f-go">' + esc(tt.finderBtn) + ' <span id="f-n"></span></button></div>' +
      '<div class="doors">' + tt.paths.map(function (x, i) {
        var v = "";
        if (i === 0) v = '<div class="door-step">' + OECD.map(function () { return "<i></i>"; }).join("<b></b>") + "</div>";
        if (i === 1) v = '<div class="door-icons">' + DIMS.map(function (d) { return '<span style="background:' + d.color + '" title="' + esc(L(d.name)) + '">' + d.icon + "</span>"; }).join("") + "</div>";
        if (i === 2) v = '<div class="door-big">' + allDuties() + "<small>🇪🇺 🇰🇷 🌐</small></div>";
        if (i === 3) { var SD = window.ISO_STANDARDS || []; v = '<div class="door-layers">' + ISO_LAYERS.map(function (l, k) { var n = SD.filter(function (x) { return x.layer === l.id; }).length; return '<span style="flex:' + n + ";background:" + l.color + '" title="' + esc(L(l.name)) + ": " + n + '"></span>'; }).join("") + "</div>"; }
        var lab = [tt.drStage, tt.drNeed, tt.drDuty(allDuties()), tt.drIso((window.ISO_STANDARDS || []).length)][i];
        return '<a class="door dd' + i + '" href="' + x.href + '"><span class="door-k">' + esc(lab) + '</span><b class="door-h">' + esc(x.h) + '</b><span class="door-s">' + esc(x.p) + '</span><span class="door-v">' + v + '</span><span class="door-go">→</span></a>';
      }).join("") + "</div></section>";
    h += '<section class="block"><div class="sec-head"><div><h2>' + esc(tt.lifecycle) + "</h2><p>" + esc(state.lens === "iso" ? tt.lifecycleSubIso : tt.lifecycleSub) + '</p></div>' + lensToggle() + '</div>' +
      (state.lens === "iso" ? '<div class="card iso-note"><b>ISO/IEC 5338:2023</b> — ' + esc(tt.isoNote) + ' <a href="https://www.iso.org/standard/81118.html" target="_blank" rel="noopener">iso.org ↗</a></div>' : "") +
      '<div class="lc' + (STAGES.length > 6 ? " lc-8" : "") + '" id="lc">';
    STAGES.forEach(function (s, i) {
      h += '<button class="stage' + (state.homeStage === s.id ? " on" : "") + '" data-stage="' + s.id + '"><div class="no">' + String(i + 1).padStart(2, "0") +
        (s.aiSpecific ? ' <span class="ai-badge">AI</span>' : "") + '</div><div class="ic">' + (s.icon || ISO_ICON[s.id] || "•") + '</div><div class="nm">' + esc(L(s.name)) + '</div><div class="ct">' + toolsIn(s.id).length + esc(lang === "ko" ? tt.tools : tt.tools) + "</div></button>";
    });
    var gov = TOOLS.filter(function (x) { return x.category === "governance"; });
    h += '</div>' + (state.lens === "oecd" ? '<div class="govern"><b>' + esc(tt.govern) + "</b>" + gov.map(function (x) { return '<a href="#/tool/' + x.id + '">' + esc(x.name) + "</a>"; }).join(" · ") + "</div>" : "") +
      '<div class="card stage-panel" id="stage-panel"></div></section>';

    h += "</div></section>" + crosslink() + "</div>";

    return { html: h, after: function () {
      function drawPanel() {
        var s = STAGES.filter(function (x) { return x.id === state.homeStage; })[0];
        var list = toolsIn(s.id);
        var procs = s.processes ? '<div class="procs"><span class="lbl">' + esc(t().processes) + "</span>" + (s.processes[lang] || []).map(function (p) { return '<span class="proc' + (/AI/.test(p) && /특화|specific/.test(p) ? " ai" : "") + '">' + esc(p) + "</span>"; }).join("") + "</div>" : "";
        $("stage-panel").innerHTML = "<h3>" + (s.icon || ISO_ICON[s.id]) + " " + esc(L(s.name)) + '</h3><p class="sub">' + esc(L(s.desc)) + "</p>" + procs + '<div class="mini-grid">' +
          list.slice(0, 8).map(function (x) {
            return '<a class="mini" href="#/tool/' + x.id + '"><span class="dot" style="background:' + CATS[x.category].color + '"></span><span><b>' + esc(x.name) + "</b><span>" + esc(L(CATS[x.category].name)) + "</span></span></a>";
          }).join("") + '</div><p style="margin:16px 0 0"><a style="font-weight:700;color:var(--brand);text-decoration:none" href="#/tools?stage=' + s.id + '">' + esc(list.length > 8 ? t().moreTools(list.length - 8) : t().seeStage) + "</a></p>";
        document.querySelectorAll("#lc .stage").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-stage") === state.homeStage); });
      }
      $("lc").addEventListener("click", function (ev) {
        var b = ev.target.closest(".stage"); if (!b) return;
        state.homeStage = b.getAttribute("data-stage"); drawPanel();
      });
      drawPanel(); bindLens();
      function fcount() {
        var st = $("f-stage").value, dm = $("f-dim").value;
        var n = TOOLS.filter(function (x) { return (st === "all" || stagesOf(x).indexOf(st) >= 0) && (dm === "all" || dimsOf(x).indexOf(dm) >= 0); }).length;
        $("f-n").textContent = "(" + n + ")";
      }
      $("f-stage").addEventListener("change", fcount); $("f-dim").addEventListener("change", fcount); fcount();
      $("f-go").addEventListener("click", function () {
        var q = []; if ($("f-stage").value !== "all") q.push("stage=" + $("f-stage").value); if ($("f-dim").value !== "all") q.push("dim=" + $("f-dim").value);
        location.hash = "#/tools" + (q.length ? "?" + q.join("&") : "");
      });
    } };
  }

  function pageTools(params) {
    var tt = t();
    state.stage = params.stage || "all"; state.cat = params.cat || "all"; state.dim = params.dim || "all"; state.type = params.type || "all"; state.q = params.q || ""; state.guide = params.guide === "1";
    var moreOpen = state.cat !== "all" || state.type !== "all";
    var h = '<section class="page-head"><div class="wrap"><h1>' + esc(tt.allTitle) + "</h1><p>" + esc(tt.allSub) + "</p></div></section>" +
      '<div class="wrap"><div class="filters"><div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" id="q" autocomplete="off" placeholder="' + esc(tt.search) + '" value="' + esc(state.q) + '"></div>' +
      '<div class="gtoggle-row"><button type="button" class="gtoggle' + (state.guide ? " on" : "") + '" id="gtoggle">✎ ' + esc(tt.gOnly) + '</button></div>' +
      '<div class="frow' + (params.focus === "stage" ? " focus" : "") + '">' + chipRow(tt.fStage, "stage", STAGES.map(function (s) { return s.id; }), stageName, state.stage) + lensToggle() + "</div>" +
      chipRow(tt.fDim, "dim", DIMS.map(function (d) { return d.id; }), function (d) { return L(DIM_BY[d].name); }, state.dim) +
      '<details class="more"' + (moreOpen ? " open" : "") + "><summary>" + esc(tt.moreFilters) + "</summary>" +
      chipRow(tt.fCat, "cat", CAT_KEYS, function (c) { return L(CATS[c].name); }, state.cat) +
      chipRow(tt.fType, "type", TYPES, function (x) { return tt.type[x]; }, state.type) + "</details>" +
      '</div><div class="active-bar" id="active"></div><div class="grid" id="grid"></div>' + glanceHtml() + '</div>';
    var nt = TOOLS.filter(function (x) { return recent(x.added); }), lastAdd = TOOLS.map(function (x) { return x.added || ""; }).sort().pop();
    h = h.replace('<div class="wrap"><div class="filters">', '<div class="wrap">' + kp([
      { k: tt.kGuides, v: Object.keys(GUIDES).length + '<small> / ' + TOOLS.length + "</small>", sub: esc(tt.kGuidesSub), href: "#/tools?guide=1", tone: "green" },
      { k: tt.kAdded, v: String(nt.length) + (nt.length ? '<span class="newb">' + esc(tt.kNewB) + "</span>" : ""), sub: lastAdd ? esc(tt.kAddedSub(fmtD(lastAdd))) : "", tone: "red" }
    ]) + '<div class="filters">');
    return { html: h, after: function () {
      function draw() {
        var s = state.q.trim().toLowerCase();
        var list = TOOLS.filter(function (x) {
          if (state.guide && !GUIDES[x.id]) return false;
          if (state.stage !== "all" && stagesOf(x).indexOf(state.stage) < 0) return false;
          if (state.cat !== "all" && x.category !== state.cat) return false;
          if (state.type !== "all" && x.type !== state.type) return false;
          if (state.dim !== "all" && dimsOf(x).indexOf(state.dim) < 0) return false;
          if (!s) return true;
          return [x.name, x.maintainer, x.desc.ko, x.desc.en, (x.tags || []).join(" "), CATS[x.category].name.ko, CATS[x.category].name.en].join(" ").toLowerCase().indexOf(s) >= 0;
        });
        var act = [], labels = { stage: stageName, dim: function (v) { return L(DIM_BY[v].name); }, cat: function (v) { return L(CATS[v].name); }, type: function (v) { return tt.type[v]; } };
        ["stage", "dim", "cat", "type"].forEach(function (k) { if (state[k] !== "all") act.push('<button class="pill" data-k="' + k + '">' + esc(labels[k](state[k])) + " ✕</button>"); });
        if (state.guide) act.push('<button class="pill" data-k="guide">✎ ' + esc(tt.gOnly) + " ✕</button>");
        if (state.q.trim()) act.push('<button class="pill" data-k="q">“' + esc(state.q.trim()) + '” ✕</button>');
        $("active").innerHTML = '<b>' + esc(tt.showing(list.length, TOOLS.length)) + "</b>" + act.join("") + (act.length > 1 ? '<button class="clear" data-k="all">' + esc(tt.clearAll) + "</button>" : "");
        var qs = []; ["stage", "dim", "cat", "type"].forEach(function (k) { if (state[k] !== "all") qs.push(k + "=" + state[k]); }); if (state.guide) qs.push("guide=1");
        $("gtoggle").classList.toggle("on", state.guide);
        try { history.replaceState(null, "", "#/tools" + (qs.length ? "?" + qs.join("&") : "")); } catch (e) {}
        $("grid").innerHTML = list.length ? list.map(toolCard).join("") : '<p class="empty">' + esc(tt.empty) + "</p>";
        document.querySelectorAll(".chips").forEach(function (row) {
          var k = row.getAttribute("data-key");
          row.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-v") === state[k]); });
        });
      }
      $("q").addEventListener("input", function (ev) { state.q = ev.target.value; draw(); });
      $("gtoggle").addEventListener("click", function () { state.guide = !state.guide; draw(); });
      $("active").addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-k]"); if (!b) return; var k = b.getAttribute("data-k");
        if (k === "all") { state.stage = state.dim = state.cat = state.type = "all"; state.q = ""; state.guide = false; $("q").value = ""; }
        else if (k === "guide") state.guide = false;
        else if (k === "q") { state.q = ""; $("q").value = ""; } else state[k] = "all";
        draw();
      });
      bindLens();
      document.querySelectorAll(".chips").forEach(function (row) {
        row.addEventListener("click", function (ev) {
          var b = ev.target.closest(".chip"); if (!b) return;
          state[row.getAttribute("data-key")] = b.getAttribute("data-v"); draw();
        });
      });
      draw();
    } };
  }

  function pageTool(id) {
    var tt = t(), x = BY_ID[id];
    if (!x) return '<div class="wrap"><p class="empty">' + esc(tt.notFound) + ' <a href="#/tools">' + esc(tt.back) + "</a></p></div>";
    var c = CATS[x.category];
    var h = '<section class="law-hero tool-hero"><div class="wrap"><a class="crumb" href="#/tools">' + esc(tt.back) + "</a>" +
      '<h1 style="margin-top:18px">' + esc(x.name) + newB(x.added) + '</h1><div class="official">' + esc(x.maintainer) + "</div>" +
      '<div class="tags">' + catTag(x.category) + '<span class="tag">' + esc(tt.type[x.type]) + '</span><span class="tag">' + esc(L(x.license)) + "</span></div>" +
      '<a class="btn primary big-cta" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(tt.visit) + "</a>" +
      (GUIDES[id] ? ' <a class="btn ghost big-cta" href="#" id="to-guide">' + esc(tt.gJump) + "</a>" : "") + "</div></section>";
    var g = GUIDES[id], n = 0;
    function num() { n++; return '<span class="num">' + (n < 10 ? "0" : "") + n + "</span>"; }
    var ds = dimsOf(x);
    h += '<div class="wrap">' + kp([
      { k: tt.kType, v: '<span class="kp-txt">' + esc(tt.type[x.type]) + "</span>", sub: esc(L(x.license)), tone: "blue" },
      { k: tt.kStages, v: (x.stages || []).length + "<small> / " + OECD.length + "</small>", sub: esc((x.stages || []).map(function (sid) { var st = OECD.filter(function (o) { return o.id === sid; })[0]; return st ? L(st.name) : sid; }).join(" · ")), tone: "teal" },
      { k: tt.kNeeds, v: String(ds.length), sub: esc(ds.map(function (d) { return L(DIM_BY[d].name); }).join(" · ")), href: ds[0] ? "#/trust/" + ds[0] : null, tone: "amber" },
      g ? { k: tt.kGuide, v: '<span class="kp-txt">' + esc(tt.kGuideYes) + "</span>", sub: esc(tt.kGuideGo), href: "#", id: "kp-guide", tone: "green" } : { k: tt.kGuide, v: '<span class="kp-txt">—</span>', sub: esc(tt.kGuideNo), tone: "green" }
    ]) + "</div>";
    h += '<div class="wrap"><div class="detail"><article class="article">';
    h += '<section><h2>' + num() + esc(tt.about) + '</h2><p class="lede">' + esc(L(x.desc)) + "</p></section>";
    if (g) h += guideHtml(id, g, num());
    h += '<section><h2>' + num() + esc(tt.stagesUsed) + '</h2><div class="lbl-sm">' + esc(tt.lensOecd) + '</div><div class="lcbar">' +
      OECD.map(function (s) { return '<div class="' + (x.stages.indexOf(s.id) >= 0 ? "on" : "") + '">' + esc(L(s.name)) + "</div>"; }).join("") + '</div>' +
      '<div class="lbl-sm" style="margin-top:14px">ISO/IEC 5338</div><div class="lcbar lcbar-8">' +
      ISO.map(function (s) { return '<div class="' + (x.iso.indexOf(s.id) >= 0 ? "on" : "") + (s.aiSpecific ? " ai" : "") + '">' + esc(L(s.name)) + "</div>"; }).join("") +
      '</div><p class="muted small" style="margin-top:8px">' + esc(tt.isoMapNote) + "</p></section>";
    h += '<section><h2>' + num() + esc(tt.duties) + '</h2><ul class="duties">' +
      (c.duties[lang] || []).map(function (d) { return '<li style="border-left-color:' + c.color + '">' + esc(d) + "</li>"; }).join("") +
      '</ul><p class="muted small" style="margin-top:10px">' + esc(tt.dutiesNote) + "</p></section>";
    h += '<section><h2>' + num() + esc(tt.dimsOfTool) + '</h2><div class="dchips">' + dimsOf(x).map(function (d) { return dimChip(d, true); }).join("") + '</div><p class="muted small" style="margin-top:8px">' + esc(tt.trustNote) + "</p></section>";
    var rel = TOOLS.filter(function (y) { return y.category === x.category && y.id !== x.id; });
    if (rel.length) h += '<section><h2>' + num() + esc(tt.related) + '</h2><div class="grid">' + rel.map(toolCard).join("") + "</div></section>";
    h += "</article>";
    h += '<aside class="card facts"><dl><dt>' + esc(tt.category) + "</dt><dd>" + esc(L(c.name)) + "</dd><dt>" + esc(tt.fType) + "</dt><dd>" + esc(tt.type[x.type]) +
      "</dd><dt>" + esc(tt.maintainer) + "</dt><dd>" + esc(x.maintainer) + "</dd><dt>" + esc(tt.license) + "</dt><dd>" + esc(L(x.license)) +
      '</dd><dt>URL</dt><dd style="word-break:break-all"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.url.replace(/^https?:\/\//, "")) + "</a></dd></dl><div style='height:14px'></div></aside></div></div>";
    return g ? { html: h, after: function () { bindGuide(id, g); } } : h;
  }

  function guideHtml(id, g, numHtml) {
    var tt = t();
    var h = '<section id="guide" class="guide"><h2>' + numHtml + esc(tt.guideTitle) + newB(g.added) + "</h2>" +
      '<div class="gmeta"><div><span>' + esc(tt.gTime) + "</span><b>" + esc(L(g.time)) + "</b></div><div><span>" + esc(tt.gWho) + "</span><b>" + esc(L(g.who)) + "</b></div><div><span>" + esc(tt.gOut) + "</span><b>" + esc(L(g.output)) + "</b></div></div>";
    h += '<h3 class="gh">' + esc(tt.gBefore) + '</h3><ul class="gbefore">' + g.before.map(function (b) { return "<li>" + esc(L(b)) + "</li>"; }).join("") + "</ul>";
    h += '<h3 class="gh">' + esc(tt.gSteps) + '</h3><ol class="gsteps">' + g.steps.map(function (st) {
      return '<li><div class="gs-t">' + esc(L(st.t)) + '</div><p>' + esc(L(st.d)) + "</p>" +
        (st.code ? '<div class="gcode"><button type="button" class="gcopy">' + esc(tt.copyCode) + "</button><pre><code>" + esc(st.code) + "</code></pre></div>" : "") +
        (st.rec ? '<div class="grec"><span>' + esc(tt.gRecord) + "</span> " + esc(L(st.rec)) + "</div>" : "") + "</li>";
    }).join("") + "</ol>";
    h += '<h3 class="gh">' + esc(tt.gRead) + '</h3><ul class="gread">' + g.read.map(function (b) { return "<li>" + esc(L(b)) + "</li>"; }).join("") + "</ul>";
    if (g.pitfalls && g.pitfalls.length) h += '<h3 class="gh">' + esc(tt.gPitfalls) + '</h3><ul class="gpit">' + g.pitfalls.map(function (b) { return "<li>" + esc(L(b)) + "</li>"; }).join("") + "</ul>";
    h += '<div class="card ws" id="ws"><div class="ws-head"><h3>✎ ' + esc(tt.gWorksheet) + " — " + esc(BY_ID[id].name) + '</h3><div class="ws-btns"><button type="button" class="btn ghost-d" id="ws-print">' + esc(tt.gPrint) + '</button><button type="button" class="btn ghost-d" id="ws-copy">' + esc(tt.gCopy) + '</button><button type="button" class="btn ghost-d" id="ws-clear">' + esc(tt.gClear) + "</button></div></div>" +
      '<p class="muted small">' + esc(tt.gWsNote) + "</p>" +
      g.worksheet.map(function (f) {
        var lab = esc(L(f));
        if (f.kind === "check") return '<label class="ws-check"><input type="checkbox" data-f="' + f.id + '"> <span>' + lab + "</span></label>";
        if (f.kind === "area") return '<label class="ws-f"><span>' + lab + '</span><textarea rows="3" data-f="' + f.id + '"></textarea></label>';
        return '<label class="ws-f"><span>' + lab + '</span><input type="text" data-f="' + f.id + '"></label>';
      }).join("") + "</div>";
    h += '<p class="gsrc"><b>' + esc(tt.gSources) + ":</b> " + g.sources.map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + "</a>"; }).join(" · ") + "</p></section>";
    return h;
  }

  function bindGuide(id, g) {
    var tt = t(), key = "ws:" + id, data = {};
    try { data = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { data = {}; }
    var fields = document.querySelectorAll("#ws [data-f]");
    fields.forEach(function (el) {
      var k = el.getAttribute("data-f");
      if (el.type === "checkbox") el.checked = !!data[k]; else el.value = data[k] || "";
      el.addEventListener("input", save); el.addEventListener("change", save);
    });
    function save() {
      fields.forEach(function (el) { data[el.getAttribute("data-f")] = el.type === "checkbox" ? el.checked : el.value; });
      try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
    }
    var kg = $("kp-guide"); if (kg) kg.addEventListener("click", function (ev) { ev.preventDefault(); var el = $("guide"); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); });
    var tg = $("to-guide");
    if (tg) tg.addEventListener("click", function (ev) { ev.preventDefault(); var el = $("guide"); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); });
    document.querySelectorAll("#guide .gcopy").forEach(function (b) {
      b.addEventListener("click", function () {
        var txt = b.parentNode.querySelector("code").textContent;
        try { navigator.clipboard.writeText(txt).then(function () { b.textContent = tt.gCopied; setTimeout(function () { b.textContent = tt.copyCode; }, 1500); }); } catch (e) {}
      });
    });
    $("ws-print").addEventListener("click", function () {
      document.body.classList.add("print-guide");
      setTimeout(function () { window.print(); document.body.classList.remove("print-guide"); }, 50);
    });
    $("ws-copy").addEventListener("click", function () {
      var md = "# " + tt.gWorksheet + " — " + BY_ID[id].name + "\n\n";
      g.worksheet.forEach(function (f) {
        var v = data[f.id];
        md += f.kind === "check" ? "- [" + (v ? "x" : " ") + "] " + L(f) + "\n" : "**" + L(f) + "**\n" + (v || "") + "\n\n";
      });
      var b = $("ws-copy");
      try { navigator.clipboard.writeText(md).then(function () { b.textContent = tt.gCopied; setTimeout(function () { b.textContent = tt.gCopy; }, 1500); }); } catch (e) {}
    });
    $("ws-clear").addEventListener("click", function () {
      if (!window.confirm(tt.gConfirm)) return;
      data = {}; try { localStorage.removeItem(key); } catch (e) {}
      fields.forEach(function (el) { if (el.type === "checkbox") el.checked = false; else el.value = ""; });
    });
  }

  function pageMap() {
    var tt = t();
    var h = '<section class="page-head"><div class="wrap"><h1>' + esc(tt.mapTitle) + "</h1><p>" + esc(tt.mapSub) + "</p></div></section><div class=\"wrap\">";
    var cc = CAT_KEYS.map(function (c) { return { c: c, n: TOOLS.filter(function (x) { return x.category === c; }).length }; }).sort(function (a, b) { return b.n - a.n; });
    h += kp([
      { k: tt.kDuties, v: String(allDuties()), sub: esc(tt.kDutiesSub), href: "#/map?go=duty", tone: "blue" },
      { k: tt.kRich, v: '<span class="kp-txt">' + esc(L(CATS[cc[0].c].name)) + "</span>", sub: esc(tt.nTools(cc[0].n)), href: "#/tools?cat=" + cc[0].c, tone: "green" },
      { k: tt.kThin, v: '<span class="kp-txt">' + esc(L(CATS[cc[cc.length - 1].c].name)) + "</span>", sub: esc(tt.nTools(cc[cc.length - 1].n)), href: "#/tools?cat=" + cc[cc.length - 1].c, tone: "amber" }
    ]);
    h += '<section class="block"><div class="sec-head"><div><h2>' + esc(tt.matrix) + '</h2></div>' + lensToggle() + '</div><div class="matrix-wrap"><table class="matrix"><thead><tr><th></th>' +
      STAGES.map(function (s) { return "<th>" + (s.icon || ISO_ICON[s.id]) + " " + esc(L(s.name)) + (s.aiSpecific ? ' <span class="ai-badge">AI</span>' : "") + "</th>"; }).join("") + "</tr></thead><tbody>";
    CAT_KEYS.forEach(function (c) {
      h += '<tr><th style="border-left:4px solid ' + CATS[c].color + '">' + esc(L(CATS[c].name)) + "</th>";
      STAGES.forEach(function (s) {
        var list = TOOLS.filter(function (x) { return x.category === c && stagesOf(x).indexOf(s.id) >= 0; });
        h += list.length ? "<td>" + list.map(function (x) { return '<a href="#/tool/' + x.id + '">' + esc(x.name) + "</a>"; }).join("") + "</td>" : '<td class="empty-cell">—</td>';
      });
      h += "</tr>";
    });
    h += "</tbody></table></div></section>";
    // crosswalk
    h += '<section class="block"><div class="sec-head"><div><h2>' + esc(tt.crosswalk) + "</h2><p>" + esc(tt.crosswalkSub) + '</p></div></div><div class="matrix-wrap"><table class="matrix xw"><thead><tr><th>ISO/IEC 5338</th><th>' + esc(tt.lensOecd) + "</th><th>" + esc(tt.processes) + "</th></tr></thead><tbody>";
    ISO.forEach(function (st) {
      h += "<tr><th>" + ISO_ICON[st.id] + " " + esc(L(st.name)) + (st.aiSpecific ? ' <span class="ai-badge">AI</span>' : "") + "</th><td>" +
        ((st.xw || st.from).length ? (st.xw || st.from).map(function (f) { return esc(stageName(f)); }).join(", ") : '<span class="muted">' + esc(tt.noOecd) + "</span>") +
        "</td><td>" + (st.processes[lang] || []).map(esc).join(" · ") + "</td></tr>";
    });
    h += "</tbody></table></div></section>";

    h += '<section class="block" id="sec-duty"><div class="sec-head"><div><h2>' + esc(tt.dutyMap) + '</h2><p>' + esc(tt.dutiesNote) + '</p></div></div><div class="dutymap">';
    CAT_KEYS.forEach(function (c) {
      var list = TOOLS.filter(function (x) { return x.category === c; });
      (CATS[c].duties[lang] || []).forEach(function (d) {
        h += '<div class="card" style="border-left:4px solid ' + CATS[c].color + '"><h4>' + esc(d) + '</h4><div class="chips">' +
          list.map(function (x) { return '<a class="chip" href="#/tool/' + x.id + '">' + esc(x.name) + "</a>"; }).join("") + "</div></div>";
      });
    });
    h += "</div></section>" + crosslink() + "</div>";
    return { html: h, after: bindLens };
  }

  function pageIso() {
    var tt = t();
    var SD = window.ISO_STANDARDS || [], npub = SD.filter(function (x) { return x.status === "pub"; }).length;
    var h = '<section class="page-head"><div class="wrap"><h1>' + esc(tt.isoTitle) + "</h1><p>" + esc(tt.isoSub) + "</p></div></section>" +
      '<div class="wrap">' + kp([
        { k: tt.kStd, v: String(SD.length), sub: esc(ISO_LAYERS.map(function (l) { return L(l.name); }).join(" · ")), tone: "blue" },
        { k: tt.kPub, v: String(npub), tone: "green" },
        { k: tt.kDev, v: String(SD.length - npub), sub: esc(tt.kDevSub), tone: "amber" }
      ]) + '<div class="filters">' + lensToggle() +
      chipRow(tt.isoLayer, "isoLayer", ISO_LAYERS.map(function (l) { return l.id; }), function (l) { return L(LAYER_BY[l].name); }, state.isoLayer) +
      chipRow(tt.isoPrinciple, "isoDim", DIMS.map(function (d) { return d.id; }), function (d) { return L(DIM_BY[d].name); }, state.isoDim) +
      '</div><p class="count" id="iso-count"></p><div class="matrix-wrap"><table class="matrix isom" id="iso-table"></table></div>' +
      '<p class="muted small" style="margin-top:10px">' + esc(tt.isoStdNote) + "</p>" +
      '<section class="block"><div class="sec-head"><div><h2>' + esc(tt.isoByPrinciple) + '</h2></div></div><div class="dutymap" id="iso-by-dim"></div></section></div>';
    return { html: h, after: function () {
      function draw() {
        var list = STDS.filter(function (x) {
          if (state.isoLayer !== "all" && x.layer !== state.isoLayer) return false;
          if (state.isoDim !== "all" && x.dims.indexOf(state.isoDim) < 0) return false;
          return true;
        });
        $("iso-count").textContent = tt.stdCount(list.length);
        var out = "<thead><tr><th>" + esc(tt.isoLayer) + " / " + esc(lang === "ko" ? "표준" : "Standard") + "</th>" +
          STAGES.map(function (s) { return '<th class="c">' + esc(L(s.name)) + (s.aiSpecific ? ' <span class="ai-badge">AI</span>' : "") + "</th>"; }).join("") + "<th>" + esc(tt.isoPrinciple) + "</th></tr></thead><tbody>";
        ISO_LAYERS.forEach(function (ly) {
          var rows = list.filter(function (x) { return x.layer === ly.id; });
          if (!rows.length) return;
          out += '<tr class="layer-row"><td colspan="' + (STAGES.length + 2) + '" style="border-left:4px solid ' + ly.color + '"><b>' + esc(L(ly.name)) + '</b> <span class="muted">— ' + esc(L(ly.desc)) + "</span></td></tr>";
          rows.forEach(function (x) {
            var st = stdStages(x);
            out += '<tr class="srow" data-id="' + x.id + '"><th style="border-left:4px solid ' + ly.color + '"><a href="#/iso/' + x.id + '">' + esc(x.code) + "</a>" +
              (x.status === "dev" ? ' <span class="devtag">' + esc(tt.dev) + "</span>" : "") + "<span>" + esc(L(x.title)) + "</span></th>" +
              STAGES.map(function (s) { return '<td class="c">' + (st.indexOf(s.id) >= 0 ? '<i class="dot-on" style="background:' + ly.color + '"></i>' : '<i class="dot-off"></i>') + "</td>"; }).join("") +
              '<td class="pr">' + x.dims.map(function (d) { var D = DIM_BY[d]; return '<span class="pdot" title="' + esc(L(D.name)) + '" style="background:' + D.color + '">' + D.icon + "</span>"; }).join("") + "</td></tr>";
          });
        });
        $("iso-table").innerHTML = out + "</tbody>";
        $("iso-table").onclick = function (ev) { var r = ev.target.closest(".srow"); if (r && !ev.target.closest("a")) location.hash = "#/iso/" + r.getAttribute("data-id"); };
        $("iso-by-dim").innerHTML = DIMS.map(function (d) {
          var ss = STDS.filter(function (x) { return x.dims.indexOf(d.id) >= 0; });
          return '<div class="card" style="border-left:4px solid ' + d.color + '"><h4>' + d.icon + " " + esc(L(d.name)) + ' <span class="muted" style="font-weight:600">' + ss.length + '</span></h4><div class="chips">' +
            ss.map(function (x) { return '<a class="chip" href="#/iso/' + x.id + '">' + esc(x.code.replace(/:\d{4}.*$/, "").replace(/ \(.*\)$/, "")) + "</a>"; }).join("") + "</div></div>";
        }).join("");
        document.querySelectorAll(".chips[data-key]").forEach(function (row) {
          var k = row.getAttribute("data-key");
          row.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-v") === state[k]); });
        });
      }
      document.querySelectorAll(".chips[data-key]").forEach(function (row) {
        row.addEventListener("click", function (ev) { var b = ev.target.closest(".chip"); if (!b) return; state[row.getAttribute("data-key")] = b.getAttribute("data-v"); draw(); });
      });
      bindLens(); draw();
    } };
  }

  function pageIsoStd(id) {
    var tt = t(), x = STD_BY[id];
    if (!x) return '<div class="wrap"><p class="empty">' + esc(tt.notFound) + ' <a href="#/iso">' + esc(tt.backIso) + "</a></p></div>";
    var ly = LAYER_BY[x.layer];
    var h = '<section class="law-hero" style="background:linear-gradient(135deg,#0E2A33,' + ly.color + ')"><div class="wrap"><a class="crumb" href="#/iso">' + esc(tt.backIso) + "</a>" +
      '<h1 style="margin-top:18px">' + esc(x.code) + '</h1><div class="official">' + esc(L(x.title)) + "</div>" +
      '<div class="tags"><span class="tag">' + esc(L(ly.name)) + '</span><span class="tag">' + esc(tt.kindLbl[x.kind] || x.kind) + '</span><span class="tag">' + esc(x.status === "dev" ? tt.dev : tt.pub) + "</span></div>" +
      '<a class="btn primary big-cta" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(tt.openIso) + "</a></div></section>";
    h += '<div class="wrap"><div class="detail"><article class="article">';
    h += '<section><h2><span class="num">01</span>' + esc(tt.about) + '</h2><p class="lede">' + esc(L(x.desc)) + "</p></section>";
    var oecd = []; x.stages.forEach(function (s) { (ISO2OECD[s] || []).forEach(function (o) { if (oecd.indexOf(o) < 0) oecd.push(o); }); });
    h += '<section><h2><span class="num">02</span>' + esc(tt.stagesUsed) + '</h2><div class="lbl-sm">ISO/IEC 5338</div><div class="lcbar lcbar-8">' +
      ISO.map(function (s) { return '<div class="' + (x.stages.indexOf(s.id) >= 0 ? "on" : "") + (s.aiSpecific ? " ai" : "") + '">' + esc(L(s.name)) + "</div>"; }).join("") +
      '</div><div class="lbl-sm" style="margin-top:14px">' + esc(tt.lensOecd) + '</div><div class="lcbar">' +
      OECD.map(function (s) { return '<div class="' + (oecd.indexOf(s.id) >= 0 ? "on" : "") + '">' + esc(L(s.name)) + "</div>"; }).join("") + "</div></section>";
    h += '<section><h2><span class="num">03</span>' + esc(tt.principles) + '</h2><div class="dchips">' + x.dims.map(function (d) { return dimChip(d, true); }).join("") + "</div></section>";
    var rel = TOOLS.filter(function (y) { return y.id === x.tool; }).concat(
      TOOLS.filter(function (y) { return y.id !== x.tool && dimsOf(y).some(function (d) { return x.dims.indexOf(d) >= 0; }); })
        .map(function (y) { return { y: y, n: dimsOf(y).filter(function (d) { return x.dims.indexOf(d) >= 0; }).length }; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 6).map(function (o) { return o.y; }));
    if (rel.length) h += '<section><h2><span class="num">04</span>' + esc(tt.relTools) + '</h2><div class="grid">' + rel.map(toolCard).join("") + "</div></section>";
    h += '<p class="muted small">' + esc(tt.isoStdNote) + "</p></article>";
    h += '<aside class="card facts"><dl><dt>' + esc(tt.layerLbl) + "</dt><dd>" + esc(L(ly.name)) + "</dd><dt>" + esc(tt.kindTitle) + "</dt><dd>" + esc(tt.kindLbl[x.kind] || x.kind) +
      "</dd><dt>" + esc(tt.statusLbl) + "</dt><dd>" + esc(x.status === "dev" ? tt.dev : tt.pub) + "</dd></dl><div style='height:14px'></div></aside></div></div>";
    return h;
  }

  function pageTrust(id) {
    var tt = t(), d = DIM_BY[id] || DIMS[0];
    var list = TOOLS.filter(function (x) { return dimsOf(x).indexOf(d.id) >= 0; });
    var h = '<section class="page-head trust-head" style="--c:' + d.color + '"><div class="wrap"><h1>' + esc(tt.trustTitle) + "</h1><p>" + esc(tt.trustSub) + '</p><div class="dchips" style="margin-top:18px">' +
      DIMS.map(function (x) { return dimChip(x.id, x.id === d.id); }).join("") + "</div></div></section>";
    var starters = list.slice().sort(function (a, b) { return (GUIDES[b.id] ? 1 : 0) - (GUIDES[a.id] ? 1 : 0) || (a.type === "oss" ? -1 : 0) - (b.type === "oss" ? -1 : 0); }).slice(0, 3);
    var pc = OECD.map(function (s) { return { s: s, n: list.filter(function (x) { return (x.stages || []).indexOf(s.id) >= 0; }).length }; }).sort(function (a, b) { return b.n - a.n; })[0];
    h += '<div class="wrap">' + kp([
      { k: tt.kHere, v: String(list.length), sub: esc(L(d.name)), href: "#/tools?dim=" + d.id, tone: "blue" },
      { k: tt.kStart, v: '<span class="kp-txt">' + starters.map(function (x) { return esc(x.name) + (GUIDES[x.id] ? " ✎" : ""); }).join(", ") + "</span>", sub: esc(tt.kStartSub), href: starters[0] ? "#/tool/" + starters[0].id : null, tone: "green" },
      pc ? { k: tt.kPeak, v: '<span class="kp-txt">' + esc(L(pc.s.name)) + "</span>", sub: esc(tt.nTools(pc.n)), tone: "amber" } : null
    ].filter(Boolean)) + "</div>";
    h += '<div class="wrap"><div class="detail"><article class="article">';
    h += '<section><h2 style="font-size:28px"><span class="bigicon" style="color:' + d.color + '">' + d.icon + "</span>" + esc(L(d.name)) + "</h2></section>";
    h += '<section><h2><span class="num">01</span>' + esc(tt.tWhat) + '</h2><p class="lede">' + esc(L(d.what)) + "</p></section>";
    h += '<section><h2><span class="num">02</span>' + esc(tt.tRules) + '</h2><ul class="duties">' + (d.rules[lang] || []).map(function (r) { return '<li style="border-left-color:' + d.color + '">' + esc(r) + "</li>"; }).join("") + "</ul></section>";
    h += '<section><h2><span class="num">03</span>' + esc(tt.tQuestions) + '</h2><ol class="oblig">' + (d.questions[lang] || []).map(function (q, i) { return '<li><b style="background:' + d.color + '">' + (i + 1) + "</b><span>" + esc(q) + "</span></li>"; }).join("") + "</ol></section>";
    // lifecycle heat
    var max = 1, counts = STAGES.map(function (s) { var n = list.filter(function (x) { return stagesOf(x).indexOf(s.id) >= 0; }).length; if (n > max) max = n; return n; });
    h += '<section><h2><span class="num">04</span>' + esc(tt.tWhere) + "</h2>" + lensToggle() + '<div class="heat' + (STAGES.length > 6 ? " heat-8" : "") + '">' + STAGES.map(function (s, i) {
      var a = counts[i] / max;
      return '<div style="background:color-mix(in srgb,' + d.color + " " + Math.round(8 + a * 70) + '%,var(--card))' + (a > 0.55 ? ";color:#fff" : "") + '"><b>' + counts[i] + "</b><span>" + esc(L(s.name)) + "</span></div>";
    }).join("") + "</div></section>";
    h += '<section><h2><span class="num">05</span>' + esc(tt.tTools) + ' <span class="muted" style="font-size:15px;font-weight:600">' + esc(tt.nTools(list.length)) + '</span></h2><div class="grid">' + list.map(toolCard).join("") +
      '</div><p class="muted small" style="margin-top:10px">' + esc(tt.trustNote) + "</p></section>";
    h += "</article>";
    // side: other dims
    h += '<aside class="card facts"><div class="side-vis" style="border-top:0;margin-top:0"><h4>' + esc(tt.vTypesHere) + "</h4>" + CH.donut(TYPES.map(function (ty) { return { v: list.filter(function (x) { return x.type === ty; }).length, color: TYPE_COLOR[ty], label: tt.type[ty] }; }), { n: list.length, label: tt.vTools }) + "</div><dl>" + DIMS.map(function (x) {
      var n = TOOLS.filter(function (y) { return dimsOf(y).indexOf(x.id) >= 0; }).length;
      return '<dt style="margin-top:10px"><a href="#/trust/' + x.id + '" style="text-decoration:none;color:' + (x.id === d.id ? x.color : "inherit") + '">' + x.icon + " " + esc(L(x.name)) + "</a></dt><dd class=\"muted small\" style=\"font-weight:500\">" + esc(tt.nTools(n)) + "</dd>";
    }).join("") + "</dl><div style='height:14px'></div></aside></div></div>";
    return { html: h, after: bindLens };
  }

  /* ---------- router ---------- */
  function parseHash() {
    var raw = (location.hash || "#/").slice(1), parts = raw.split("?"), params = {};
    (parts[1] || "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); });
    return { path: parts[0] || "/", params: params };
  }
  function render(keepScroll) {
    var tt = t(), r = parseHash(), app = $("app"), out, name = "home", m;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var v = tt[el.getAttribute("data-i18n")]; if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll(".lang button").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-lang") === lang); });
    document.title = tt.brand;
    if (r.path === "/tools") { out = pageTools(r.params); name = "tools"; }
    else if ((m = r.path.match(/^\/tool\/(.+)$/))) { out = pageTool(m[1]); name = "tools"; if (BY_ID[m[1]]) document.title = BY_ID[m[1]].name + " · " + tt.brand; }
    else if (r.path === "/map") { out = pageMap(); name = "map"; }
    else if ((m = r.path.match(/^\/trust(?:\/(.+))?$/))) { out = pageTrust(m[1]); name = "trust"; }
    else if (r.path === "/iso") { out = pageIso(); name = "iso"; }
    else if ((m = r.path.match(/^\/iso\/(.+)$/))) { out = pageIsoStd(m[1]); name = "iso"; }
    else { out = pageHome(); }
    document.querySelectorAll("#nav-links a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-route") === name); });
    if (typeof out === "string") app.innerHTML = '<div class="fade">' + out + "</div>";
    else { app.innerHTML = '<div class="fade">' + out.html + "</div>"; out.after(); }
    sectionNav(name, r);
    if (!keepScroll) window.scrollTo(0, 0);
    if (r.params.go) { var tgt = document.getElementById("sec-" + r.params.go); if (tgt) setTimeout(function () { window.scrollTo(0, tgt.getBoundingClientRect().top + window.scrollY - 120); }, 30); }
  }
  function sectionNav(name, r) {
    var old = document.getElementById("totop"); if (old) old.remove();
    if (name === "home" || r.path === "/tools") return;
    var heads = [].slice.call(document.querySelectorAll("#app .article > section > h2, #app section.block > .sec-head h2"));
    heads = heads.filter(function (h) { return h.querySelector(".num") || h.closest(".sec-head"); });
    if (heads.length < 3) return;
    var items = heads.map(function (h, i) {
      var sec = h.closest("section"); if (!sec.id) sec.id = "s" + i;
      var txt = h.cloneNode(true); [].forEach.call(txt.querySelectorAll(".num,.muted,.bigicon"), function (n) { n.remove(); });
      return '<a href="#" data-to="' + sec.id + '">' + esc(txt.textContent.trim()) + "</a>";
    });
    var bar = document.createElement("nav"); bar.className = "onpage";
    bar.innerHTML = '<div class="wrap"><span class="lbl">' + esc(t().onPage) + "</span>" + items.join("") + "</div>";
    var anchor = document.querySelector("#app .page-head, #app .law-hero");
    if (anchor) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    bar.addEventListener("click", function (ev) {
      var a = ev.target.closest("a[data-to]"); if (!a) return; ev.preventDefault();
      var el = document.getElementById(a.getAttribute("data-to")); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
    });
    var top = document.createElement("button"); top.id = "totop"; top.className = "totop"; top.textContent = "↑"; top.title = t().toTop;
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(top);
  }
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem("toolkit-lang", lang); } catch (e) {}
      render(true);
    });
  });
  window.addEventListener("hashchange", function () { render(false); });
  render(false);
})();
