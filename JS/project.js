//TECNOLOGIAS
let techInterval = null;
function animationTec(activePanel) {
  if(techInterval){
    clearInterval(techInterval);
    techInterval = null;
  }

  if(!activePanel) return;

  const radios = activePanel.querySelectorAll(".stack-technologies input[type='radio']");
  if(radios.length === 0) return;

  //nombre unico de hoja
  const groupName = `stack-${activePanel.id || Math.random().toString(36).slice(2, 7)}`;
  radios.forEach((radio) => {
    radio.name = groupName;
  });

  let actual = Array.from(radios).findIndex((radio) => radio.checked);
  if(actual === -1) {
    actual = 0;
    radios[0].checked = true;
  }

  techInterval = setInterval(() => {
    actual = (actual + 1) % radios.length;
    radios[actual].checked = true;
  }, 3000);

  radios.forEach((radio, posicion) => {
    radio.onchange = () => {
      actual = posicion;
    };
  });
}

document.addEventListener("book:pageChanged", (event) => {
  animationTec(event.detail?.activePanel);
});

document.addEventListener("DOMContentLoaded", () => {
  const panelInicial = document.querySelector(".book-panel.active");
  if (panelInicial && !techInterval) {
    animationTec(panelInicial);
  }
});


//CAROUSEL
function initCarousel(root = document){
  const carousels = root.querySelectorAll(".project-carousel");

  carousels.forEach((carousel) => {
    if (carousel.dataset.carouselInit === "true") return;

    const slides = Array.from(carousel.querySelectorAll(".project-carousel__slide"));
    const previousButton = carousel.querySelector(".project-carousel__control--prev");
    const nextButton = carousel.querySelector(".project-carousel__control--next");

    if (slides.length === 0 || !previousButton || !nextButton) return;

    let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    if (activeIndex === -1) {
      activeIndex = 0;
      slides[0].classList.add("is-active");
    }
    //slide activo al arrancar
    slides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === activeIndex);
    });

    const showSlide = (nextIndex) => {
      slides[activeIndex].classList.remove("is-active");
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides[activeIndex].classList.add("is-active");
    };

    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
    
    carousel.dataset.carouselInit = true;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCarousel();
})

//hoja activa desde book
document.addEventListener("book:pageChanged", (event) => {
  initCarousel(event.detail?.activePanel || document);
});


//TERMINAL ENLACE REPOSITORIO
let repoTypeWriterTimers = [];

function terminal(container = document) {
  repoTypeWriterTimers.forEach((timer) => clearTimeout(timer));
  repoTypeWriterTimers = [];

  const enlaces = Array.from(container.querySelectorAll(".repo-link, #enlace"));
  const btnCopiar = container.querySelector(".copy-toggle, .copy_toggle, #btnCopiar");
  if (enlaces.length === 0) return;

  enlaces.forEach((url) => {
    const href = (url.getAttribute("href") || "").trim();
    if (!href) return;

    url.textContent = "";
    let i = 0;

    function write() {
      if (i < href.length) {
        url.textContent += href.charAt(i);
        i++;
        const timer = setTimeout(write, 60);
        repoTypeWriterTimers.push(timer);
      }
    }

    write();
  });

  if (btnCopiar && !btnCopiar.dataset.copyBound) {
    btnCopiar.dataset.copyBound = "true";
    btnCopiar.addEventListener("click", async () => {
      const currentEnlaces = Array.from(container.querySelectorAll(".repo-link, #enlace"));
      const comandos = currentEnlaces
        .map((el) => (el.getAttribute("href") || "").trim())
        .filter(Boolean)
        .map((href) => `git clone ${href}`)
        .join("\n");

      if (!comandos) return;

      try {
        await navigator.clipboard.writeText(comandos);
        btnCopiar.title = "Comando copiado";
      } catch (error) {
        console.error("No se pudo copiar el comando del repositorio", error);
        btnCopiar.title = "No se pudo copiar el comando";
      }
    });
  }
}

document.addEventListener("book:pageChanged", (event) => {
  terminal(event.detail?.activePanel || document);
});

