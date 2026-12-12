import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import PageCard from '../../src/runtime/components/page/PageCard.vue'
import PageCardSimple from '../../src/runtime/components/page/PageCardSimple.vue'
import ProseCode from '../../src/runtime/components/mdc/ProseCode.vue'

const createSlotStub = (tag = 'div', className?: string) => defineComponent({
  setup(_, { slots, attrs }) {
    return () => h(tag, { ...attrs, class: [className, attrs.class] }, slots.default?.())
  },
})

const vuetifyCardStubs = {
  'v-col': createSlotStub('div', 'v-col'),
  'v-card': defineComponent({
    props: {
      to: { type: String, default: undefined },
      href: { type: String, default: undefined },
    },
    setup(props, { slots, attrs }) {
      return () => {
        const href = props.to ?? props.href
        return h(href ? 'a' : 'div', { ...attrs, href, class: ['v-card', attrs.class] }, slots.default?.())
      }
    },
  }),
  'v-card-item': createSlotStub('div', 'v-card-item'),
  'v-card-title': createSlotStub('h3', 'v-card-title'),
  'v-card-subtitle': createSlotStub('div', 'v-card-subtitle'),
  'v-card-text': createSlotStub('div', 'v-card-text'),
  'v-card-actions': createSlotStub('div', 'v-card-actions'),
  'v-btn': createSlotStub('button', 'v-btn'),
  'v-icon': defineComponent({
    props: { icon: { type: String, default: '' } },
    setup(props) {
      return () => h('span', { 'data-icon': props.icon })
    },
  }),
  'MDC': defineComponent({
    props: {
      value: { type: [String, Object], required: true },
    },
    setup(props) {
      return () => h('div', { 'data-mdc-value': String(props.value) }, String(props.value))
    },
  }),
}

describe('component test example', () => {
  it('can mount components', async () => {
    const TestComponent = defineComponent({
      setup() {
        return () => h('div', 'Hello Nuxt!')
      },
    })

    const component = await mountSuspended(TestComponent)

    expect(component.text()).toBe('Hello Nuxt!')
  })
})

describe('PageCard', () => {
  it('renders the description prop through MDC', async () => {
    const description = 'Supports **bold**, `inline code`, and [links](/docs).'
    const wrapper = await mountSuspended(PageCard, {
      props: {
        title: 'Markdown Card',
        description,
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    const subtitle = wrapper.find('.v-card-subtitle')
    expect(subtitle.exists()).toBe(true)
    const mdc = subtitle.find('[data-mdc-value]')
    expect(mdc.exists()).toBe(true)
    expect(mdc.attributes('data-mdc-value')).toBe(description)
  })

  it('prefers the description slot over the description prop', async () => {
    const wrapper = await mountSuspended(PageCard, {
      props: {
        title: 'Slot Card',
        description: 'Fallback **markdown**',
      },
      slots: {
        description: () => h('span', { class: 'custom-desc' }, 'Custom slot description'),
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    const subtitle = wrapper.find('.v-card-subtitle')
    expect(subtitle.exists()).toBe(true)
    expect(subtitle.find('.custom-desc').text()).toBe('Custom slot description')
    expect(subtitle.find('[data-mdc-value]').exists()).toBe(false)
  })

  it('omits the subtitle when neither description prop nor slot is provided', async () => {
    const wrapper = await mountSuspended(PageCard, {
      props: {
        title: 'Title Only',
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    expect(wrapper.find('.v-card-title').text()).toBe('Title Only')
    expect(wrapper.find('.v-card-subtitle').exists()).toBe(false)
  })
})

describe('PageCardSimple', () => {
  it('renders the description prop through MDC', async () => {
    const description = 'Learn how to configure **themes** and `nuxt.config.ts`.'
    const wrapper = await mountSuspended(PageCardSimple, {
      props: {
        to: '/config',
        title: 'Configuration',
        description,
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    const cardText = wrapper.find('.v-card-text')
    expect(cardText.exists()).toBe(true)
    const mdc = cardText.find('[data-mdc-value]')
    expect(mdc.exists()).toBe(true)
    expect(mdc.attributes('data-mdc-value')).toBe(description)
  })

  it('omits card text when description is empty', async () => {
    const wrapper = await mountSuspended(PageCardSimple, {
      props: {
        to: '/about',
        title: 'About',
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    expect(wrapper.find('.v-card-title').text()).toBe('About')
    expect(wrapper.find('.v-card-text').exists()).toBe(false)
  })

  it('renders a non-interactive CTA span without nesting a button inside the card link', async () => {
    const wrapper = await mountSuspended(PageCardSimple, {
      props: {
        to: '/use-cases/saas',
        title: 'SaaS',
        buttonText: 'Explore SaaS',
      },
      global: {
        stubs: vuetifyCardStubs,
      },
    })

    const card = wrapper.find('a.v-card')
    expect(card.exists()).toBe(true)
    expect(card.attributes('href')).toBe('/use-cases/saas')
    expect(card.find('button').exists()).toBe(false)
    expect(card.find('.v-btn').exists()).toBe(false)

    const cta = card.find('.v-card-actions > span')
    expect(cta.exists()).toBe(true)
    expect(cta.text()).toContain('Explore SaaS')
    expect(cta.find('[data-icon="mdi-arrow-right"]').exists()).toBe(true)
  })
})

describe('ProseCode', () => {
  it('renders inline code content with the prose-code class', async () => {
    const wrapper = await mountSuspended(ProseCode, {
      slots: {
        default: () => 'nuxt.config.ts',
      },
    })

    const code = wrapper.find('code')
    expect(code.exists()).toBe(true)
    expect(code.classes()).toContain('prose-code')
    expect(code.text()).toBe('nuxt.config.ts')
  })

  it('merges fallthrough classes and attributes from MDC', async () => {
    const wrapper = await mountSuspended(ProseCode, {
      attrs: {
        'class': 'language-ts custom-inline',
        'data-testid': 'inline-snippet',
      },
      slots: {
        default: () => 'const x = 1',
      },
    })

    const code = wrapper.find('code')
    expect(code.classes()).toContain('prose-code')
    expect(code.classes()).toContain('language-ts')
    expect(code.classes()).toContain('custom-inline')
    expect(code.attributes('data-testid')).toBe('inline-snippet')
    expect(code.text()).toBe('const x = 1')
  })
})
