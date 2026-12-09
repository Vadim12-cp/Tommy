(() => {
    const init = () => {
        const root = document.querySelector("[data-calc-widget]") || document.querySelector("#calculator");
        if (!root) return;

        const form = root.querySelector("form");
        const durationBtns = Array.from(root.querySelectorAll(".duration-btn"));
        const stepBtns = Array.from(root.querySelectorAll(".step-btn"));
        const range = root.querySelector("#calc-range");
        const countEl = root.querySelector("#calc-lessons-val");
        const tariffItems = Array.from(root.querySelectorAll(".tariff-item"));
        const tariffRadios = Array.from(root.querySelectorAll('input[name="tariff"]'));
        const totalEl = root.querySelector("#calc-price-total");
        const unitEl = root.querySelector("#calc-price-unit");
        const formulaEl = root.querySelector("#calc-price-formula");
        const feedbackEl = root.querySelector("#calc-feedback");

        const PRICES = { 45: 1100, 60: 1400, 90: 1900 };
        const TARIFFS = {
            profitable: { name: "Выгодный", coef: 1.0 },
            comfortable: { name: "Комфортный", coef: 1.35 },
            intensive: { name: "Усиленный", coef: 1.8 },
        };

        let duration = 60;
        let lessons = range ? Number(range.value) || 8 : 8;

        const fmtNum = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        const fmtRub = (n) => `${fmtNum(n)} ₽`;

        const clamp = (val) => {
            const min = range ? Number(range.min) || 1 : 1;
            const max = range ? Number(range.max) || 24 : 24;
            const num = Math.round(Number(val));
            if (!Number.isFinite(num)) return 8;
            return Math.min(max, Math.max(min, num));
        };

        const pulseEl = (el, className) => {
            if (!el) return;
            el.classList.remove(className);
            void el.offsetWidth;
            el.classList.add(className);
            window.setTimeout(() => el.classList.remove(className), 240);
        };

        const getTariff = () => {
            const checked = tariffRadios.find((r) => r.checked);
            return TARIFFS[checked?.value] || TARIFFS.comfortable;
        };

        const render = ({ animate = false } = {}) => {
            lessons = clamp(lessons);
            if (range) range.value = String(lessons);
            if (countEl) countEl.textContent = String(lessons);

            durationBtns.forEach((btn) => {
                const active = Number(btn.dataset.duration) === duration;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });

            const checkedRadio = tariffRadios.find((r) => r.checked);
            const selectedVal = checkedRadio ? checkedRadio.value : "comfortable";
            tariffItems.forEach((item) => {
                const input = item.querySelector('input[name="tariff"]');
                item.classList.toggle("is-selected", input?.value === selectedVal);
            });

            const base = PRICES[duration] ?? PRICES[60];
            const tariff = getTariff();
            const perLesson = Math.round(base * tariff.coef);
            const total = Math.round(base * lessons * tariff.coef);

            if (totalEl) totalEl.textContent = fmtRub(total);
            if (unitEl) unitEl.textContent = `${fmtRub(perLesson)} за занятие`;
            if (formulaEl) formulaEl.textContent = `${base} × ${lessons} × ${tariff.coef}`;

            if (animate) {
                pulseEl(totalEl, "is-updated");
                pulseEl(countEl, "is-bumping");
            }

            return { duration, lessons, tariff, perLesson, total };
        };

        durationBtns.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                const val = Number(btn.dataset.duration);
                if (PRICES[val]) {
                    duration = val;
                    render({ animate: true });
                }
            });
        });

        stepBtns.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                const delta = Number(btn.dataset.step) || 0;
                lessons = clamp(lessons + delta);
                render({ animate: true });
            });
        });

        if (range) {
            range.addEventListener("input", () => {
                lessons = clamp(range.value);
                render({ animate: true });
            });
        }

        tariffRadios.forEach((radio) => {
            radio.addEventListener("change", () => render({ animate: true }));
        });

        tariffItems.forEach((item) => {
            item.addEventListener("click", () => {
                const radio = item.querySelector('input[name="tariff"]');
                if (radio && !radio.checked) {
                    radio.checked = true;
                    radio.dispatchEvent(new Event("change", { bubbles: true }));
                } else {
                    render({ animate: true });
                }
            });
        });

        const submitAction = (e) => {
            if (e) e.preventDefault();
            const res = render({ animate: true });
            if (feedbackEl) {
                feedbackEl.textContent =
                    `Выбрано: ${res.duration} мин, ${res.lessons} зан., «${res.tariff.name}» — ${fmtRub(res.total)}.`;
            }
        };

        if (form) form.addEventListener("submit", submitAction);
        const ctaBtn = root.querySelector(".result-cta");
        if (ctaBtn) ctaBtn.addEventListener("click", submitAction);

        render({ animate: false });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();