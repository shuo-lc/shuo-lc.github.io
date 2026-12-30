const viewer = document.querySelector('.viewer');
const photos = [...document.querySelectorAll('.gallery a')];
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('span');
let position = 0;
function showPhoto(index) {
  position = (index + photos.length) % photos.length;
  const source = photos[position].querySelector('img');
  photo.src = source.src;
  photo.alt = source.alt;
  caption.textContent = photos[position].nextElementSibling.textContent + ' · ' + (position + 1) + ' / ' + photos.length;
}
photos.forEach((link, i) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPhoto(i);
  viewer.showModal();
}));
viewer.querySelector('.previous').onclick = () => showPhoto(position - 1);
viewer.querySelector('.next').onclick = () => showPhoto(position + 1);
viewer.querySelector('.exit').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(position - 1);
  if (event.key === 'ArrowRight') showPhoto(position + 1);
});
