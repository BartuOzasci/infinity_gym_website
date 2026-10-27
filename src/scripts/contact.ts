/**
 * İletişim formu: mesajı Formspree'ye gönderir ve sonucu sayfada gösterir.
 * JS çalışmazsa form normal POST ile yine Formspree'ye gider.
 */
import "./main";

const ALERT_DURATION = 6000;

function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  const alertBox = document.getElementById("formAlert");
  const submit = form?.querySelector<HTMLButtonElement>("[data-submit]");
  if (!form || !alertBox || !submit) return;

  let alertTimer: number | undefined;

  const showAlert = (type: "success" | "error") => {
    const template = document.getElementById(`alert-${type}`) as HTMLTemplateElement | null;
    if (!template) return;
    alertBox.replaceChildren(template.content.cloneNode(true));
    window.clearTimeout(alertTimer);
    alertTimer = window.setTimeout(() => alertBox.replaceChildren(), ALERT_DURATION);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Tarayıcının kendi doğrulama mesajlarını kullan
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      showAlert("success");
    } catch {
      showAlert("error");
    } finally {
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
    }
  });
}

initContactForm();
