import { describe, expect, expectTypeOf, test } from 'vitest'
import { page } from 'vitest/browser'
import { defineComponent, h } from 'vue'
import type { FunctionalComponent } from 'vue'
import { render } from 'vitest-browser-vue'

const MultiPropComponent = defineComponent({
  props: {
    first: {
      type: String,
      required: true,
    },
    second: {
      type: Number,
      default: 0,
    },
    third: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    return () => h('div', `${props.first}-${props.second}-${props.third}`)
  },
})

const FunctionalMultiProp: FunctionalComponent<{ label: string; count?: number }> = (props) => {
  return h('span', `${props.label}:${props.count ?? 0}`)
}

describe('rerender prop types', () => {
  test('allows rerendering with component props omitted from initial render', async () => {
    const screen = await render(MultiPropComponent, {
      props: {
        first: 'hello',
      },
    })

    await expect.element(screen.getByText('hello-0-false')).toBeVisible()

    // Props not passed to initial render must still be accepted by rerender
    await screen.rerender({ second: 42 })
    await expect.element(screen.getByText('hello-42-false')).toBeVisible()

    await screen.rerender({ first: 'world', third: true })
    await expect.element(screen.getByText('world-42-true')).toBeVisible()

    expectTypeOf(screen.rerender).toBeCallableWith({ second: 42 })
    expectTypeOf(screen.rerender).toBeCallableWith({ first: 'world', third: true })
  })

  test('allows rerendering via page.render with props omitted from initial render', async () => {
    const screen = await page.render(MultiPropComponent, {
      props: {
        first: 'via-page',
      },
    })

    await expect.element(screen.getByText('via-page-0-false')).toBeVisible()

    await screen.rerender({ second: 99, third: true })
    await expect.element(screen.getByText('via-page-99-true')).toBeVisible()
  })

  test('allows rerendering functional component with optional props omitted from initial render', async () => {
    const screen = await render(FunctionalMultiProp, {
      props: {
        label: 'items',
      },
    })

    await expect.element(screen.getByText('items:0')).toBeVisible()

    await screen.rerender({ count: 7 })
    await expect.element(screen.getByText('items:7')).toBeVisible()
  })

  test('still rejects unknown props in rerender', async () => {
    const screen = await render(MultiPropComponent, {
      props: {
        first: 'check',
      },
    })

    // @ts-expect-error unknown prop should not be allowed
    await screen.rerender({ nonExistent: 123 })
  })
})
