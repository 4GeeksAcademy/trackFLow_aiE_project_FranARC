(() => {
  const form = document.getElementById("request-form");
  if (!form) return;

  // ── API configuration ──────────────────────────────────────
  // Set API_BASE to empty string to keep demo mode (client-side only).
  // Set API_BASE to the backend URL (e.g. "http://localhost:3001") to enable
  // real submission. Can be overridden via ?api=... query parameter.
  const API_BASE = new URLSearchParams(window.location.search).get("api") || "";
  const IS_DEMO = !API_BASE;

  const stepSections = [...form.querySelectorAll("[data-step]")];
  const progressLabel = document.getElementById("progress-label");
  const progressPercent = document.getElementById("progress-percent");
  const progressBar = document.getElementById("progress-bar");
  const status = document.getElementById("form-status");
  const errorSummary = document.getElementById("error-summary");
  const errorList = document.getElementById("error-list");
  const nextButton = document.getElementById("next-button");
  const backButton = document.getElementById("back-button");
  const finishButton = document.getElementById("finish-button");
  const resetButton = document.getElementById("reset-button");
  const restartButton = document.getElementById("restart-button");
  const trackingGroup = document.getElementById("tracking-group");
  const trackingInput = document.getElementById("tracking");
  const reason = document.getElementById("reason");
  let currentStep = 1;
  let activeRoute = "";
  let complete = false;

  const t = (key, values) => window.trackFlowCopy(key, values);
  const routeRadios = [...form.querySelectorAll('input[name="route"]')];

  function getVisibleSections() {
    return stepSections.filter((section) => section.dataset.step !== "success" && !section.hidden);
  }

  function routeLabel(route) {
    const keys = { b2c: "routeB2c", "b2b-support": "routeSupport", "b2b-sales": "routeSales" };
    return t(keys[route] || "routeB2c");
  }

  function updateRouteFields() {
    activeRoute = routeRadios.find((radio) => radio.checked)?.value || "";
    form.querySelectorAll("[data-route]").forEach((element) => {
      const routes = element.dataset.route.split(" ");
      element.hidden = !routes.includes(activeRoute);
    });
    const shipmentReason = reason.value === "shipment" || reason.value === "delivery";
    const trackingRelevant = activeRoute === "b2c" || (activeRoute === "b2b-support" && shipmentReason);
    trackingGroup.hidden = !trackingRelevant;
    trackingInput.required = trackingRelevant;
    if (!trackingRelevant) clearFieldError(trackingInput);
  }

  function clearFieldError(field) {
    if (!field) return;
    field.removeAttribute("aria-invalid");
    const error = document.getElementById(`${field.id}-error`);
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }
  }

  function errorFor(field) {
    if (field.name === "route") return t("errorRoute");
    if (field.id === "email") return field.validity.typeMismatch ? t("errorEmail") : t("errorRequired");
    if (field.id === "name") return field.value.trim().length < 2 ? t("errorName") : t("errorRequired");
    if (field.id === "message") return field.value.trim().length < 10 ? t("errorMessage") : t("errorRequired");
    if (field.id === "country") return t("errorCountry");
    if (field.id === "reason") return t("errorReason");
    if (field.id === "tracking") return t("errorTracking");
    return t("errorRequired");
  }

  function validateSection(section) {
    clearErrors();
    const invalid = [];
    if (section.dataset.step === "1" && !activeRoute) {
      const field = routeRadios[0];
      invalid.push({ field, message: t("errorRoute") });
    }
    section.querySelectorAll("input, select, textarea").forEach((field) => {
      if (field.disabled || field.type === "radio" || field.closest("[hidden]") || !field.required) return;
      field.setCustomValidity("");
      if (field.id === "name" && field.value.trim().length < 2 && field.value.trim()) field.setCustomValidity(t("errorName"));
      if (field.id === "message" && field.value.trim().length < 10 && field.value.trim()) field.setCustomValidity(t("errorMessage"));
      if (field.id === "tracking" && !field.value.trim()) field.setCustomValidity(t("errorTracking"));
      if (!field.checkValidity()) invalid.push({ field, message: errorFor(field) });
    });
    if (invalid.length) showErrors(invalid);
    return invalid.length === 0;
  }

  function validateField(field) {
    if (!field || field.disabled || field.type === "radio" || !field.required || field.closest("[hidden]")) return;
    field.setCustomValidity("");
    if (field.id === "name" && field.value.trim().length < 2 && field.value.trim()) field.setCustomValidity(t("errorName"));
    if (field.id === "message" && field.value.trim().length < 10 && field.value.trim()) field.setCustomValidity(t("errorMessage"));
    if (field.id === "tracking" && !field.value.trim()) field.setCustomValidity(t("errorTracking"));
    const message = field.checkValidity() ? "" : errorFor(field);
    if (message) {
      field.setAttribute("aria-invalid", "true");
      const error = document.getElementById(`${field.id}-error`);
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
    } else {
      clearFieldError(field);
    }
  }

  function clearErrors() {
    errorSummary.hidden = true;
    errorList.replaceChildren();
    form.querySelectorAll("input, select, textarea").forEach(clearFieldError);
  }

  function showErrors(errors) {
    errorList.replaceChildren();
    errors.forEach(({ field, message }) => {
      if (field.name === "route") {
        routeRadios.forEach((radio) => radio.setAttribute("aria-invalid", "true"));
      } else {
        field.setAttribute("aria-invalid", "true");
        const error = document.getElementById(`${field.id}-error`);
        if (error) {
          error.textContent = message;
          error.hidden = false;
        }
      }
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = field.name === "route" ? "#step1-heading" : `#${field.id}`;
      link.textContent = message;
      link.className = "underline underline-offset-2";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        if (field.name === "route") routeRadios[0].focus();
        else field.focus();
      });
      item.append(link);
      errorList.append(item);
    });
    errorSummary.hidden = false;
    errorSummary.focus();
    status.textContent = t("errorSummaryTitle");
  }

  function refreshProgress() {
    const total = 4;
    const stepNumber = currentStep;
    const percent = Math.round((stepNumber / total) * 100);
    progressLabel.textContent = t("progress", { step: stepNumber, total });
    progressPercent.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    progressBar.parentElement.setAttribute("aria-valuenow", String(percent));
    progressBar.parentElement.setAttribute("role", "progressbar");
    progressBar.parentElement.setAttribute("aria-valuemin", "0");
    progressBar.parentElement.setAttribute("aria-valuemax", "100");
    progressBar.parentElement.setAttribute("aria-label", t("progress", { step: stepNumber, total }));
    const last = stepNumber === total;
    nextButton.hidden = last;
    finishButton.hidden = !last;
    backButton.hidden = stepNumber <= 1;
  }

  function showStep(step, focusHeading = true) {
    currentStep = step;
    stepSections.forEach((section) => {
      if (section.dataset.step === "success") return;
      section.hidden = Number(section.dataset.step) !== step;
    });
    clearErrors();
    refreshProgress();
    if (focusHeading) {
      const heading = form.querySelector(`[data-step="${step}"] h2`);
      heading?.setAttribute("tabindex", "-1");
      heading?.focus();
    }
    status.textContent = t("statusStep", { step, total: 4 });
  }

  function makeReview() {
    const items = [
      ["reviewRoute", routeLabel(activeRoute)],
      ["reviewName", document.getElementById("name").value.trim()],
      ["reviewEmail", document.getElementById("email").value.trim()],
      ...(activeRoute.startsWith("b2b") ? [["reviewCompany", document.getElementById("company").value.trim()]] : []),
      ...(activeRoute === "b2b-sales" ? [["reviewCountry", document.getElementById("country").selectedOptions[0].textContent]] : []),
      ["reviewReason", reason.selectedOptions[0].textContent],
      ...(!trackingGroup.hidden ? [["reviewTracking", trackingInput.value.trim()]] : []),
      ["reviewMessage", document.getElementById("message").value.trim()]
    ];
    const list = document.getElementById("review-list");
    list.replaceChildren();
    items.forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "grid gap-1 py-3 sm:grid-cols-[10rem_1fr]";
      const term = document.createElement("dt");
      term.className = "text-sm font-semibold text-slate-600";
      term.textContent = t(label);
      const description = document.createElement("dd");
      description.className = "break-words whitespace-pre-wrap";
      description.textContent = value;
      row.append(term, description);
      list.append(row);
    });
  }

  function finish() {
    if (!validateSection(form.querySelector('[data-step="4"]'))) return;

    if (!IS_DEMO) {
      // ── Backend submission ─────────────────────────────────
      const payload = collectPayload();
      finishButton.disabled = true;
      finishButton.textContent = t("sending") || "Enviando…";

      fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            showSuccess(result.message || t("successMessage"));
          } else {
            finishButton.disabled = false;
            finishButton.textContent = t("validate");
            const serverErrors = (result.errors || []).map((msg) => ({
              field: { name: "server", id: "server-error" },
              message: msg,
            }));
            showErrors(serverErrors.length ? serverErrors : [{ field: { name: "server", id: "server-error" }, message: t("errorServer") }]);
          }
        })
        .catch(() => {
          finishButton.disabled = false;
          finishButton.textContent = t("validate");
          showErrors([{ field: { name: "server", id: "server-error" }, message: t("errorNetwork") }]);
        });
      return;
    }

    // ── Demo mode (client-side only) ─────────────────────────
    showSuccess(t("successMessage"));
  }

  function collectPayload() {
    return {
      route: activeRoute,
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      company: activeRoute.startsWith("b2b") ? document.getElementById("company").value.trim() : undefined,
      country: activeRoute === "b2b-sales" ? document.getElementById("country").value : undefined,
      reason: reason.value,
      tracking: !trackingGroup.hidden ? trackingInput.value.trim() : undefined,
      message: document.getElementById("message").value.trim(),
    };
  }

  function showSuccess(message) {
    complete = true;
    form.querySelectorAll('[data-step]:not([data-step="success"])').forEach((section) => { section.hidden = true; });
    const successSection = form.querySelector('[data-step="success"]');
    successSection.hidden = false;
    const successMsg = successSection.querySelector("[data-i18n=successMessage]");
    if (successMsg) successMsg.textContent = message;
    progressLabel.textContent = t("successTitle");
    progressPercent.textContent = "100%";
    progressBar.style.width = "100%";
    backButton.hidden = true;
    nextButton.hidden = true;
    finishButton.hidden = true;
    restartButton.hidden = false;
    resetButton.hidden = true;
    status.textContent = t("statusSuccess");
    document.querySelector('[data-step="success"] h2').focus();
  }

  routeRadios.forEach((radio) => radio.addEventListener("change", () => {
    updateRouteFields();
    refreshProgress();
    clearErrors();
  }));
  reason.addEventListener("change", updateRouteFields);

  nextButton.addEventListener("click", () => {
    const section = form.querySelector(`[data-step="${currentStep}"]`);
    if (!validateSection(section)) return;
    if (currentStep === 1) updateRouteFields();
    if (currentStep === 3) makeReview();
    showStep(currentStep + 1);
  });
  backButton.addEventListener("click", () => showStep(currentStep - 1));
  resetButton.addEventListener("click", () => {
    const hasValues = [...form.querySelectorAll("input, select, textarea")].some((field) => field.type === "radio" ? field.checked : field.value !== "");
    if (hasValues && !window.confirm(t("confirmReset"))) return;
    form.reset();
    activeRoute = "";
    complete = false;
    trackingGroup.hidden = true;
    trackingInput.required = false;
    updateRouteFields();
    showStep(1);
    status.textContent = t("statusReset");
  });
  restartButton.addEventListener("click", () => {
    form.reset();
    complete = false;
    activeRoute = "";
    form.querySelector('[data-step="success"]').hidden = true;
    restartButton.hidden = true;
    resetButton.hidden = false;
    updateRouteFields();
    showStep(1);
  });
  form.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea") && event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
  });
  form.addEventListener("change", (event) => {
    if (event.target.matches("select") && event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
  });
  form.addEventListener("focusout", (event) => {
    if (event.target.matches("input:not([type=radio]), select, textarea")) validateField(event.target);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    finish();
  });
  window.addEventListener("trackflow:language", () => refreshProgress());

  const requestedRoute = new URLSearchParams(window.location.search).get("route");
  const validRoutes = ["b2c", "b2b-support", "b2b-sales"];
  if (validRoutes.includes(requestedRoute)) {
    const radio = routeRadios.find((item) => item.value === requestedRoute);
    if (radio) {
      radio.checked = true;
      updateRouteFields();
      showStep(2, false);
    }
  } else {
    updateRouteFields();
    refreshProgress();
  }
})();