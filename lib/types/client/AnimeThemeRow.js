import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Custom theme settings row registered into the General section item slot:
 * a master switch that expands the tuning surface, ready-made tint presets,
 * one tintable region per main-frame area (sidebar / chat / input), each with
 * a color picker, a translucency slider, and a brightness slider, plus the
 * global panel depth slider and a reset button. Selection reads the mirrored
 * durable section; every action writes the section.
 */
import clsx from 'clsx';
import { THEME_PRESETS } from "./theme-presets.js";
import css from './AnimeThemeRow.module.css';
/** Region rows in display order. */
const REGION_ROWS = [
    { titleKey: 'region.sidebar', colorField: 'sidebarColor', alphaField: 'sidebarAlpha', brightnessField: 'sidebarBrightness' },
    { titleKey: 'region.chat', colorField: 'chatColor', alphaField: 'chatAlpha', brightnessField: 'chatBrightness' },
    { titleKey: 'region.input', colorField: 'inputColor', alphaField: 'inputAlpha', brightnessField: 'inputBrightness' },
];
/** Translucency slider bounds (percent). */
const ALPHA_MIN = 0;
const ALPHA_MAX = 100;
/** Brightness slider bounds (percent of the picked color). */
const BRIGHTNESS_MIN = 80;
const BRIGHTNESS_MAX = 130;
/**
 * Render the custom theme row. The tuning surface expands only while the
 * master switch is on; off shows the title + switch alone.
 * @param props - composed slot props.
 * @returns the row element tree.
 */
export function AnimeThemeRow({ t, useStore, setField, applyPreset, reset, }) {
    const { section } = useStore(state => state);
    return (_jsxs("div", { className: css.group, children: [_jsxs("div", { className: css.head, children: [_jsx("div", { className: css.title, children: t('settings.title') }), _jsxs("label", { className: css.enable, children: [_jsx("input", { type: "checkbox", checked: section.enabled, onChange: (event) => { setField('enabled', event.target.checked); } }), t('row.enabled')] })] }), !section.enabled && _jsx("div", { className: css.hint, children: t('row.hint') }), section.enabled && (_jsxs(_Fragment, { children: [_jsxs("div", { className: css.presetRow, children: [_jsx("div", { className: css.presetLabel, children: t('row.presets') }), THEME_PRESETS.map(preset => (_jsx("button", { type: "button", className: css.presetPill, onClick: () => { applyPreset(preset); }, children: t(preset.labelKey) }, preset.id)))] }), REGION_ROWS.map(row => (_jsxs("div", { className: css.region, children: [_jsxs("div", { className: css.regionHead, children: [_jsx("div", { className: css.regionTitle, children: t(row.titleKey) }), _jsx("input", { type: "color", className: css.colorInput, value: section[row.colorField], onChange: (event) => { setField(row.colorField, event.target.value); }, "aria-label": t(row.titleKey) })] }), _jsxs("div", { className: css.sliderRow, children: [_jsx("div", { className: css.sliderLabel, children: t('row.transparency') }), _jsx("input", { type: "range", min: ALPHA_MIN, max: ALPHA_MAX, step: 1, value: section[row.alphaField], onChange: (event) => { setField(row.alphaField, Number(event.target.value)); } }), _jsx("div", { className: css.sliderValue, children: String(section[row.alphaField]) })] }), _jsxs("div", { className: css.sliderRow, children: [_jsx("div", { className: css.sliderLabel, children: t('row.brightness') }), _jsx("input", { type: "range", min: BRIGHTNESS_MIN, max: BRIGHTNESS_MAX, step: 1, value: section[row.brightnessField], onChange: (event) => { setField(row.brightnessField, Number(event.target.value)); } }), _jsx("div", { className: css.sliderValue, children: String(section[row.brightnessField]) })] })] }, row.colorField))), _jsxs("div", { className: css.sliderRow, children: [_jsx("div", { className: css.sliderLabel, children: t('row.tintDepth') }), _jsx("input", { type: "range", min: 0, max: 100, step: 1, value: section.tintDepth, onChange: (event) => { setField('tintDepth', Number(event.target.value)); } }), _jsx("div", { className: css.sliderValue, children: String(section.tintDepth) })] }), _jsxs("div", { className: css.sliderRow, children: [_jsx("div", { className: css.sliderLabel, children: t('row.depth') }), _jsx("input", { type: "range", min: 0, max: 100, step: 1, value: section.depth, onChange: (event) => { setField('depth', Number(event.target.value)); } }), _jsx("div", { className: css.sliderValue, children: String(section.depth) })] }), _jsx("button", { type: "button", className: clsx(css.resetButton), onClick: () => { reset(); }, children: t('row.reset') })] }))] }));
}
//# sourceMappingURL=AnimeThemeRow.js.map