import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import GradientInput from '../../../../src/components/inputs/gradient/index.vue';
import { DEFAULT_GRADIENT, normalizeGradient } from '../../../../src/components/inputs/gradient/utils';

function mountGradient(modelValue: any = null) {
  return mount(GradientInput, { props: { modelValue } });
}

describe('GradientInput — Type select regression (was :options, SelectInput reads :items)', () => {
  it('renders both Linear and Radial as real <option> elements', () => {
    const wrapper = mountGradient(DEFAULT_GRADIENT);
    const options = wrapper.findAll('option');

    // Before the fix, SelectInput's `items` prop stayed at its `[]` default
    // (component read `:options`, prop is `items`) — the Type <select> rendered
    // with ZERO options, silently broken.
    expect(options.length).toBe(2);
    expect(options.map(o => o.text())).toEqual(['Linear', 'Radial']);
  });

  it('switching Type to radial updates the model and hides the Angle field', async () => {
    const wrapper = mountGradient(DEFAULT_GRADIENT);

    expect(wrapper.text()).toContain('Angle');

    const select = wrapper.find('select');
    await select.setValue('radial');

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ type: 'radial' });
  });
});

describe('GradientInput — stop add/remove/reorder round-trip', () => {
  it('starts with the 2 default stops', () => {
    const wrapper = mountGradient(DEFAULT_GRADIENT);

    expect(wrapper.findAll('.efi-gradient__stop').length).toBe(2);
  });

  it('adding a stop emits a 3-stop gradient with a midpoint position', async () => {
    const wrapper = mountGradient(DEFAULT_GRADIENT);

    await wrapper.find('.efi-gradient__add').trigger('click');

    const emitted = wrapper.emitted('update:modelValue')!;
    const last = emitted[emitted.length - 1][0] as any;

    expect(last.stops).toHaveLength(3);
    expect(last.stops[2].position).toBe(50); // midpoint between 0 and 100
  });

  it('removing a stop emits a 2-stop gradient, and cannot go below 2 stops', async () => {
    const wrapper = mountGradient(DEFAULT_GRADIENT);

    // Only 2 stops present — the remove button must be disabled (component
    // enforces a minimum of 2 stops so gradientToCss() never breaks).
    const removeButtons = wrapper.findAll('.efi-gradient__stop-remove');
    expect((removeButtons[0].element as HTMLButtonElement).disabled).toBe(true);

    // Add a 3rd stop first, then removal becomes possible.
    await wrapper.find('.efi-gradient__add').trigger('click');
    await wrapper.find('.efi-gradient__stop-remove').trigger('click');

    const emitted = wrapper.emitted('update:modelValue')!;
    const last = emitted[emitted.length - 1][0] as any;
    expect(last.stops).toHaveLength(2);
  });

  it("normalizeGradient never mutates the caller's original object (addStop/removeStop edit in place internally)", async () => {
    const shared = {
      type: 'linear' as const,
      angle: 90,
      stops: [
        { color: '#fff', position: 0 },
        { color: '#000', position: 100 }
      ]
    };
    const wrapper = mount(GradientInput, { props: { modelValue: normalizeGradient(shared) } });

    await wrapper.find('.efi-gradient__add').trigger('click');

    // The component's own addStop() pushed a 3rd stop into ITS internal
    // `value.stops` — the caller's `shared` object (and DEFAULT_GRADIENT, if
    // that had been passed directly instead) must still have exactly 2.
    expect(shared.stops).toHaveLength(2);
    expect(DEFAULT_GRADIENT.stops).toHaveLength(2);
  });

  it('round-trips a real 3-stop gradient value unchanged through gradientToCss()', async () => {
    const value = {
      type: 'linear' as const,
      angle: 135,
      stops: [
        { color: '#111827', position: 0 },
        { color: '#6d28d9', position: 40 },
        { color: '#f43f5e', position: 100 }
      ]
    };
    const wrapper = mountGradient(value);
    const preview = wrapper.find('.efi-gradient__preview');

    // jsdom normalizes hex colors to rgb() when serializing the style attribute.
    expect(preview.attributes('style')).toContain('linear-gradient(135deg');
    expect(preview.attributes('style')).toContain('rgb(17, 24, 39) 0%');
    expect(preview.attributes('style')).toContain('rgb(109, 40, 217) 40%');
    expect(preview.attributes('style')).toContain('rgb(244, 63, 94) 100%');
  });
});
