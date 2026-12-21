const bugForm = document.getElementById("bug-form");
const bugStatus = document.getElementById("bug-status");

bugForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const description = document.getElementById("bug-description").value.trim();
  if (!description) {
    bugStatus.textContent = "Please describe the problem.";
    return;
  }
  const button = bugForm.querySelector("button");
  button.disabled = true;
  bugStatus.textContent = "Sending…";
  try {
    const response = await fetch("https://meowto-bug-report.nikolaivanzyls.workers.dev/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description, page: "Meowto Studios" })
    });
    if (!response.ok) throw new Error("Report failed");
    bugForm.reset();
    bugStatus.textContent = "Report sent. Thank you!";
  } catch {
    bugStatus.textContent = "Could not send the report. Please try again later.";
  } finally {
    button.disabled = false;
  }
});
