import { _ as FAQItem } from './cf6qEDiq.js';
import {
  d as defineComponent, c as commonData, v as ref, j as h, a0 as Arrow,
  O as WrapButton, m as scopeComponent
} from './C3LIzMiL.js';

const FAQ = defineComponent({
  props: { light: Boolean, data: Array, additional: Array },
  setup(props) {
    const { getFAQs } = commonData();
    const primary = getFAQs(props.data);
    const all = getFAQs([...props.data, ...(props.additional ?? [])]);
    const showAll = ref(false);
    const activeId = ref(null);
    const open = id => {
      activeId.value = activeId.value === id ? null : id;
    };

    return () => h('section', { id: 'duvidas', class: ['faq', { light: props.light }] }, [
      h('div', { class: 'content' }, [
        h('h2', { class: 'title h1' }, 'FAQ'),
        h('div', { class: 'questions' }, [
          h('div', { class: 'list' }, (showAll.value ? all : primary).map(question =>
            h(FAQItem, {
              key: question.id,
              data: question,
              activeId: activeId.value,
              light: !props.light,
              onOpen: () => open(question.id)
            })
          )),
          h('button', {
            type: 'button',
            class: 'btn-all-answers',
            'aria-expanded': showAll.value,
            onClick: () => {
              showAll.value = !showAll.value;
              if (!props.additional?.length) activeId.value = showAll.value ? primary[0]?.id : null;
            }
          }, [h(WrapButton, { text: showAll.value ? 'Ver menos' : 'Todas as respostas' }, { icon: () => h(Arrow) })])
        ])
      ])
    ]);
  }
});

export const _ = scopeComponent(FAQ, [['__scopeId', 'data-v-8dd58f98']]);
