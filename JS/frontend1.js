//TECNOLOGIAS
const radios = document.querySelectorAll("#tecnologias input[type='radio']");

if (radios.length > 0) {
  let actual = Array.from(radios).findIndex((radio) => radio.checked);
  if (actual === -1) actual = 0;

  setInterval(() => {
    actual = (actual + 1) % radios.length;
    radios[actual].checked = true;
  }, 3000);

  radios.forEach((radio, posicion) => {
    radio.addEventListener("change", () => {
      actual = posicion;
    });
  });
}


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