document.addEventListener("DOMContentLoaded", () => {
  const panelInicial = document.querySelector(".book-panel.active") || document;
  terminal(panelInicial);
});

//FEEDBACK
const MAX_FILE_SIZE_MB = 10;

function initFeedbackForms(root = document) {
  const forms = root.querySelectorAll("form.form-feedback, form.container_chat_bot, #form-feedback");

  forms.forEach((form) => {
    if (form.dataset.feedbackBound === "true") return;

    const btnClip = form.querySelector(".btn-clip, #btn-clip");
    const btnLink = form.querySelector(".btn-link, #btn-link");
    const btnRating = form.querySelector(".btn-rating, #btn-rating");
    const inputFile = form.querySelector(".input-file, #input-file");
    const fileName = form.querySelector(".file-name, #file-name");
    const linkPanel = form.querySelector(".link-panel, #link-panel");
    const ratingPanel = form.querySelector(".rating-panel, #rating-panel");
    const stars = ratingPanel ? ratingPanel.querySelectorAll(".star") : [];
    const score = form.querySelector(".score, #score");
    const statusMessage = form.querySelector(".status-message, #status-message");
    const btnSubmit = form.querySelector(".btn-submit");

    if (!btnSubmit || !statusMessage) return;

    let statusTimer = null;

    function setStatus(message, state = "") {
      statusMessage.textContent = message;
      statusMessage.className = "status-message";

      if (state) {
        statusMessage.classList.add("is-" + state);
      }
    }

    if (btnClip && inputFile) {
      btnClip.addEventListener("click", () => {
        inputFile.click();
      });

      inputFile.addEventListener("change", () => {
        const file = inputFile.files[0];

        if (file && file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
          alert(`The file is too large (maximum ${MAX_FILE_SIZE_MB}MB)`);
          inputFile.value = "";
          if (fileName) fileName.textContent = "";
          return;
        }

        if (fileName) {
          fileName.textContent = file ? `📎${file.name}` : "";
        }
      });
    }

    if (btnLink && linkPanel) {
      btnLink.addEventListener("click", () => {
        linkPanel.classList.toggle("visible");
        btnLink.classList.toggle("activo");
        if (ratingPanel) ratingPanel.classList.remove("visible");
        if (btnRating) btnRating.classList.remove("activo");
      });
    }

    if (btnRating && ratingPanel) {
      btnRating.addEventListener("click", () => {
        ratingPanel.classList.toggle("visible");
        btnRating.classList.toggle("activo");
        if (linkPanel) linkPanel.classList.remove("visible");
        if (btnLink) btnLink.classList.remove("activo");
      });
    }

    stars.forEach((star) => {
      star.addEventListener("click", () => {
        const rating = star.dataset.valor;
        if (score) {
          score.value = rating;
          score.disabled = false;
        }

        stars.forEach((item) => {
          item.classList.toggle("activa", Number(item.dataset.valor) <= Number(rating));
        });
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (statusTimer) {
        clearTimeout(statusTimer);
        statusTimer = null;
      }

      btnSubmit.disabled = true;
      setStatus("Sending...", "sending");

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
        });

        if (response.ok) {
          setStatus("Gracias por tu feedback!", "success");
          form.reset();
          if (fileName) fileName.textContent = "";
          if (linkPanel) linkPanel.classList.remove("visible");
          if (btnLink) btnLink.classList.remove("activo");
          if (ratingPanel) ratingPanel.classList.remove("visible");
          if (btnRating) btnRating.classList.remove("activo");
          stars.forEach((item) => item.classList.remove("activa"));
          if (score) {
            score.value = "";
            score.disabled = true;
          }
        } else {
          setStatus("No se pudo enviar, inténtalo de nuevo", "error");
        }
      } catch (error) {
        setStatus("Error de conexión. Inténtelo de nuevo", "error");
      }

      btnSubmit.disabled = false;

      statusTimer = setTimeout(() => {
        setStatus("");
      }, 5000);
    });

    form.dataset.feedbackBound = "true";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initFeedbackForms();
});

document.addEventListener("book:pageChanged", (event) => {
  initFeedbackForms(event.detail?.activePanel || document);
});
