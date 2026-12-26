(() => {
  "use strict";

  const installWrap = document.getElementById("appInstallWrap");
  const installButton = document.getElementById("installAppButton");
  let deferredInstallPrompt = null;

  const isRunningStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" })
        .catch((error) => console.error("[ASCEND PWA] Service worker:", error));
    });
  }

  if (!isRunningStandalone()) {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (installWrap) installWrap.classList.remove("hidden");
    });

    if (installButton) {
      installButton.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;

        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;

        try {
          await promptEvent.prompt();
          await promptEvent.userChoice;
        } catch (error) {
          console.error("[ASCEND PWA] Install prompt:", error);
        }

        if (installWrap) installWrap.classList.add("hidden");
      });
    }

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      if (installWrap) installWrap.classList.add("hidden");
    });
  }
})();
