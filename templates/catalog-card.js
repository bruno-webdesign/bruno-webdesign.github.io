import { appendTemplateAreas } from './catalog-data.js';

export function templateCover(id, plan) {
  return new URL(`model-previews/cover-${plan}-${id}.jpg`, import.meta.url);
}

export function createTemplateCard({
  id, plan, href, name, logo, areas, heading = 'h2',
  actionLabel = 'Ver detalhes', actionContext = '', opensInNewTab = false,
}) {
  const card = document.createElement('article');
  card.className = 'client-card';

  const preview = document.createElement('a');
  preview.className = 'client-preview';
  preview.href = href;
  if (opensInNewTab) {
    preview.target = '_blank';
    preview.rel = 'noopener';
  }
  preview.setAttribute('aria-label', actionLabel + ': ' + name + actionContext);

  const primary = document.createElement('img');
  primary.className = 'client-preview-primary';
  primary.src = templateCover(id, plan);
  primary.alt = '';
  primary.loading = 'lazy';
  primary.decoding = 'async';

  const alternate = document.createElement('img');
  alternate.className = 'client-preview-alternate';
  alternate.src = new URL(`model-previews/${plan}-${id}.jpg`, import.meta.url);
  alternate.alt = '';
  alternate.loading = 'lazy';
  alternate.decoding = 'async';

  const previewAction = document.createElement('span');
  previewAction.className = 'client-preview-action';
  previewAction.setAttribute('aria-hidden', 'true');
  const arrow = document.createElement('span');
  arrow.textContent = '→';
  previewAction.append(actionLabel, arrow);
  preview.append(primary, alternate, previewAction);

  const caption = document.createElement('div');
  caption.className = 'client-caption';
  const brandMark = document.createElement('span');
  brandMark.className = 'client-brand-mark';
  if (logo) {
    const brandImage = document.createElement('img');
    brandImage.src = new URL(logo, import.meta.url);
    brandImage.alt = '';
    brandImage.width = 28;
    brandImage.height = 28;
    brandImage.loading = 'lazy';
    brandMark.append(brandImage);
  }
  const captionBody = document.createElement('div');
  captionBody.className = 'client-caption-body';
  const title = document.createElement(heading);
  title.textContent = name;
  const areaList = document.createElement('ul');
  areaList.className = 'client-model-areas';
  areaList.setAttribute('role', 'list');
  areaList.setAttribute('aria-label', 'Áreas de aplicação');
  appendTemplateAreas(areaList, areas);

  captionBody.append(title, areaList);
  caption.append(brandMark, captionBody);
  card.append(preview, caption);
  return card;
}
