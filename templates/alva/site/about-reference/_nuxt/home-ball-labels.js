export const homeBalls = [
  { title: 'Escuta', text: 'desde a primeira conversa', bgColor: '#DAD5D3', textColor: '#424346' },
  { title: 'Clareza', text: 'sobre as opções', bgColor: '#5C5E6F', textColor: '#fff' },
  { title: 'Cuidado', text: 'em cada etapa', bgColor: '#DAD5D3', textColor: '#424346', desktopTextColor: '#fff' },
  { title: 'Prevenção', text: 'na rotina', bgColor: '#949AA9', textColor: '#222632' },
  { title: 'Respeito', text: 'ao seu ritmo', bgColor: '#fff', textColor: '#424346' },
  { title: 'Confiança', text: 'para decidir', bgColor: '#474958', textColor: '#fff' }
];

export function mountBallLabels(animation, container) {
  animation.addEventListener('DOMLoaded', () => {
    const namespace = 'http://www.w3.org/2000/svg';
    homeBalls.forEach((ball, index) => {
      const group = container.querySelector('[id^="alva-ball-' + index + '-"]');
      if (!group) return;
      const [, , , width, height] = group.id.split('-').map(Number);

      const label = document.createElementNS(namespace, 'text');
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', ball.desktopTextColor ?? ball.textColor);
      label.setAttribute('class', 'alva-ball-label');

      const title = document.createElementNS(namespace, 'tspan');
      title.setAttribute('x', width / 2);
      title.setAttribute('y', height / 2 - 4);
      title.textContent = ball.title;

      const description = document.createElementNS(namespace, 'tspan');
      description.setAttribute('x', width / 2);
      description.setAttribute('dy', '24');
      description.setAttribute('class', 'alva-ball-description');
      description.textContent = ball.text;

      label.append(title, description);
      group.append(label);
    });
  });
}
