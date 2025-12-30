document.addEventListener('DOMContentLoaded', function () {
  const boton = document.querySelector('.boton-ingresar');
  const destinoTextura = document.getElementById('textura');

  if (boton && destinoTextura) {
    boton.addEventListener('click', function (e) {
      e.preventDefault();
      destinoTextura.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function PlayAudio() {
    const audio = document.getElementById("musica1");
    if (!audio) return;
    audio.play().catch(() => {});
  }
  document.body.addEventListener("click", PlayAudio, { once: true });

  function iniciarCuentaRegresiva2() {
    const destino = new Date('2026-01-17T14:00:00').getTime();

    const cuenta = setInterval(() => {
      const ahora = new Date().getTime();
      const diferencia = destino - ahora;

      if (diferencia <= 0) {
        clearInterval(cuenta);
        const h2 = document.querySelector('#cuenta-regresiva h2');
        if (h2) h2.textContent = '¡Ya es el gran día!';
        ['dias2','horas2','minutos2','segundos2'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.textContent = '0';
        });
        return;
      }

      const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
      const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
      const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);

      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      set('dias2', dias);
      set('horas2', horas);
      set('minutos2', minutos);
      set('segundos2', segundos);
    }, 1000);
  }

  function animarRecuadroAlHacerScroll() {
    const elementos = document.querySelectorAll('.animado-scroll');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('mostrar');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    elementos.forEach(el => observer.observe(el));
  }

  function iniciarCarruselRetratos() {
    const imagenes = [
      "n1.jpeg",
      "n2.jpeg",
      "n3.jpeg",
      "n4.jpeg",
      "n5.jpeg",
      "n6.jpeg",
      "n7.jpeg",
      "n8.jpeg",
      "n9.jpeg",
      "n10.jpeg",
      "n11.jpeg",
    ];

    let indice = 0;
    const imagen = document.getElementById("imagen-carrusel");
    if (!imagen) return;

    setInterval(() => {
      indice = (indice + 1) % imagenes.length;

      imagen.classList.remove('fade-in');
      imagen.classList.add('fade-out');

      setTimeout(() => {
        imagen.src = imagenes[indice];
        imagen.classList.remove('fade-out');
        imagen.classList.add('fade-in');
      }, 300);
    }, 3000);
  }

  iniciarCuentaRegresiva2();
  animarRecuadroAlHacerScroll();
  iniciarCarruselRetratos();
});
