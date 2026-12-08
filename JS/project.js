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
const projectCarousel = document.getElementById("carouselP");

if (projectCarousel) {
  const slides = Array.from(projectCarousel.querySelectorAll(".project-carousel__slide"));
  const previousButton = projectCarousel.querySelector(".project-carousel__control--prev");
  const nextButton = projectCarousel.querySelector(".project-carousel__control--next");
  let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));

  if (slides.length > 0 && previousButton && nextButton) {
    if (activeIndex === -1) {
      activeIndex = 0;
      slides[activeIndex].classList.add("is-active");
    }

    const showSlide = (nextIndex) => {
      slides[activeIndex].classList.remove("is-active");
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides[activeIndex].classList.add("is-active");
    };

    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
  }
}


//TERMINAL ENLACE REPOSITORIO
const url = "https://github.com/gabriela-hm/Juego-Memoria.git";
const command = ` ${url}`;
const enlace = document.getElementById("enlace");
const btnCopiar = document.getElementById("btnCopiar");
let i = 0;

function write(){
  if(i < url.length) {
    enlace.textContent += url.charAt(i);
    i++;
    setTimeout(write, 60);
  }
}

enlace.href = url;
write();

btnCopiar.addEventListener("click", async function () {
  try {
    await navigator.clipboard.writeText(command);
    btnCopiar.title = "Comando copiado";
  } catch (error) {
    console.error("No se pudo copiar el comando del repositorio.", error);
    btnCopiar.title = "No se pudo copiar el comando";
  }
});


//FEEDBACK
const btnClip = document.getElementById("btn-clip");
const btnLink = document.getElementById("btn-link");
const btnRating = document.getElementById("btn-rating");
const inputFile = document.getElementById("input-file");
const fileName = document.getElementById("file-name");
const linkPanel = document.getElementById("link-panel");
const ratingPanel = document.getElementById("rating-panel");
const stars = ratingPanel.querySelectorAll(".star");
const score = document.getElementById("score");
const form = document.getElementById("form-feedback");
const statusMessage = document.getElementById("status-message");
const btnSubmit = form.querySelector(".btn-submit")

const MAX_FILE_SIZE_MB = 10;

function setStatus(message, state = "") {
  statusMessage.textContent = message;
  statusMessage.className = "status-message";

  if (state) {
    statusMessage.classList.add("is-" + state);
  }
}

btnClip.addEventListener("click", function () {
  inputFile.click();
});

inputFile.addEventListener("change", function() {
  const file = inputFile.files[0];

  if (file && file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    alert("The file is too large (maximum " + MAX_FILE_SIZE_MB + "MB)");
    inputFile.value = "";
    fileName.textContent = "";
    return;
  }

  if (file) {
    fileName.textContent = "📎" + file.name;
  } else {
    fileName.textContent = "";
  }
});

btnLink.addEventListener("click", function () {
  linkPanel.classList.toggle("visible");
  btnLink.classList.toggle("activo");
  ratingPanel.classList.remove("visible");
  btnRating.classList.remove("activo");
});

btnRating.addEventListener("click", function () {
  ratingPanel.classList.toggle("visible");
  btnRating.classList.toggle("activo");
  linkPanel.classList.remove("visible");
  btnLink.classList.remove("activo");
});

stars.forEach(function (star) {
  star.addEventListener("click", function () {
    const rating = star.dataset.valor;
    score.value = rating;
    score.disabled = false;

    stars.forEach(function (item) {
      item.classList.toggle("activa", Number(item.dataset.valor) <= Number(rating));
    });
  });
});

form.addEventListener("submit", async function (event) {
  event.preventDefault();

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
      fileName.textContent = "";
      linkPanel.classList.remove("visible");
      btnLink.classList.remove("activo");
      ratingPanel.classList.remove("visible");
      btnRating.classList.remove("activo");
      stars.forEach(function (item) {
        item.classList.remove("activa");
      });
      score.value = "";
      score.disabled = true;
    } else {
      setStatus("No se puedo enviar intentalo de nuevo", "error");
    }
  } catch (error) {
    setStatus("Error de conexión. Inténtelo de nuevo", "error");
  }

  btnSubmit.disabled = false;

  setTimeout(function () {
    setStatus("");
  }, 5000);
});
