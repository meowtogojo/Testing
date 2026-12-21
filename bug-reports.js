const bugForm = document.getElementById("bug-form");
const bugStatus = document.getElementById("bug-status");
const reportDialog = document.getElementById("report-dialog");
document.getElementById("open-report").addEventListener("click", () => reportDialog.showModal());
document.getElementById("close-report").addEventListener("click", () => reportDialog.close());
bugForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(bugForm);
  const file = data.get("screenshot");
  if (file && file.size && (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2097152)) {
    bugStatus.textContent = "Choose a PNG or JPEG up to 2 MB.";
    return;
  }
  const button = bugForm.querySelector('[type="submit"]');
  button.disabled = true;
  bugStatus.textContent = "Sending…";
  try {
    const response = await fetch("https://meowto-bug-report.nikolaivanzyls.workers.dev/", { method: "POST", body: data });
    if (!response.ok) throw new Error("Report failed");
    bugForm.reset();
    bugStatus.textContent = "Report sent successfully!";
  } catch {
    bugStatus.textContent = "Could not send the report. Please try again later.";
  } finally { button.disabled = false; }
});
