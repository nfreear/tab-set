const { customElements, HTMLElement } = window;

/**
 * Custom element using the new `focusgroup` attribute and ARIA to implement a set of tabs and tabpanels.
 *
 * @customElement tab-set
 * @see https://codepen.io/editor/nfreear/pen/01a21793-2323-7dc9-b5c5-2ac965211e78
 */
export default class TabSetElement extends HTMLElement {
  #prefix = 'myTabSet';

  get #focusGroup () { return this.querySelector('[focusgroup *= tablist]'); }
  get #fgStart () { return this.#focusGroup.querySelector('[focusgroupstart]'); }
  get #tabs () { return this.#focusGroup.querySelectorAll('button'); }
  get #tabPanels () { return this.querySelectorAll('[role = tabpanel]'); }

  #expectations () {
    console.assert(this.#focusGroup, 'Missing focusgroup attribute');
    console.assert(this.#fgStart, 'Missing focusgroupstart attribute');
    console.assert(this.#tabs.length > 1, 'Expecting at least two tabs');
    console.assert(this.#tabPanels.length === this.#tabs.length, 'Expecting the number of tabpanels and tabs to match.');
  }

  constructor () {
    super();
    this.#expectations();
    this.#initialize();
    this.#reset();
    this.#initialShow();
    this.#focusGroup.addEventListener('click', (ev) => this.#onClick(ev));
    console.debug('tab-set:', [this]);
  }

  #initialize () {
    this.#tabs.forEach((tab, idx) => {
      const panelID = `${this.#prefix}-panel-${idx}`;
      const tabID = `${this.#prefix}-tab-${idx}`;
      const tabPanel = this.#tabPanels[idx];

      tab.id = tabID;
      tabPanel.id = panelID;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panelID);
      tabPanel.setAttribute('aria-labelledby', tabID);
      tabPanel.setAttribute('tabindex', '0');
      tab.dataset.idx = idx;
      // tabPanel.dataset.idx = idx;
    });
  }

  #initialShow () {
    const tabPanel = this.#elToControlledEl(this.#fgStart);
    tabPanel.dataset.active = true;
  }

  #reset () {
    this.#tabs.forEach((tab) => { tab.setAttribute('aria-selected', 'false'); });
    this.#tabPanels.forEach((tp) => { tp.dataset.active = false; });
  }

  #resetFocusGroupStart () {
    this.#tabs.forEach((tab) => { tab.removeAttribute('focusgroupstart'); });
  }

  #onClick (event) {
    const { target } = event;
    const controlledElem = this.#elToControlledEl(target);
    if (controlledElem) {
      this.#reset();
      this.#resetFocusGroupStart();
      controlledElem.dataset.active = true;
      target.setAttribute('aria-selected', 'true');
      target.setAttribute('focusgroupstart', '');
    }
    console.debug('click', target.dataset.idx, event);
  }

  #elToControlledEl (elem) {
    const ID = elem.getAttribute('aria-controls');
    console.assert(ID, 'Missing ID');
    const elem2 = this.querySelector(`#${ID}`); // this.getElementById(ID);
    console.assert(elem2, 'Missing controlled element');
    return elem2;
  }
}

if (import.meta.url.includes('define')) {
  const params = new URLSearchParams(import.meta.url);
  customElements.define(params.get('define') || 'tab-set', TabSetElement);
}
