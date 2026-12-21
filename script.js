const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const socialLinks = document.querySelectorAll(".social-link");

socialLinks.forEach((link) => {
  const wrapper = document.createElement("div");
  wrapper.className = "social-item";
  link.before(wrapper);
  wrapper.appendChild(link);

  const platform = link.querySelector(".social-copy strong")?.textContent || "link";
  const copyButton = document.createElement("button");
  copyButton.className = "copy-button";
  copyButton.type = "button";
  copyButton.textContent = "⧉";
  copyButton.setAttribute("aria-label", `Copy ${platform} link`);
  copyButton.title = `Copy ${platform} link`;
  wrapper.appendChild(copyButton);

  copyButton.addEventListener("click", async () => {
    const value = link.href.startsWith("mailto:") ? link.href.slice(7) : link.href;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }

    copyButton.textContent = "✓";
    copyButton.setAttribute("aria-label", `${platform} link copied`);
    window.setTimeout(() => {
      copyButton.textContent = "⧉";
      copyButton.setAttribute("aria-label", `Copy ${platform} link`);
    }, 1400);
  });
});

const discordStats = document.getElementById("discord-stats");
if (discordStats) {
  fetch("https://discord.com/api/v10/invites/d8CJkDrURM?with_counts=true")
    .then((response) => {
      if (!response.ok) throw new Error("Discord stats unavailable");
      return response.json();
    })
    .then((invite) => {
      const total = invite.approximate_member_count;
      const online = invite.approximate_presence_count;
      if (!Number.isFinite(total) || !Number.isFinite(online)) {
        throw new Error("Discord counts unavailable");
      }
      const offline = Math.max(0, total - online);
      discordStats.textContent = `${total.toLocaleString()} members · ${online.toLocaleString()} online · ${offline.toLocaleString()} offline`;
    })
    .catch(() => {
      discordStats.textContent = "Member counts unavailable";
    });
}

const particleField = document.getElementById("particles");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (particleField && !reduceMotion.matches) {
  const colors = ["#54d9ff", "#7385ff", "#bb72ff"];
  const particleCount = 90;
  let resizeTimer;

  function createParticles() {
    particleField.replaceChildren();
    const viewportWidth = document.documentElement.clientWidth;

    for (let i = 0; i < particleCount; i += 1) {
      const particle = document.createElement("span");
      particle.className = "particle";
      particle.style.left = `${Math.random() * viewportWidth}px`;
      particle.style.setProperty("--size", `${2 + Math.random() * 3}px`);
      particle.style.setProperty("--duration", `${12 + Math.random() * 12}s`);
      particle.style.setProperty("--delay", `${-Math.random() * 24}s`);
      particle.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);
      particle.style.setProperty("--opacity", `${0.2 + Math.random() * 0.35}`);
      particle.style.setProperty("--particle-color", colors[Math.floor(Math.random() * colors.length)]);
      particleField.appendChild(particle);
    }
  }

  createParticles();
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(createParticles, 180);
  }, { passive: true });

  reduceMotion.addEventListener?.("change", (event) => {
    if (event.matches) particleField.replaceChildren();
    else createParticles();
  });
}
