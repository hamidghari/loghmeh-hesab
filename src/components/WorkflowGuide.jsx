const steps = [
  { number: "۰۱", title: "ثبت دستور پایه", tab: "ratio", mode: "edit-recipe" },
  { number: "۰۲", title: "محاسبهٔ مقدار جدید", tab: "ratio", mode: "calculate" },
  { number: "۰۳", title: "انتقال به نوبت تولید", tab: "apply" },
  { number: "۰۴", title: "محاسبهٔ هزینهٔ تولید", tab: "cost" },
  { number: "۰۵", title: "گرفتن گزارش", tab: "report" },
];

export default function WorkflowGuide({
  activeTab,
  ratioMode,
  showApplyModal,
  setActiveTab,
  setRatioMode,
  setShowApplyModal,
  printReport,
}) {
  const openStep = (step) => {
    if (step.tab === "report") {
      printReport();
      return;
    }
    if (step.tab === "apply") {
      setActiveTab("ratio");
      setRatioMode("calculate");
      setShowApplyModal(true);
      return;
    }
    setActiveTab(step.tab);
    if (step.mode) setRatioMode(step.mode);
    if (step.tab === "cost") {
      requestAnimationFrame(() =>
        document.getElementById("cost-production")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
  };

  return (
    <nav className="workflow-guide" aria-label="راهنمای مراحل کار">
      <div className="workflow-heading">
        <strong>مراحل کار</strong>
        <span>از دستور پایه تا گزارش تولید</span>
      </div>
      <ol>
        {steps.map((step) => {
          const current =
            (step.tab === "ratio" &&
              activeTab === "ratio" &&
              step.mode === ratioMode) ||
            (step.tab === "apply" && showApplyModal) ||
            (step.tab === "cost" && activeTab === "cost");
          return (
            <li key={step.number}>
              <button
                type="button"
                className={current ? "current" : ""}
                aria-current={current ? "step" : undefined}
                onClick={() => openStep(step)}
                aria-label={`مرحله ${step.number}: ${step.title}`}
              >
                <span className="workflow-number">{step.number}</span>
                <span>{step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
