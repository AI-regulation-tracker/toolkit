/* Step-by-step usage guides and worksheets for selected tools.
   Each guide: time, who, output, before[], steps[{t,d,code?,rec?}], read[], worksheet[{id,ko,en,kind}], pitfalls[], sources[{label,url}] */
window.TOOL_GUIDES = {

  aif360: {
    added: "2026-12-07",
    time: { ko: "2~4시간 (데이터 준비 상태에 따라)", en: "2–4 hours, depending on data readiness" },
    who: { ko: "데이터 과학자 + 도메인 담당자(보호 속성·유리한 결과 정의)", en: "Data scientist plus a domain owner (to define protected attributes and the favourable outcome)" },
    output: { ko: "그룹별 공정성 지표표, 완화 전후 비교, 편향 평가 기록", en: "Fairness metrics by group, before/after mitigation comparison, a bias assessment record" },
    before: [
      { ko: "보호 속성(예: 성별, 연령대)과 그 값 중 '특권 그룹'·'비특권 그룹'을 정합니다. 법적·도메인 근거를 함께 적어 두세요.", en: "Choose the protected attributes (e.g. sex, age band) and which values form the privileged and unprivileged groups. Write down the legal or domain reason." },
      { ko: "'유리한 결과'(favorable label)가 무엇인지 정합니다. 예: 대출 승인 = 1.", en: "Define the favourable outcome (favorable label), e.g. loan approved = 1." },
      { ko: "이진 분류 문제인지 확인합니다. AIF360의 기본 지표는 이진 라벨을 전제로 합니다.", en: "Confirm the task is binary classification; AIF360's core metrics assume a binary label." },
      { ko: "설치: pip install aif360 (일부 알고리즘은 추가 패키지가 필요)", en: "Install: pip install aif360 (some algorithms need extra packages)" }
    ],
    steps: [
      { t: { ko: "데이터를 BinaryLabelDataset으로 변환", en: "Wrap your data as a BinaryLabelDataset" },
        d: { ko: "pandas 데이터프레임을 AIF360 형식으로 감쌉니다. 라벨 열과 보호 속성 열 이름을 지정합니다.", en: "Wrap a pandas DataFrame in AIF360's format, naming the label column and protected-attribute columns." },
        code: "from aif360.datasets import BinaryLabelDataset\n\nds = BinaryLabelDataset(\n    df=df,                       # numeric columns only\n    label_names=['approved'],\n    protected_attribute_names=['sex'],\n    favorable_label=1, unfavorable_label=0)\n\npriv   = [{'sex': 1}]\nunpriv = [{'sex': 0}]",
        rec: { ko: "보호 속성, 특권/비특권 그룹 정의", en: "Protected attribute and group definitions" } },
      { t: { ko: "학습 데이터 자체의 편향 측정", en: "Measure bias in the training data" },
        d: { ko: "모델을 만들기 전에 데이터의 결과 분포가 그룹 간에 얼마나 다른지 봅니다.", en: "Before training, check how differently outcomes are distributed across groups in the data itself." },
        code: "from aif360.metrics import BinaryLabelDatasetMetric\n\nm = BinaryLabelDatasetMetric(ds, unprivileged_groups=unpriv,\n                             privileged_groups=priv)\nprint('Statistical parity difference:', m.statistical_parity_difference())\nprint('Disparate impact:', m.disparate_impact())",
        rec: { ko: "데이터 단계 SPD, DI 값", en: "Data-stage SPD and DI values" } },
      { t: { ko: "모델 예측의 편향 측정", en: "Measure bias in the model's predictions" },
        d: { ko: "테스트셋에 예측 라벨을 넣은 사본을 만들고, 실제 라벨과 비교해 오류율 기반 지표를 계산합니다.", en: "Copy the test set, insert the model's predicted labels, and compare with the true labels to get error-rate-based metrics." },
        code: "from aif360.metrics import ClassificationMetric\n\npred = test.copy(); pred.labels = model.predict(X_test).reshape(-1, 1)\ncm = ClassificationMetric(test, pred, unprivileged_groups=unpriv,\n                          privileged_groups=priv)\nprint('Disparate impact:', cm.disparate_impact())\nprint('Equal opportunity diff:', cm.equal_opportunity_difference())\nprint('Average odds diff:', cm.average_odds_difference())",
        rec: { ko: "모델 단계 DI, EOD, AOD 값", en: "Model-stage DI, EOD and AOD values" } },
      { t: { ko: "기준과 비교해 판정", en: "Compare against your thresholds" },
        d: { ko: "아래 '결과 해석' 기준(또는 조직이 정한 기준)으로 통과/주의/실패를 판정합니다. 기준은 측정 전에 미리 정해 두는 것이 원칙입니다.", en: "Rate each metric pass / watch / fail using the reading guide below or your organisation's own thresholds. Set thresholds before you measure." },
        rec: { ko: "지표별 판정과 근거", en: "Rating per metric and the reason" } },
      { t: { ko: "필요하면 완화 알고리즘 적용", en: "Apply a mitigation if needed" },
        d: { ko: "전처리(Reweighing), 학습 중(Adversarial Debiasing 등), 후처리(Reject Option 등) 중 선택합니다. 가장 간단한 것은 Reweighing으로, 그룹·라벨 조합별 가중치를 조정합니다.", en: "Pick pre-processing (Reweighing), in-processing (e.g. Adversarial Debiasing) or post-processing (e.g. Reject Option). Reweighing is the simplest: it re-weights each group–label combination." },
        code: "from aif360.algorithms.preprocessing import Reweighing\n\nrw = Reweighing(unprivileged_groups=unpriv, privileged_groups=priv)\nds_rw = rw.fit_transform(train)\nmodel.fit(X_train, y_train, sample_weight=ds_rw.instance_weights)",
        rec: { ko: "선택한 완화 방법과 이유", en: "Mitigation chosen and why" } },
      { t: { ko: "재측정하고 성능 영향 확인", en: "Re-measure and check the accuracy cost" },
        d: { ko: "3단계를 다시 실행해 공정성 지표와 정확도를 완화 전과 비교합니다. 성능 하락이 허용 범위인지 담당자와 합의합니다.", en: "Re-run step 3 and compare fairness metrics and accuracy with the pre-mitigation results. Agree with the owner whether any accuracy loss is acceptable." },
        rec: { ko: "완화 전후 비교표, 승인자", en: "Before/after table and who approved it" } }
    ],
    read: [
      { ko: "Disparate impact (DI): 비특권 그룹의 유리한 결과 비율 ÷ 특권 그룹의 비율. 1이면 동일. 흔히 0.8~1.25를 허용 범위로 씁니다(미국 고용 분야의 '4/5 규칙'에서 온 경험칙이며 법적 기준은 아님).", en: "Disparate impact (DI): favourable rate of the unprivileged group ÷ that of the privileged group. 1 means equal. 0.8–1.25 is a common tolerance (a rule of thumb from the US 'four-fifths rule' in hiring, not a universal legal threshold)." },
      { ko: "Statistical parity difference (SPD): 두 비율의 차이. 0이면 동일, 음수면 비특권 그룹이 불리. ±0.1 이내를 기준으로 쓰는 경우가 많습니다.", en: "Statistical parity difference (SPD): the difference of the two rates. 0 is equal; negative means the unprivileged group is worse off. Within ±0.1 is a common working range." },
      { ko: "Equal opportunity difference (EOD): 실제로 자격이 있는 사람 중 승인되는 비율(TPR)의 그룹 간 차이. 0에 가까울수록 좋습니다.", en: "Equal opportunity difference (EOD): the gap in true positive rate — how often truly qualified people are approved — between groups. Closer to 0 is better." },
      { ko: "지표들은 서로 동시에 만족되기 어렵습니다. 서비스 맥락에 맞는 지표 1~2개를 주 지표로 정하세요.", en: "These metrics usually can't all be satisfied at once. Pick one or two primary metrics that fit the use case." }
    ],
    worksheet: [
      { id: "system", kind: "text", ko: "대상 시스템·모델 이름", en: "System / model name" },
      { id: "attr", kind: "text", ko: "보호 속성과 그룹 정의 (특권 / 비특권)", en: "Protected attribute and groups (privileged / unprivileged)" },
      { id: "fav", kind: "text", ko: "유리한 결과(favorable label)", en: "Favourable outcome" },
      { id: "thr", kind: "text", ko: "사전에 정한 기준 (예: DI 0.8~1.25, SPD ±0.1)", en: "Thresholds set in advance (e.g. DI 0.8–1.25, SPD ±0.1)" },
      { id: "data", kind: "area", ko: "데이터 단계 결과 (SPD, DI)", en: "Data-stage results (SPD, DI)" },
      { id: "model", kind: "area", ko: "모델 단계 결과 (DI, EOD, AOD)", en: "Model-stage results (DI, EOD, AOD)" },
      { id: "mit", kind: "area", ko: "적용한 완화 방법과 완화 후 결과", en: "Mitigation applied and post-mitigation results" },
      { id: "acc", kind: "text", ko: "정확도 변화 (전 → 후)", en: "Accuracy change (before → after)" },
      { id: "c1", kind: "check", ko: "기준을 측정 전에 문서화했다", en: "Thresholds were documented before measuring" },
      { id: "c2", kind: "check", ko: "교차 그룹(예: 성별×연령)도 확인했다", en: "Intersectional groups (e.g. sex × age) were checked" },
      { id: "c3", kind: "check", ko: "결과와 잔여 위험을 책임자가 승인했다", en: "An accountable owner signed off on results and residual risk" },
      { id: "owner", kind: "text", ko: "검토자 / 승인일", en: "Reviewer / approval date" }
    ],
    pitfalls: [
      { ko: "보호 속성을 학습 특성에서 뺐다고 편향이 사라지지 않습니다. 우편번호 같은 대리 변수가 남아 있을 수 있습니다.", en: "Dropping the protected attribute from features doesn't remove bias — proxies such as postcode can remain." },
      { ko: "그룹 표본이 작으면 지표가 크게 흔들립니다. 그룹별 표본 수를 함께 기록하세요.", en: "Small groups make metrics unstable; record the sample size per group." },
      { ko: "BinaryLabelDataset은 숫자형 열만 받습니다. 범주형 변수는 미리 인코딩하세요.", en: "BinaryLabelDataset only accepts numeric columns; encode categoricals first." }
    ],
    sources: [
      { label: "BinaryLabelDatasetMetric (AIF360 docs)", url: "https://aif360.readthedocs.io/en/v0.3.0/modules/generated/aif360.metrics.BinaryLabelDatasetMetric.html" },
      { label: "ClassificationMetric (AIF360 docs)", url: "https://aif360.readthedocs.io/en/stable/modules/generated/aif360.metrics.ClassificationMetric.html" },
      { label: "Reweighing (AIF360 docs)", url: "https://aif360.readthedocs.io/en/latest/modules/generated/aif360.algorithms.preprocessing.Reweighing.html" }
    ]
  },

  fairlearn: {
    added: "2026-12-07",
    time: { ko: "1~3시간", en: "1–3 hours" },
    who: { ko: "데이터 과학자 + 서비스 담당자", en: "Data scientist plus the service owner" },
    output: { ko: "그룹별 성능표(MetricFrame), 격차 요약, 필요 시 완화 모델", en: "A per-group performance table (MetricFrame), gap summary, and a mitigated model if needed" },
    before: [
      { ko: "이 시스템에서 생길 수 있는 피해 유형을 먼저 정합니다: 기회·자원 배분의 불균형(allocation)인지, 서비스 품질의 차이(quality of service)인지.", en: "Decide which harm matters: unequal allocation of opportunities or resources, or unequal quality of service." },
      { ko: "그 피해를 드러내는 성능 지표를 고릅니다. 예: 대출 = 선택률·위양성률, 음성인식 = 그룹별 오류율.", en: "Choose metrics that reveal that harm, e.g. lending = selection rate and false-positive rate; speech recognition = per-group error rate." },
      { ko: "설치: pip install fairlearn", en: "Install: pip install fairlearn" }
    ],
    steps: [
      { t: { ko: "MetricFrame으로 그룹별 지표 계산", en: "Compute per-group metrics with MetricFrame" },
        d: { ko: "여러 지표를 한 번에 넣고, 민감 특성별로 나눠 계산합니다. count를 함께 넣어 그룹 크기도 확인합니다.", en: "Pass several metrics at once and split them by sensitive feature. Include count to see group sizes." },
        code: "from fairlearn.metrics import MetricFrame, selection_rate, count, \\\n    false_positive_rate, false_negative_rate\nfrom sklearn.metrics import accuracy_score\n\nmf = MetricFrame(\n    metrics={'accuracy': accuracy_score, 'selection_rate': selection_rate,\n             'fpr': false_positive_rate, 'fnr': false_negative_rate,\n             'count': count},\n    y_true=y_test, y_pred=y_pred,\n    sensitive_features=A_test)       # e.g. df['sex']\nprint(mf.overall)\nprint(mf.by_group)",
        rec: { ko: "그룹별 지표표", en: "Per-group metrics table" } },
      { t: { ko: "격차 요약", en: "Summarise the gaps" },
        d: { ko: "difference()는 그룹 간 최대 차이, ratio()는 최소 비율을 줍니다. 가장 나쁜 그룹 값(group_min/group_max)도 확인합니다.", en: "difference() gives the largest gap between groups and ratio() the smallest ratio. Also check the worst group's value (group_min / group_max)." },
        code: "print(mf.difference())   # largest between-group gap\nprint(mf.ratio())        # smallest between-group ratio\nprint(mf.group_min())",
        rec: { ko: "지표별 최대 격차와 최악 그룹", en: "Largest gap and worst group per metric" } },
      { t: { ko: "교차 그룹 확인", en: "Check intersections" },
        d: { ko: "민감 특성을 여러 열로 넘기면 교차 그룹(예: 여성×20대)별로 계산됩니다. 단일 속성에서 안 보이던 격차가 자주 드러납니다.", en: "Pass several sensitive columns to get intersectional groups (e.g. women aged 20–29). Gaps hidden in single attributes often show up here." },
        code: "mf2 = MetricFrame(metrics=accuracy_score, y_true=y_test, y_pred=y_pred,\n                  sensitive_features=df_test[['sex', 'age_band']])",
        rec: { ko: "교차 그룹 중 최악 그룹", en: "Worst intersectional group" } },
      { t: { ko: "완화가 필요하면 제약 조건을 걸어 재학습", en: "If needed, retrain under a fairness constraint" },
        d: { ko: "ExponentiatedGradient에 DemographicParity나 EqualizedOdds 제약을 걸어 재학습하거나, ThresholdOptimizer로 그룹별 임계값을 조정합니다. 그룹별 임계값은 법적으로 허용되는지 먼저 확인하세요.", en: "Retrain with ExponentiatedGradient under a DemographicParity or EqualizedOdds constraint, or use ThresholdOptimizer for group-specific thresholds. Check first that group-specific thresholds are legally allowed in your context." },
        code: "from fairlearn.reductions import ExponentiatedGradient, EqualizedOdds\n\nmitigator = ExponentiatedGradient(estimator, constraints=EqualizedOdds())\nmitigator.fit(X_train, y_train, sensitive_features=A_train)\ny_pred_m = mitigator.predict(X_test)",
        rec: { ko: "완화 방법과 완화 후 지표", en: "Mitigation and post-mitigation metrics" } },
      { t: { ko: "결과를 문서화하고 승인받기", en: "Document and get sign-off" },
        d: { ko: "격차의 크기, 원인 추정, 남은 위험, 채택한 모델을 기록합니다. 모델 카드나 영향평가 문서에 그대로 옮길 수 있습니다.", en: "Record the size of the gaps, likely causes, residual risk and the chosen model. This drops straight into a model card or impact assessment." },
        rec: { ko: "최종 판단과 승인자", en: "Final decision and approver" } }
    ],
    read: [
      { ko: "difference(): 0에 가까울수록 그룹 간 차이가 작습니다. 선택률 차이는 흔히 0.1 이내를 목표로 합니다(조직별 기준 필요).", en: "difference(): closer to 0 means smaller gaps. A selection-rate gap under 0.1 is a common target, but set your own." },
      { ko: "ratio(): 1에 가까울수록 좋습니다. 선택률 비율 0.8 이상을 경험칙으로 쓰는 경우가 많습니다.", en: "ratio(): closer to 1 is better. A selection-rate ratio of at least 0.8 is a common rule of thumb." },
      { ko: "공정성 지표는 측정 도구일 뿐, 공정하다는 증명이 아닙니다. Fairlearn 문서도 사회·기술적 맥락 검토를 함께 하라고 권합니다.", en: "Fairness metrics measure; they don't prove a system is fair. Fairlearn's own guidance stresses reviewing the socio-technical context too." }
    ],
    worksheet: [
      { id: "system", kind: "text", ko: "대상 시스템·모델", en: "System / model" },
      { id: "harm", kind: "text", ko: "우려하는 피해 유형 (배분 / 서비스 품질)", en: "Harm of concern (allocation / quality of service)" },
      { id: "sf", kind: "text", ko: "민감 특성과 그룹 구성", en: "Sensitive features and groups" },
      { id: "metrics", kind: "text", ko: "선택한 지표와 기준", en: "Metrics chosen and thresholds" },
      { id: "res", kind: "area", ko: "by_group 결과 요약 (최대 격차, 최악 그룹)", en: "by_group summary (largest gap, worst group)" },
      { id: "inter", kind: "area", ko: "교차 그룹 결과", en: "Intersectional results" },
      { id: "mit", kind: "area", ko: "완화 방법과 완화 후 결과", en: "Mitigation and results after" },
      { id: "c1", kind: "check", ko: "그룹별 표본 수를 확인했다", en: "Group sample sizes were checked" },
      { id: "c2", kind: "check", ko: "영향받는 이해관계자 관점을 검토에 반영했다", en: "Affected stakeholders' perspectives were considered" },
      { id: "c3", kind: "check", ko: "결과를 모델 카드/영향평가 문서에 반영했다", en: "Results were added to the model card / impact assessment" },
      { id: "owner", kind: "text", ko: "검토자 / 승인일", en: "Reviewer / approval date" }
    ],
    pitfalls: [
      { ko: "전체 정확도가 높아도 특정 그룹의 오류율이 몇 배 높을 수 있습니다. overall만 보고 끝내지 마세요.", en: "High overall accuracy can hide a group with several times the error rate. Don't stop at overall." },
      { ko: "제약 조건 완화는 다른 그룹의 성능을 떨어뜨릴 수 있습니다. 완화 후에도 모든 그룹을 다시 확인하세요.", en: "Constraint-based mitigation can lower performance for other groups; re-check every group afterwards." }
    ],
    sources: [
      { label: "Performing a fairness assessment (Fairlearn user guide)", url: "https://fairlearn.org/main/user_guide/assessment/perform_fairness_assessment.html" },
      { label: "MetricFrame API (Fairlearn)", url: "https://fairlearn.org/main/api_reference/generated/fairlearn.metrics.MetricFrame.html" }
    ]
  },

  shap: {
    added: "2026-12-07",
    time: { ko: "1~2시간 (모델 크기에 따라 계산이 오래 걸릴 수 있음)", en: "1–2 hours (computation can be slow for large models)" },
    who: { ko: "데이터 과학자, 결과 설명은 서비스·법무 담당자와 함께", en: "Data scientist; explanations reviewed with service and legal owners" },
    output: { ko: "전역 중요도 그림, 개별 예측 설명, 설명가능성 기록", en: "Global importance plots, individual prediction explanations, an explainability record" },
    before: [
      { ko: "누구에게 무엇을 설명해야 하는지 정합니다: 개발자(디버깅), 감사인(전체 동작), 영향받는 개인(개별 결정).", en: "Decide who needs which explanation: developers (debugging), auditors (overall behaviour), affected individuals (a single decision)." },
      { ko: "배경 데이터(background)로 쓸 대표 표본(예: 100~1,000건)을 준비합니다.", en: "Prepare a representative background sample (e.g. 100–1,000 rows)." },
      { ko: "설치: pip install shap", en: "Install: pip install shap" }
    ],
    steps: [
      { t: { ko: "Explainer 만들고 SHAP 값 계산", en: "Create an explainer and compute SHAP values" },
        d: { ko: "shap.Explainer는 모델 유형에 맞는 알고리즘을 자동으로 고릅니다(트리 모델이면 빠른 TreeExplainer).", en: "shap.Explainer picks an algorithm suited to the model automatically (the fast TreeExplainer for tree models)." },
        code: "import shap\n\nexplainer = shap.Explainer(model, X_background)\nshap_values = explainer(X_test)",
        rec: { ko: "사용한 Explainer와 배경 데이터", en: "Explainer and background data used" } },
      { t: { ko: "전역 설명: 어떤 특성이 중요한가", en: "Global view: which features matter" },
        d: { ko: "beeswarm은 특성별 영향의 크기와 방향을, bar는 평균 중요도를 보여 줍니다.", en: "The beeswarm plot shows the size and direction of each feature's effect; the bar plot shows mean importance." },
        code: "shap.plots.beeswarm(shap_values)\nshap.plots.bar(shap_values)",
        rec: { ko: "상위 5개 특성", en: "Top 5 features" } },
      { t: { ko: "민감·대리 변수 점검", en: "Check sensitive and proxy features" },
        d: { ko: "상위 특성에 보호 속성이나 그 대리 변수(우편번호, 이름 등)가 있는지 봅니다. 있으면 공정성 평가(Fairlearn·AIF360)로 넘깁니다.", en: "Look for protected attributes or their proxies (postcode, name, etc.) among the top features. If present, hand over to a fairness assessment (Fairlearn, AIF360)." },
        code: "shap.plots.scatter(shap_values[:, 'postcode'], color=shap_values)",
        rec: { ko: "발견된 대리 변수와 조치", en: "Proxy features found and action" } },
      { t: { ko: "개별 설명: 이 결정은 왜 나왔나", en: "Local view: why this decision" },
        d: { ko: "waterfall 그림은 기준값에서 최종 예측까지 각 특성이 얼마나 더하고 뺐는지 보여 줍니다. 이의제기·설명 요구 대응에 씁니다.", en: "The waterfall plot shows how each feature pushed the prediction up or down from the base value. Use it to answer explanation requests and appeals." },
        code: "shap.plots.waterfall(shap_values[0])",
        rec: { ko: "대표 사례 2~3건의 설명", en: "Explanations for 2–3 representative cases" } },
      { t: { ko: "설명을 사람이 읽을 문장으로", en: "Turn it into plain language" },
        d: { ko: "영향받는 사람에게는 그림 대신 '가장 큰 영향을 준 요인 3가지'를 쉬운 말로 제공합니다. 법무 담당자와 문구를 검토하세요.", en: "For affected people, give the 'three biggest factors' in plain words instead of a plot. Review the wording with legal." },
        rec: { ko: "설명 문구 예시", en: "Example explanation wording" } }
    ],
    read: [
      { ko: "SHAP 값은 '이 예측을 기준값에서 얼마나 움직였는가'입니다. 인과관계가 아니라 모델이 그 특성에 기대는 정도입니다.", en: "A SHAP value is how far a feature moved this prediction from the base value. It shows reliance, not causation." },
      { ko: "특성들이 강하게 상관되어 있으면 중요도가 그 사이에 나뉘어 각각 작게 보일 수 있습니다.", en: "Strongly correlated features can split importance between them, so each looks smaller than it is." }
    ],
    worksheet: [
      { id: "system", kind: "text", ko: "대상 모델", en: "Model" },
      { id: "aud", kind: "text", ko: "설명 대상 (개발자 / 감사인 / 개인)", en: "Audience (developers / auditors / individuals)" },
      { id: "top", kind: "area", ko: "전역 상위 특성과 해석", en: "Top global features and interpretation" },
      { id: "proxy", kind: "area", ko: "민감·대리 변수 점검 결과", en: "Sensitive / proxy feature check" },
      { id: "local", kind: "area", ko: "개별 사례 설명 요약", en: "Individual case explanations" },
      { id: "c1", kind: "check", ko: "배경 데이터가 운영 데이터를 대표한다", en: "Background data represents production data" },
      { id: "c2", kind: "check", ko: "설명 문구를 비전문가가 이해할 수 있는지 확인했다", en: "Wording was tested for non-experts" },
      { id: "c3", kind: "check", ko: "설명 결과를 모델 카드에 반영했다", en: "Results were added to the model card" },
      { id: "owner", kind: "text", ko: "검토자 / 날짜", en: "Reviewer / date" }
    ],
    pitfalls: [
      { ko: "SHAP 설명은 모델을 설명할 뿐, 모델이 옳다는 근거가 아닙니다.", en: "SHAP explains the model; it does not show the model is right." },
      { ko: "모델 불문(Kernel 등) 방식은 매우 느립니다. 표본을 줄여 시작하세요.", en: "Model-agnostic methods (e.g. Kernel) are slow; start with a small sample." }
    ],
    sources: [
      { label: "SHAP API reference", url: "https://shap.readthedocs.io/en/latest/api.html" },
      { label: "Beeswarm plot example (SHAP docs)", url: "https://shap.readthedocs.io/en/latest/example_notebooks/api_examples/plots/beeswarm.html" }
    ]
  },

  presidio: {
    added: "2026-12-07",
    time: { ko: "반나절 (한국어 인식기 추가 시 더 걸림)", en: "Half a day (longer if you add Korean recognisers)" },
    who: { ko: "데이터 엔지니어 + 개인정보 담당자", en: "Data engineer plus the privacy officer" },
    output: { ko: "개인정보 탐지 결과, 비식별 처리된 데이터, 탐지 성능 기록", en: "PII detection results, de-identified data, a detection-quality record" },
    before: [
      { ko: "어떤 개인정보 유형을 찾아야 하는지 목록을 만듭니다(이름, 전화번호, 이메일, 주민등록번호 등).", en: "List the PII types you must find (names, phone numbers, emails, national ID numbers, etc.)." },
      { ko: "처리 방식을 정합니다: 삭제, 마스킹, 대체(가명), 암호화.", en: "Decide the treatment: redact, mask, replace (pseudonymise) or encrypt." },
      { ko: "설치: pip install presidio-analyzer presidio-anonymizer, python -m spacy download en_core_web_lg", en: "Install: pip install presidio-analyzer presidio-anonymizer, then python -m spacy download en_core_web_lg" }
    ],
    steps: [
      { t: { ko: "개인정보 탐지", en: "Detect PII" },
        d: { ko: "AnalyzerEngine이 정규식·개체명 인식 등으로 개인정보 위치와 유형, 신뢰도를 찾습니다.", en: "AnalyzerEngine uses regex, named-entity recognition and other logic to find each PII item, its type and a confidence score." },
        code: "from presidio_analyzer import AnalyzerEngine\n\nanalyzer = AnalyzerEngine()\nresults = analyzer.analyze(text=text, language='en')\nfor r in results: print(r.entity_type, r.start, r.end, r.score)",
        rec: { ko: "탐지된 유형과 건수", en: "Types found and counts" } },
      { t: { ko: "국내 개인정보용 인식기 추가", en: "Add recognisers for local identifiers" },
        d: { ko: "기본 인식기는 영어·미국 형식 중심입니다. 주민등록번호, 국내 전화번호 등은 PatternRecognizer로 직접 추가해야 합니다. 한국어 이름 인식에는 별도의 한국어 NLP 모델이 필요합니다.", en: "Built-in recognisers focus on English and US formats. Add local identifiers (e.g. Korean resident numbers, local phone formats) with a PatternRecognizer. Korean names need a Korean NLP model." },
        code: "from presidio_analyzer import Pattern, PatternRecognizer\n\nrrn = PatternRecognizer(supported_entity='KR_RRN',\n    patterns=[Pattern('KR_RRN', r'\\b\\d{6}-[1-4]\\d{6}\\b', 0.8)])\nanalyzer.registry.add_recognizer(rrn)",
        rec: { ko: "추가한 인식기 목록", en: "Custom recognisers added" } },
      { t: { ko: "비식별 처리", en: "De-identify" },
        d: { ko: "AnonymizerEngine에 탐지 결과를 넘기고, 유형별 처리 방식(replace, mask, redact, hash, encrypt)을 지정합니다.", en: "Pass the detection results to AnonymizerEngine and set an operator per type (replace, mask, redact, hash, encrypt)." },
        code: "from presidio_anonymizer import AnonymizerEngine\nfrom presidio_anonymizer.entities import OperatorConfig\n\nanon = AnonymizerEngine()\nout = anon.anonymize(text=text, analyzer_results=results,\n    operators={'DEFAULT': OperatorConfig('replace', {'new_value': '<PII>'})})\nprint(out.text)",
        rec: { ko: "유형별 처리 방식", en: "Treatment per type" } },
      { t: { ko: "탐지 성능 검증", en: "Validate detection quality" },
        d: { ko: "사람이 라벨링한 표본(예: 200건)으로 놓친 것(재현율)과 잘못 잡은 것(정밀도)을 셉니다. 놓친 개인정보가 가장 큰 위험입니다.", en: "Use a hand-labelled sample (e.g. 200 records) to count misses (recall) and false alarms (precision). Misses are the main risk." },
        rec: { ko: "유형별 재현율·정밀도", en: "Recall and precision per type" } },
      { t: { ko: "파이프라인에 넣고 기록", en: "Put it in the pipeline and record it" },
        d: { ko: "학습 데이터 수집과 로그 저장 단계에 적용하고, 처리 내역을 개인정보 처리 기록에 남깁니다.", en: "Apply it at training-data intake and log storage, and record the processing in your privacy records." },
        rec: { ko: "적용 위치와 기록 위치", en: "Where it runs and where it's recorded" } }
    ],
    read: [
      { ko: "score는 인식기의 확신도입니다. 임계값을 낮추면 더 많이 잡지만 오탐도 늘어납니다. 개인정보 보호 목적이면 재현율을 우선하세요.", en: "score is the recogniser's confidence. A lower threshold catches more but adds false alarms; for privacy, favour recall." },
      { ko: "Presidio는 자동 탐지 보조 도구입니다. 문서 스스로도 모든 개인정보를 찾는다고 보장하지 않으므로 추가 보호 조치가 필요합니다.", en: "Presidio is an aid, not a guarantee: its own docs warn it may not find all PII, so keep additional safeguards." }
    ],
    worksheet: [
      { id: "data", kind: "text", ko: "대상 데이터 (출처, 형식, 규모)", en: "Data in scope (source, format, size)" },
      { id: "types", kind: "area", ko: "찾아야 할 개인정보 유형", en: "PII types to find" },
      { id: "custom", kind: "area", ko: "추가한 인식기", en: "Custom recognisers" },
      { id: "ops", kind: "area", ko: "유형별 처리 방식", en: "Treatment per type" },
      { id: "qa", kind: "area", ko: "검증 결과 (재현율 / 정밀도)", en: "Validation results (recall / precision)" },
      { id: "c1", kind: "check", ko: "국내 식별번호 형식을 탐지 대상에 포함했다", en: "Local ID formats are covered" },
      { id: "c2", kind: "check", ko: "사람이 라벨링한 표본으로 검증했다", en: "Validated on a hand-labelled sample" },
      { id: "c3", kind: "check", ko: "개인정보 담당자가 처리 방식을 승인했다", en: "The privacy officer approved the treatment" },
      { id: "owner", kind: "text", ko: "검토자 / 날짜", en: "Reviewer / date" }
    ],
    pitfalls: [
      { ko: "한국어 텍스트에 영어 모델을 그대로 쓰면 이름·주소를 거의 놓칩니다.", en: "Running the English model on Korean text misses most names and addresses." },
      { ko: "가명처리(replace)된 데이터도 다른 정보와 결합하면 재식별될 수 있습니다.", en: "Pseudonymised data can still be re-identified when combined with other data." }
    ],
    sources: [
      { label: "Getting started with text de-identification (Presidio)", url: "https://microsoft.github.io/presidio/getting_started/getting_started_text" },
      { label: "Presidio Analyzer", url: "https://microsoft.github.io/presidio/analyzer" },
      { label: "Presidio Anonymizer", url: "https://microsoft.github.io/presidio/anonymizer" }
    ]
  },

  "canada-aia": {
    added: "2026-12-07",
    time: { ko: "질문지 작성 1~2시간, 자료 수집 포함 며칠", en: "1–2 hours for the questionnaire; days including evidence gathering" },
    who: { ko: "사업 담당자 주도, 데이터·법무·개인정보 담당자 참여", en: "Led by the business owner, with data, legal and privacy staff" },
    output: { ko: "영향 수준(I~IV), 위험·완화 점수, 수준별 필요 조치 목록", en: "An impact level (I–IV), risk and mitigation scores, and the actions required at that level" },
    before: [
      { ko: "평가 대상 '결정'을 한 문장으로 정의합니다. 예: '복지 수급 자격 1차 판정'.", en: "Define the decision being automated in one sentence, e.g. 'first-pass eligibility for a benefit'." },
      { ko: "시스템 설명, 데이터 출처, 영향받는 사람, 이의제기 절차 자료를 모읍니다.", en: "Gather the system description, data sources, who is affected, and the appeal process." },
      { ko: "캐나다 정부용 도구이지만 질문 구조는 국내 공공·민간 영향평가 준비에도 참고할 수 있습니다.", en: "It's built for the Canadian government, but its question structure is a useful model for impact assessments elsewhere." }
    ],
    steps: [
      { t: { ko: "온라인 질문지 열기", en: "Open the online questionnaire" },
        d: { ko: "입력 내용은 내 컴퓨터에만 저장되고 캐나다 정부로 전송되지 않습니다. 중간에 JSON 파일로 저장했다가 다시 불러올 수 있습니다.", en: "Answers stay on your computer and aren't sent to the Canadian government. Save to a JSON file and reload it later." },
        rec: { ko: "작성 시작일, 저장 파일 위치", en: "Start date, where the save file is kept" } },
      { t: { ko: "위험 질문 답하기 (65문항)", en: "Answer the risk questions (65)" },
        d: { ko: "프로젝트, 시스템, 알고리즘, 결정, 영향, 데이터 6개 영역에 답합니다. 답할수록 '원 영향 점수'가 올라갑니다.", en: "Six areas: project, system, algorithm, decision, impact and data. Answers add to the raw impact score." },
        rec: { ko: "영향 점수가 높게 나온 영역", en: "Areas with the highest risk scores" } },
      { t: { ko: "완화 질문 답하기 (41문항)", en: "Answer the mitigation questions (41)" },
        d: { ko: "이해관계자 협의, 데이터 품질·절차적 공정성·개인정보 보호 조치를 묻습니다. 근거 문서가 있는 조치만 '예'로 답하세요.", en: "These cover consultation and de-risking measures for data quality, procedural fairness and privacy. Only answer 'yes' where you have evidence." },
        rec: { ko: "증빙 가능한 완화 조치 목록", en: "Mitigations you can evidence" } },
      { t: { ko: "점수와 영향 수준 확인", en: "Read the score and impact level" },
        d: { ko: "완화 점수가 최대치의 80% 미만이면 원 영향 점수가 그대로 쓰이고, 80% 이상이면 점수가 낮아집니다. 결과 점수 구간에 따라 I(영향 거의 없음)~IV(매우 높음) 수준이 정해집니다.", en: "If the mitigation score is under 80% of the maximum, the raw impact score stands; at 80% or more it is reduced. The final percentage sets the level, from I (little impact) to IV (very high)." },
        rec: { ko: "원 점수, 완화 점수, 최종 수준", en: "Raw score, mitigation score, final level" } },
      { t: { ko: "수준별 필요 조치 확인", en: "List the actions your level requires" },
        d: { ko: "캐나다 자동화 의사결정 지침 부록 C가 수준별 요구사항(동료 검토, 사람의 개입, 설명, 교육 등)을 정합니다. 수준이 높을수록 요구가 늘어납니다.", en: "Appendix C of Canada's Directive on Automated Decision-Making sets requirements per level (peer review, human involvement, explanation, training and more). Higher levels require more." },
        rec: { ko: "필요 조치와 담당자·기한", en: "Required actions, owners and deadlines" } },
      { t: { ko: "결과 공개·재평가 계획", en: "Publish and plan reassessment" },
        d: { ko: "캐나다 연방기관은 완료된 평가를 공개해야 합니다. 시스템 기능이나 범위가 바뀌면 다시 평가합니다.", en: "Canadian federal departments must publish the completed AIA, and reassess when the system's functionality or scope changes." },
        rec: { ko: "공개 위치, 재평가 조건", en: "Where it's published, reassessment triggers" } }
    ],
    read: [
      { ko: "영향 수준은 '시스템이 위험하다'는 판정이 아니라 '얼마나 많은 통제가 필요한가'를 정하는 기준입니다.", en: "The level isn't a verdict that the system is dangerous; it sets how much control is required." },
      { ko: "완화 점수를 부풀리면 수준이 낮아져 필요한 통제가 빠집니다. 증빙 없는 '예'는 피하세요.", en: "Inflating mitigation answers lowers the level and drops controls you actually need. Avoid unevidenced 'yes' answers." }
    ],
    worksheet: [
      { id: "decision", kind: "text", ko: "평가 대상 결정 (한 문장)", en: "Decision being automated (one sentence)" },
      { id: "affected", kind: "text", ko: "영향받는 사람과 규모", en: "Who is affected, and how many" },
      { id: "raw", kind: "text", ko: "원 영향 점수", en: "Raw impact score" },
      { id: "mit", kind: "text", ko: "완화 점수 (최대치 대비 %)", en: "Mitigation score (% of maximum)" },
      { id: "level", kind: "text", ko: "최종 영향 수준 (I~IV)", en: "Final impact level (I–IV)" },
      { id: "hi", kind: "area", ko: "점수가 높았던 위험 영역과 이유", en: "Highest-scoring risk areas and why" },
      { id: "actions", kind: "area", ko: "수준별 필요 조치 · 담당자 · 기한", en: "Required actions · owner · deadline" },
      { id: "c1", kind: "check", ko: "모든 완화 '예' 답변에 증빙이 있다", en: "Every mitigation 'yes' has evidence" },
      { id: "c2", kind: "check", ko: "개인정보 영향평가를 별도로 수행/계획했다", en: "A separate privacy impact assessment is done or planned" },
      { id: "c3", kind: "check", ko: "재평가 조건을 정했다", en: "Reassessment triggers are defined" },
      { id: "owner", kind: "text", ko: "책임자 / 날짜", en: "Accountable owner / date" }
    ],
    pitfalls: [
      { ko: "개발이 끝난 뒤 작성하면 결과를 설계에 반영할 수 없습니다. 설계 단계에 시작하고 배포 전에 마무리하세요.", en: "Doing it after development means results can't shape the design. Start at design and finalise before deployment." }
    ],
    sources: [
      { label: "Algorithmic Impact Assessment tool (Government of Canada)", url: "https://www.canada.ca/en/government/system/digital-government/digital-government-innovations/responsible-use-ai/algorithmic-impact-assessment.html" },
      { label: "AIA online questionnaire", url: "https://canada-ca.github.io/aia-eia-js/?lang=en" }
    ]
  },

  "nist-ai-rmf": {
    added: "2026-12-07",
    time: { ko: "초기 적용 몇 주, 이후 지속 운영", en: "A few weeks to set up, then ongoing" },
    who: { ko: "AI 거버넌스 책임자 주도, 개발·법무·보안·현업 참여", en: "Led by the AI governance lead, with engineering, legal, security and business teams" },
    output: { ko: "기능별 현황 평가, 우선 조치 목록, AI 위험관리 프로필", en: "A status assessment per function, priority actions, and your AI risk-management profile" },
    before: [
      { ko: "적용 범위를 정합니다: 조직 전체인지, 특정 AI 시스템 하나인지.", en: "Decide the scope: the whole organisation or one AI system." },
      { ko: "RMF는 인증 기준이 아닌 자율 프레임워크입니다. Playbook의 '제안 조치'를 상황에 맞게 골라 씁니다.", en: "The RMF is voluntary, not a certification scheme. Pick the Playbook's suggested actions that fit your situation." }
    ],
    steps: [
      { t: { ko: "GOVERN: 책임 체계 세우기", en: "GOVERN: set up accountability" },
        d: { ko: "AI 위험 정책, 역할과 책임, 위험 허용 수준, 교육, 제3자 AI 관리 방식을 정합니다. 다른 세 기능 전체에 걸쳐 적용됩니다.", en: "Set the AI risk policy, roles and responsibilities, risk tolerance, training, and how third-party AI is managed. This cuts across the other three functions." },
        rec: { ko: "정책·책임자·위험 허용 수준", en: "Policy, owners, risk tolerance" } },
      { t: { ko: "MAP: 맥락과 위험 파악", en: "MAP: understand context and risks" },
        d: { ko: "시스템 목적, 사용자, 영향받는 사람, 사용 환경, 예상되는 오용을 정리하고 위험과 영향을 식별합니다.", en: "Document the purpose, users, affected people, deployment setting and foreseeable misuse, then identify risks and impacts." },
        rec: { ko: "위험 목록과 영향받는 이해관계자", en: "Risk list and affected stakeholders" } },
      { t: { ko: "MEASURE: 측정하고 평가", en: "MEASURE: test and evaluate" },
        d: { ko: "MAP에서 찾은 위험별로 측정 방법과 지표를 정하고 시험합니다(정확도, 공정성, 견고성, 프라이버시 등). 이 사이트의 평가 도구를 여기서 씁니다.", en: "For each mapped risk, choose methods and metrics and test them (accuracy, fairness, robustness, privacy, etc.). This is where the evaluation tools on this site come in." },
        rec: { ko: "위험별 측정 방법과 결과", en: "Method and result per risk" } },
      { t: { ko: "MANAGE: 우선순위 정하고 대응", en: "MANAGE: prioritise and respond" },
        d: { ko: "위험별로 완화·이전·수용·회피를 결정하고, 운영 중 모니터링과 사고 대응 계획을 세웁니다.", en: "Decide per risk whether to mitigate, transfer, accept or avoid it, and set up monitoring and incident response." },
        rec: { ko: "위험별 대응 결정과 담당자", en: "Response decision and owner per risk" } },
      { t: { ko: "프로필 만들기", en: "Build your profile" },
        d: { ko: "현재 상태(Current)와 목표 상태(Target)를 비교해 격차와 우선 조치를 정리합니다. 생성형 AI라면 NIST AI 600-1 프로필의 12개 위험을 함께 검토하세요.", en: "Compare your current and target profiles to find gaps and priorities. For generative AI, also review the 12 risks in the NIST AI 600-1 profile." },
        rec: { ko: "격차와 우선 조치", en: "Gaps and priority actions" } }
    ],
    read: [
      { ko: "네 기능은 순서대로 한 번 하는 단계가 아니라 계속 반복되는 활동입니다.", en: "The four functions aren't one-off sequential steps; they repeat continuously." },
      { ko: "모든 하위 범주를 다 할 필요는 없습니다. 위험 수준이 높은 시스템부터 깊게 적용하세요.", en: "You don't need every subcategory. Go deepest on your highest-risk systems first." }
    ],
    worksheet: [
      { id: "scope", kind: "text", ko: "적용 범위", en: "Scope" },
      { id: "gov", kind: "area", ko: "GOVERN 현황과 격차", en: "GOVERN: status and gaps" },
      { id: "map", kind: "area", ko: "MAP 현황과 격차", en: "MAP: status and gaps" },
      { id: "measure", kind: "area", ko: "MEASURE 현황과 격차", en: "MEASURE: status and gaps" },
      { id: "manage", kind: "area", ko: "MANAGE 현황과 격차", en: "MANAGE: status and gaps" },
      { id: "prio", kind: "area", ko: "우선 조치 3가지 · 담당자 · 기한", en: "Top 3 actions · owner · deadline" },
      { id: "c1", kind: "check", ko: "AI 위험 책임자가 지정되어 있다", en: "An accountable AI risk owner is named" },
      { id: "c2", kind: "check", ko: "AI 시스템 목록(인벤토리)이 있다", en: "An AI system inventory exists" },
      { id: "c3", kind: "check", ko: "사고 대응 절차가 있다", en: "An incident response process exists" },
      { id: "owner", kind: "text", ko: "작성자 / 날짜", en: "Author / date" }
    ],
    pitfalls: [
      { ko: "문서만 만들고 실제 측정(MEASURE)을 하지 않으면 형식적인 체계가 됩니다.", en: "Writing policies without actually measuring (MEASURE) leaves you with a paper-only framework." }
    ],
    sources: [
      { label: "NIST AI RMF Playbook", url: "https://airc.nist.gov/airmf-resources/playbook/" },
      { label: "NIST AI 600-1 Generative AI Profile", url: "https://doi.org/10.6028/NIST.AI.600-1" }
    ]
  },

  "owasp-llm-top10": {
    added: "2026-12-07",
    time: { ko: "설계 검토 반나절, 시험은 범위에 따라", en: "Half a day for the design review; testing time varies" },
    who: { ko: "보안 담당자 + LLM 애플리케이션 개발자", en: "Security lead plus the LLM application developers" },
    output: { ko: "항목별 위험 판정, 대응 통제 목록, 레드티밍 범위", en: "A risk rating per item, a control list, and a red-teaming scope" },
    before: [
      { ko: "시스템 구성도를 준비합니다: 사용자 입력, 시스템 프롬프트, RAG 데이터, 외부 도구·API, 출력이 어디로 가는지.", en: "Have an architecture diagram: user input, system prompt, RAG data, external tools/APIs, and where outputs go." },
      { ko: "아래 목록은 2025년판 기준입니다. 최신판이 나왔는지 OWASP 사이트에서 확인하세요.", en: "The list below follows the 2025 edition; check the OWASP site for a newer one." }
    ],
    steps: [
      { t: { ko: "LLM01 프롬프트 인젝션 · LLM07 시스템 프롬프트 유출", en: "LLM01 Prompt injection · LLM07 System prompt leakage" },
        d: { ko: "사용자 입력이나 문서·웹페이지에 숨은 지시로 모델이 조작될 수 있는지, 시스템 프롬프트에 비밀정보가 들어 있지 않은지 점검합니다.", en: "Check whether instructions in user input or in retrieved documents/web pages can steer the model, and that no secrets sit in the system prompt." },
        rec: { ko: "판정과 통제", en: "Rating and controls" } },
      { t: { ko: "LLM02 민감정보 노출", en: "LLM02 Sensitive information disclosure" },
        d: { ko: "출력에 개인정보·기밀·다른 사용자 데이터가 섞일 수 있는지 봅니다. 입력·출력 필터(예: Presidio)와 접근 권한을 확인합니다.", en: "Can outputs leak personal data, secrets or other users' data? Check input/output filters (e.g. Presidio) and access rights." },
        rec: { ko: "판정과 통제", en: "Rating and controls" } },
      { t: { ko: "LLM03 공급망 · LLM04 데이터·모델 오염", en: "LLM03 Supply chain · LLM04 Data and model poisoning" },
        d: { ko: "외부 모델·데이터셋·플러그인의 출처와 무결성, 미세조정·RAG 데이터에 악의적 데이터가 들어갈 경로를 점검합니다(모델 파일 검사: ModelScan).", en: "Check provenance and integrity of third-party models, datasets and plugins, and how poisoned data could enter fine-tuning or RAG (scan model files with ModelScan)." },
        rec: { ko: "판정과 통제", en: "Rating and controls" } },
      { t: { ko: "LLM05 부적절한 출력 처리 · LLM06 과도한 권한", en: "LLM05 Improper output handling · LLM06 Excessive agency" },
        d: { ko: "모델 출력이 검증 없이 코드·SQL·HTML로 실행되지 않는지, 에이전트가 필요 이상의 도구·권한을 갖지 않는지, 중요한 행동 전에 사람 승인이 있는지 봅니다.", en: "Make sure outputs aren't executed as code, SQL or HTML without validation, agents don't hold more tools or permissions than needed, and high-impact actions need human approval." },
        rec: { ko: "판정과 통제", en: "Rating and controls" } },
      { t: { ko: "LLM08 벡터·임베딩 취약점 · LLM09 허위정보 · LLM10 무제한 소비", en: "LLM08 Vector and embedding weaknesses · LLM09 Misinformation · LLM10 Unbounded consumption" },
        d: { ko: "벡터DB 접근 통제와 데이터 분리, 환각에 대한 근거 표시·사람 검토, 요청량·비용 제한을 점검합니다.", en: "Check vector-store access control and tenant separation, grounding and human review against hallucination, and rate and cost limits." },
        rec: { ko: "판정과 통제", en: "Rating and controls" } },
      { t: { ko: "시험으로 확인", en: "Confirm by testing" },
        d: { ko: "'높음'으로 판정한 항목은 garak, PyRIT, promptfoo 같은 도구로 실제 공격을 시도해 통제가 작동하는지 확인합니다.", en: "For items rated high, run real attacks with tools such as garak, PyRIT or promptfoo to confirm the controls work." },
        rec: { ko: "시험 결과와 남은 위험", en: "Test results and residual risk" } }
    ],
    read: [
      { ko: "각 항목을 높음/중간/낮음/해당 없음으로 판정하고, '해당 없음'에도 이유를 적으세요.", en: "Rate each item high / medium / low / not applicable, and give a reason even for 'not applicable'." },
      { ko: "RAG나 에이전트 기능을 쓰면 LLM01, LLM06, LLM08의 위험이 크게 올라갑니다.", en: "RAG and agent features sharply raise LLM01, LLM06 and LLM08 risk." }
    ],
    worksheet: [
      { id: "system", kind: "text", ko: "대상 LLM 애플리케이션", en: "LLM application" },
      { id: "arch", kind: "text", ko: "구성 (RAG / 에이전트 / 외부 도구 사용 여부)", en: "Architecture (RAG / agents / external tools?)" },
      { id: "r1", kind: "text", ko: "LLM01·07 판정과 통제", en: "LLM01·07 rating and controls" },
      { id: "r2", kind: "text", ko: "LLM02 판정과 통제", en: "LLM02 rating and controls" },
      { id: "r3", kind: "text", ko: "LLM03·04 판정과 통제", en: "LLM03·04 rating and controls" },
      { id: "r4", kind: "text", ko: "LLM05·06 판정과 통제", en: "LLM05·06 rating and controls" },
      { id: "r5", kind: "text", ko: "LLM08·09·10 판정과 통제", en: "LLM08·09·10 rating and controls" },
      { id: "test", kind: "area", ko: "시험 결과와 남은 위험", en: "Test results and residual risk" },
      { id: "c1", kind: "check", ko: "시스템 프롬프트에 비밀정보가 없다", en: "No secrets in the system prompt" },
      { id: "c2", kind: "check", ko: "중요한 에이전트 행동에 사람 승인이 있다", en: "High-impact agent actions need human approval" },
      { id: "c3", kind: "check", ko: "요청량·비용 제한이 설정되어 있다", en: "Rate and cost limits are set" },
      { id: "owner", kind: "text", ko: "검토자 / 날짜", en: "Reviewer / date" }
    ],
    pitfalls: [
      { ko: "프롬프트 인젝션은 프롬프트 문구만으로 막을 수 없습니다. 권한 최소화와 출력 검증이 함께 필요합니다.", en: "Prompt injection can't be fixed with prompt wording alone; you also need least privilege and output validation." }
    ],
    sources: [
      { label: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" }
    ]
  },

  "model-cards": {
    added: "2026-12-07",
    time: { ko: "초안 2~4시간, 이후 모델 갱신 때마다 업데이트", en: "2–4 hours for a first draft; update with every model release" },
    who: { ko: "모델 개발자 작성, 법무·서비스 담당자 검토", en: "Written by model developers, reviewed by legal and service owners" },
    output: { ko: "모델 카드 문서 (EU AI법 기술문서·투명성 자료의 기초)", en: "A model card (a base for EU AI Act technical documentation and transparency information)" },
    before: [
      { ko: "평가 결과(성능, 그룹별 성능, 공정성·견고성 시험)를 먼저 모읍니다. 모델 카드는 결과를 정리하는 문서입니다.", en: "Collect evaluation results first (performance, per-group performance, fairness and robustness tests). The card summarises them." },
      { ko: "Hugging Face에 올린다면 README.md 맨 위의 YAML 메타데이터와 본문 형식을 따릅니다.", en: "On Hugging Face, the card is the README.md, with YAML metadata at the top and markdown below." }
    ],
    steps: [
      { t: { ko: "모델 개요", en: "Model details" },
        d: { ko: "개발자, 버전, 날짜, 모델 유형, 학습 방법, 라이선스, 문의처를 적습니다.", en: "Developer, version, date, model type, training approach, licence and contact." },
        rec: { ko: "개요 작성 완료", en: "Overview done" } },
      { t: { ko: "의도된 용도와 범위 밖 용도", en: "Intended and out-of-scope uses" },
        d: { ko: "누가 어떤 목적으로 쓰도록 만들었는지, 쓰면 안 되는 용도는 무엇인지 분명히 적습니다. 오용 방지의 핵심 항목입니다.", en: "State who it's for and for what, and spell out uses it must not be put to. This is the key section for preventing misuse." },
        rec: { ko: "의도된 용도 / 금지 용도", en: "Intended / out-of-scope uses" } },
      { t: { ko: "학습·평가 데이터", en: "Training and evaluation data" },
        d: { ko: "데이터 출처, 규모, 수집 기간, 전처리, 알려진 한계를 적습니다. 데이터시트(Datasheets for Datasets)가 있으면 연결합니다.", en: "Sources, size, collection period, preprocessing and known gaps. Link the datasheet if there is one." },
        rec: { ko: "데이터 설명", en: "Data description" } },
      { t: { ko: "성능과 그룹별 결과", en: "Performance and per-group results" },
        d: { ko: "전체 지표뿐 아니라 관련 그룹·조건별 결과를 표로 넣습니다(Fairlearn MetricFrame 결과를 그대로 활용).", en: "Report results by relevant group and condition, not just overall (Fairlearn MetricFrame output works well here)." },
        rec: { ko: "성능표", en: "Results table" } },
      { t: { ko: "위험, 한계, 권고", en: "Risks, limitations and recommendations" },
        d: { ko: "알려진 편향, 실패하는 상황, 윤리적 고려사항, 사용자에게 권하는 주의사항을 적습니다.", en: "Known biases, failure conditions, ethical considerations, and advice for users." },
        rec: { ko: "한계와 권고", en: "Limitations and advice" } },
      { t: { ko: "검토하고 버전 관리", en: "Review and version it" },
        d: { ko: "법무·서비스 담당자 검토 후 공개하고, 모델이 바뀔 때마다 카드도 함께 갱신합니다.", en: "Publish after legal and service review, and update the card with every model change." },
        rec: { ko: "검토자와 버전", en: "Reviewer and version" } }
    ],
    read: [
      { ko: "좋은 모델 카드는 '이 모델을 어디에 쓰면 안 되는지'가 분명합니다.", en: "A good model card makes it clear where the model should not be used." },
      { ko: "EU AI법 범용 AI 모델 제공자는 기술문서와 하위 사업자용 정보를 준비해야 하는데, 모델 카드가 그 출발점이 됩니다.", en: "General-purpose AI model providers under the EU AI Act must prepare technical documentation and information for downstream providers; a model card is a good starting point." }
    ],
    worksheet: [
      { id: "model", kind: "text", ko: "모델 이름 · 버전 · 날짜", en: "Model name · version · date" },
      { id: "use", kind: "area", ko: "의도된 용도", en: "Intended uses" },
      { id: "oos", kind: "area", ko: "범위 밖 · 금지 용도", en: "Out-of-scope uses" },
      { id: "data", kind: "area", ko: "학습·평가 데이터 요약", en: "Training and evaluation data" },
      { id: "perf", kind: "area", ko: "성능과 그룹별 결과", en: "Performance and per-group results" },
      { id: "lim", kind: "area", ko: "위험, 한계, 권고", en: "Risks, limitations, recommendations" },
      { id: "c1", kind: "check", ko: "그룹별 성능을 포함했다", en: "Per-group results are included" },
      { id: "c2", kind: "check", ko: "라이선스와 문의처를 적었다", en: "Licence and contact are stated" },
      { id: "c3", kind: "check", ko: "모델 갱신 시 카드도 갱신하는 절차가 있다", en: "A process exists to update the card with each release" },
      { id: "owner", kind: "text", ko: "검토자 / 날짜", en: "Reviewer / date" }
    ],
    pitfalls: [
      { ko: "홍보 문서처럼 장점만 쓰면 쓸모가 없습니다. 한계 항목이 가장 중요합니다.", en: "A card that only lists strengths is useless; the limitations section matters most." }
    ],
    sources: [
      { label: "Model Cards (Hugging Face docs)", url: "https://huggingface.co/docs/hub/model-cards" }
    ]
  }
};
