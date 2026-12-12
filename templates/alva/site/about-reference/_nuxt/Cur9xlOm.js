import {
  d as defineComponent,
  c as useCommonData,
  a3 as reactive,
  v as ref,
  j as h,
  m as scopeComponent,
  D as Parallax,
  a4 as ChooseLocation,
  a5 as Input,
  a6 as TextArea,
  a0 as Arrow,
  a7 as SubmitButton
} from './C3LIzMiL.js';

const ContactForm = defineComponent({
  props: {
    bgImage: [String, Object],
    text: String,
    light: Boolean
  },

  setup(props) {
    const { locations } = useCommonData();
    const fields = reactive({
      name: '',
      phone: '',
      message: '',
      location: { title: locations[0].title, emailTo: locations[0].emailTo }
    });
    const errors = reactive({ name: { status: false }, phone: { status: false } });
    const feedback = ref('');

    function update(field, value) {
      fields[field] = value;
      feedback.value = '';
    }

    function submit(event) {
      event.preventDefault();
      errors.name.status = fields.name.trim().length < 2;
      errors.phone.status = !window.isAlvaAboutPhone(fields.phone);

      if (errors.name.status) {
        feedback.value = 'Informe seu nome.';
        return;
      }

      if (errors.phone.status) {
        feedback.value = 'Informe um telefone válido com DDD.';
        return;
      }

      fields.name = '';
      fields.phone = '';
      fields.message = '';
      feedback.value = 'Envio simulado. Seus dados não foram enviados.';
    }

    return () => h('section', { class: ['cta', { light: props.light }] }, [
      h(Parallax, null, {
        default: () => [
          props.text && h('h2', { class: 'title h0' }, [h('span', null, 'Vamos '), h('span', null, 'conversar')]),
          h('div', { class: 'bg' }, [
            h('img', { src: typeof props.bgImage === 'string' ? props.bgImage : props.bgImage.normal, alt: '', class: 'inner-img', loading: 'lazy' })
          ])
        ]
      }),
      h('div', { class: 'content', id: 'solicitacao' }, [
        h('h3', { class: 'form-title h4' }, [props.text || 'Solicite uma ', h('i', null, props.text ? ' hoje' : 'consulta'), '!']),
        h(ChooseLocation, {
          modelValue: fields.location,
          'onUpdate:modelValue': location => update('location', location)
        }),
        h('form', { class: 'form', onSubmit: submit }, [
          h(Input, {
            type: 'name',
            placeholder: 'Seu nome',
            error: errors.name,
            modelValue: fields.name,
            'onUpdate:modelValue': value => update('name', value)
          }),
          h(Input, {
            type: 'phone',
            placeholder: 'Telefone com DDD',
            error: errors.phone,
            modelValue: fields.phone,
            'onUpdate:modelValue': value => update('phone', window.formatAlvaAboutPhone(value))
          }),
          h(TextArea, {
            placeholder: 'Mensagem (opcional)',
            modelValue: fields.message,
            'onUpdate:modelValue': value => update('message', value)
          }),
          h('button', { type: 'submit', class: 'btn-submit', 'aria-label': 'Enviar meu contato' }, [
            h(SubmitButton, null, { default: () => h(Arrow) })
          ])
        ]),
        h('p', { class: 'contact-feedback p3', role: 'status' }, feedback.value)
      ])
    ]);
  }
});

export default scopeComponent(ContactForm, [['__scopeId', 'data-v-6896cd1e']]);
