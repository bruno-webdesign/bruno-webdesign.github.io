export const templateSinglePage = { file: 'pagina-unica.html', name: 'Versão de 1 página' };

export function populateTemplatePages(select, pages) {
  const groups = new Map();
  for (const page of pages) {
    const option = new Option(page.name, page.file);
    if (!page.group) {
      select.append(option);
      continue;
    }
    if (!groups.has(page.group)) {
      const group = document.createElement('optgroup');
      group.label = page.group;
      groups.set(page.group, group);
    }
    groups.get(page.group).append(option);
  }
  select.append(...groups.values());
}
