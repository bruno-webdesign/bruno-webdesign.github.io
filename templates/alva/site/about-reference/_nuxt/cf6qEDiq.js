import { d as defineComponent, j as h, m as scopeComponent } from './C3LIzMiL.js';

const FAQItem = defineComponent({
  props: { data: Object, activeId: Number, light: Boolean },
  emits: ['open'],
  setup(props, { emit }) {
    return () => {
      const expanded = props.data.id === props.activeId;
      const answerId = 'resposta-' + props.data.id;
      const toggle = () => emit('open', props.data.id);

      return h('div', {
        class: ['accordion-item', { active: expanded, light: props.light }],
        onClick: toggle
      }, [
        h('div', { class: 'accordion-title' }, [
          h('span', { class: 'p2' }, props.data.question),
          h('button', {
            type: 'button',
            class: 'btn-toggle',
            'aria-label': props.data.question,
            'aria-expanded': expanded,
            'aria-controls': answerId
          }, [h('span', { class: 'icon-wrap', 'aria-hidden': 'true' })])
        ]),
        h('div', { class: 'hide-block', id: answerId, 'aria-hidden': !expanded }, [
          h('div', { class: 'description p3', innerHTML: props.data.answer })
        ])
      ]);
    };
  }
});

export const _ = scopeComponent(FAQItem, [['__scopeId', 'data-v-f3994481']]);
