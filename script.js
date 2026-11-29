document.addEventListener("DOMContentLoaded", () => {
  // Bezpieczna inicjalizacja lokalnej warstwy danych (bez wysyłania do zewnętrznych narzędzi)
  window.dataLayer = window.dataLayer || [];

  // Znacznik czasu wejścia na stronę do obliczenia decision_time_sec
  const pageLoadTime = Date.now();

  const form = document.getElementById("lead-form");
  const submitBtn = document.getElementById("btn-submit");
  const messageBox = document.getElementById("form-message");
  const ctaButtons = document.querySelectorAll("[data-cta-location]");

  // 1. SYGNAŁ: cta_click (raz na rzeczywiste kliknięcie CTA w hero lub przy ofercie)
  ctaButtons.forEach((button) => {
    button.addEventListener("click", () => {
      window.dataLayer.push({
        event: "cta_click",
        cta_location: button.dataset.ctaLocation
      });
    });
  });

  if (!form || !submitBtn || !messageBox) return;

  const formId = form.id; // "lead-form"
  const formFields = form.querySelectorAll("input, select");

  // Flagi i znacznik czasu rozpoczęcia formularza
  let hasFormStarted = false;
  let formStartTime = null;
  let isSuccess = false;

  const showMessage = (text, type) => {
    messageBox.textContent = text;
    messageBox.className = `form-message is-visible is-${type}`;
  };

  // 2. SYGNAŁ: form_start (tylko przy pierwszej zmianie wartości pola w tej odsłonie strony)
  const handleFormStart = () => {
    if (hasFormStarted || isSuccess) return;

    hasFormStarted = true;
    formStartTime = Date.now();

    const decisionTimeSec = Math.round((formStartTime - pageLoadTime) / 1000);

    window.dataLayer.push({
      event: "form_start",
      form_id: formId,
      decision_time_sec: decisionTimeSec
    });
  };

  formFields.forEach((field) => {
    field.addEventListener("input", handleFormStart);
    field.addEventListener("change", handleFormStart);
  });

  // 3. OBSŁUGA FORMULARZA: walidacja + demonstracyjne potwierdzenie + sygnał lead_success
  form.addEventListener("submit", (e) => {
    // Brak żądania do serwera i brak dopisywania zawartości pól do adresu URL
    e.preventDefault();

    // Blokada powtórnego sukcesu w tym samym wyświetleniu strony
    if (isSuccess) return;

    const imieInput = document.getElementById("imie");
    const telefonInput = document.getElementById("telefon");
    const wielkoscInput = document.getElementById("wielkosc_psa");
    const dzienInput = document.getElementById("preferowany_dzien");

    const imie = imieInput.value.trim();
    const telefon = telefonInput.value.trim();
    const wielkosc = wielkoscInput.value;
    const dzien = dzienInput.value.trim();

    // Reset wcześniejszych oznaczeń błędów
    [imieInput, telefonInput, wielkoscInput, dzienInput].forEach((el) =>
      el.classList.remove("input-error")
    );

    // --- MIEJSCE WALIDACJI (błędne dane przerywają funkcję przez return — brak lead_success) ---
    let hasMissing = false;
    if (!imie) {
      imieInput.classList.add("input-error");
      hasMissing = true;
    }
    if (!telefon) {
      telefonInput.classList.add("input-error");
      hasMissing = true;
    }
    if (!wielkosc) {
      wielkoscInput.classList.add("input-error");
      hasMissing = true;
    }
    if (!dzien) {
      dzienInput.classList.add("input-error");
      hasMissing = true;
    }

    if (hasMissing) {
      showMessage("Proszę wypełnić wszystkie pola formularza.", "error");
      return;
    }

    const phoneRegex = /^[0-9+\-\s]{9,}$/;
    if (!phoneRegex.test(telefon)) {
      telefonInput.classList.add("input-error");
      showMessage(
        "Podano niepoprawny numer telefonu. Wpisz co najmniej 9 cyfr.",
        "error"
      );
      return;
    }

    // --- POTWIERDZENIE SUKCESU (bez czyszczenia pól formularza) ---
    isSuccess = true;
    showMessage(
      "Demonstracja zakończona — dane nie zostały wysłane",
      "success"
    );

    // Zablokowanie przycisku po sukcesie
    submitBtn.disabled = true;
    submitBtn.textContent = "Wysłano";

    // --- MIEJSCE WYSŁANIA SYGNAŁU lead_success (bez wartości pól / bez danych osobowych) ---
    const completionTimeSec = formStartTime
      ? Math.round((Date.now() - formStartTime) / 1000)
      : 0;

    window.dataLayer.push({
      event: "lead_success",
      form_id: formId,
      completion_time_sec: completionTimeSec
    });
  });
});
