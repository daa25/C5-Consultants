(() => {
  "use strict";
  const config = window.C5_CLIENT_LINKS || {};
  function safeHttps(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password && !url.port ? url : null;
    } catch {
      return null;
    }
  }
  const reviewUrl = safeHttps(config.googleReviewUrl);
  const validReview = reviewUrl && (
    (reviewUrl.hostname === "g.page" && /^\/r\/[^/]+\/review\/?$/.test(reviewUrl.pathname)) ||
    (reviewUrl.hostname === "search.google.com" && reviewUrl.pathname === "/local/writereview" && reviewUrl.searchParams.has("placeid"))
  );
  const paymentUrl = safeHttps(config.paymentUrl);
  const paymentHost = typeof config.paymentHostname === "string" ? config.paymentHostname.trim().toLowerCase() : "";
  const validPayment = paymentUrl && paymentHost && paymentUrl.hostname === paymentHost &&
    paymentUrl.pathname !== "/" && !["c5tampasecurity.com", "www.c5tampasecurity.com"].includes(paymentHost);

  function enableLink(linkId, statusId, url) {
    const link = document.getElementById(linkId);
    if (!link || !url) return false;
    link.href = url.href;
    link.hidden = false;
    const status = document.getElementById(statusId);
    if (status) status.hidden = true;
    return true;
  }
  enableLink("google-review", "google-review-status", validReview ? reviewUrl : null);
  if (enableLink("pay-now", "payment-status", validPayment ? paymentUrl : null)) {
    document.getElementById("payment-ready").hidden = false;
  }

  const feedbackForm = document.getElementById("private-feedback");
  if (feedbackForm) {
    feedbackForm.hidden = false;
    feedbackForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(feedbackForm);
      const rating = data.get("rating");
      const selected = rating === "positive" ? "Good" : rating === "negative" ? "Could be better" : "";
      const note = String(data.get("note") || "").trim().slice(0, 600);
      const body = ["Hello C5,", "", selected ? "Experience: " + selected : "", note, "", "Thank you."].join("\r\n");
      document.getElementById("feedback-status").textContent =
        "If your email app didn’t open, use the direct email link below. Your feedback has not been sent.";
      window.location.href = "mailto:admin@c5tampasecurity.com?subject=C5%20client%20feedback&body=" + encodeURIComponent(body);
    });
  }
})();
