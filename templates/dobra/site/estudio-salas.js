import { createPhotoFade } from '../../fidelidade-assets/gallery-motion.js';

const additionalPhotos = {
  aparelhos: [
    { src: 'assets/materiais.webp', alt: 'Detalhe do estofamento e das alças de um reformer junto à janela' },
    { src: 'assets/aula-aparelhos.webp', alt: 'Aluna usa o reformer com orientação de uma instrutora' },
  ],
  solo: [
    { src: 'assets/solo.webp', alt: 'Grupo pratica mobilidade sobre colchonetes na sala de solo' },
    { src: 'assets/oferta-pilates-solo.webp', alt: 'Aluna faz um exercício lateral no colchonete' },
  ],
};

const gallery = document.querySelector('#studio-room-gallery');
const title = gallery.querySelector('h2');
const image = gallery.querySelector('.studio-gallery-photo');
const thumbnails = gallery.querySelector('.studio-gallery-thumbs');
const counter = gallery.querySelector('.studio-gallery-count');
const fadePhoto = createPhotoFade();
let photos = [];
let current = 0;

function showPhoto(index, instant = false) {
  current = (index + photos.length) % photos.length;
  const { src, alt } = photos[current];
  fadePhoto(image, src, () => {
    image.src = src;
    image.alt = alt;
    counter.textContent = `Foto ${current + 1} de ${photos.length}`;
    Array.from(thumbnails.children).forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }, instant);
}

for (const opener of document.querySelectorAll('[data-studio-room]')) {
  opener.addEventListener('click', () => {
    const cover = opener.querySelector('img');
    title.textContent = opener.querySelector('.studio-room-caption').textContent;
    photos = [{ src: cover.src, alt: cover.alt }, ...additionalPhotos[opener.dataset.studioRoom]];
    thumbnails.replaceChildren(...photos.map(({ src, alt }, index) => {
      const button = document.createElement('button');
      const thumbnail = document.createElement('img');
      button.type = 'button';
      button.setAttribute('aria-label', `Foto ${index + 1}: ${alt}`);
      thumbnail.src = src;
      thumbnail.alt = '';
      button.append(thumbnail);
      button.addEventListener('click', () => showPhoto(index));
      return button;
    }));
    showPhoto(0, true);
    gallery.showModal();
  });
}

gallery.querySelector('[data-room-previous]').addEventListener('click', () => showPhoto(current - 1));
gallery.querySelector('[data-room-next]').addEventListener('click', () => showPhoto(current + 1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
