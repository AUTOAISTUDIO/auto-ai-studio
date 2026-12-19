const API_URL = "https://auto-ai-backend.goldmotone.workers.dev";

const tabs = [...document.querySelectorAll(".tab")];

const file = document.querySelector("#reference");

const preview = document.querySelector("#preview");

const generateButton = document.querySelector("#generate");

let mode = "text";

tabs.forEach(tab => {

  tab.addEventListener("click", () => {

    tabs.forEach(item => item.classList.remove("active"));

    tab.classList.add("active");

    mode = tab.dataset.mode;

    document.querySelector("#uploadWrap").hidden = mode !== "image";

  });

});

file.addEventListener("change", () => {

  const selectedFile = file.files?.[0];

  if (!selectedFile) return;

  preview.src = URL.createObjectURL(selectedFile);

  preview.hidden = false;

});

generateButton.addEventListener("click", async () => {

  const prompt = document.querySelector("#prompt").value.trim();

  if (!prompt) {

    alert("Сначала опиши сцену.");

    return;

  }

  if (mode === "image" && !file.files?.length) {

    alert("Добавь изображение-референс.");

    return;

  }

  generateButton.disabled = true;

  generateButton.textContent = "Отправляем запрос...";

  try {

    const response = await fetch(`${API_URL}/generate`, {

      method: "POST",

      headers: {

        "Content-Type": "application/json"

      },

      body: JSON.stringify({

        mode: mode === "text"

          ? "text_to_video"

          : "image_to_video",

        prompt,

        aspect_ratio: document.querySelector("#ratio").value,

        duration_seconds: Number(

          document.querySelector("#duration").value

        )

      })

    });

    const data = await response.json();

    if (!response.ok || !data.success) {

      throw new Error(data.error || "Ошибка сервера");

    }

    document.querySelector("#taskSummary").textContent =

      `${data.job.mode} · ${data.job.aspect_ratio} · ${data.job.duration} сек. · ID: ${data.job.id}`;

    document.querySelector("#payload").textContent =

      JSON.stringify(data, null, 2);

    document.querySelector("#result").hidden = false;

    document.querySelector("#result").scrollIntoView({

      behavior: "smooth",

      block: "start"

    });

  } catch (error) {

    alert("Ошибка подключения: " + error.message);

  } finally {

    generateButton.disabled = false;

    generateButton.innerHTML =

      'Подготовить генерацию <span>↗</span>';

  }

});

document.querySelector("#copy").addEventListener("click", async () => {

  try {

    await navigator.clipboard.writeText(

      document.querySelector("#payload").textContent

    );

    document.querySelector("#copy").textContent = "Скопировано ✓";

  } catch {

    alert("Не удалось скопировать. Выдели текст вручную.");

  }

});

if ("serviceWorker" in navigator &&

    location.protocol.startsWith("http")) {

  navigator.serviceWorker.register("./sw.js").catch(console.error);

}
