(function registerDomTesting(global) {
  const registry =
    (global.__SP_DEVELOPMENT_ENVIRONMENT_TEST_HELPERS__ ||=
      {});

  registry['dom-testing'] = function createDomTesting(context) {
    const DEFAULT_TIMEOUT = 4000;
    const log = context?.log || (() => undefined);
    function getDefaultContainer() {
      if (typeof document === 'undefined') {
        return null;
      }

      const preview = document.querySelector(
        'iframe[title="Output"], iframe[title="Web Preview"]',
      );

      return (
        preview?.contentDocument?.documentElement ||
        document.documentElement
      );
    }

    function getContainer(options) {
      return options.container || getDefaultContainer();
    }

    function flushMicrotasks() {
      return new Promise((resolve) => setTimeout(resolve, 0));
    }

    function schedule(check) {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(check);
        return;
      }

      setTimeout(check, 16);
    }

    function toRegExp(text, exact = true) {
      if (text instanceof RegExp) {
        return text;
      }

      return exact
        ? new RegExp(`^${text}$`)
        : new RegExp(text, 'i');
    }

    function queryByText(text, options = {}) {
      const currentContainer = getContainer(options);

      if (!currentContainer) {
        return null;
      }

      const regex = toRegExp(text, options.exact ?? true);
      const elements = Array.from(
        currentContainer.querySelectorAll('*'),
      ).filter((element) =>
        regex.test(element.textContent || ''),
      );

      for (let index = elements.length - 1; index >= 0; index -= 1) {
        const element = elements[index];
        const hasMatchingChild = Array.from(
          element.children,
        ).some((child) =>
          regex.test(child.textContent || ''),
        );

        if (!hasMatchingChild) {
          return element;
        }
      }

      return null;
    }

    function queryAllByText(text, options = {}) {
      const currentContainer = getContainer(options);

      if (!currentContainer) {
        return [];
      }

      const regex = toRegExp(text, options.exact ?? true);

      return Array.from(
        currentContainer.querySelectorAll('*'),
      ).filter((element) =>
        regex.test(element.textContent || ''),
      );
    }

    function queryBySelector(selector, options = {}) {
      const currentContainer = getContainer(options);

      return currentContainer
        ? currentContainer.querySelector(selector)
        : null;
    }

    function queryAllBySelector(selector, options = {}) {
      const currentContainer = getContainer(options);

      return currentContainer
        ? Array.from(currentContainer.querySelectorAll(selector))
        : [];
    }

    function queryByLabelText(labelText, options = {}) {
      const currentContainer = getContainer(options);

      if (!currentContainer) {
        return null;
      }

      const label = Array.from(
        currentContainer.querySelectorAll('label'),
      ).find(
        (element) =>
          element.textContent &&
          element.textContent.trim() === labelText.trim(),
      );

      if (!label) {
        return null;
      }

      const forId = label.getAttribute('for');

      if (forId) {
        return currentContainer.querySelector(`#${forId}`);
      }

      return label.querySelector('input,textarea,select,[role]');
    }

    function getBy(query, errorMessage) {
      const element = query();

      if (!element) {
        throw new Error(errorMessage);
      }

      return element;
    }

    function getAllBy(query, errorMessage) {
      const elements = query();

      if (elements.length === 0) {
        throw new Error(errorMessage);
      }

      return elements;
    }

    async function findBy(
      query,
      errorMessage,
      description,
      timeout = DEFAULT_TIMEOUT,
    ) {
      await flushMicrotasks();
      const startedAt = Date.now();
      log(`Finding ${description}…`);

      return new Promise((resolve, reject) => {
        const check = () => {
          const element = query();

          if (element) {
            log(`[✓] ${description} found`);
            resolve(element);
            return;
          }

          if (Date.now() - startedAt >= timeout) {
            log(
              `[×] ${description} not found after ${Math.round((Date.now() - startedAt) / 100) / 10} seconds`,
            );
            reject(new Error(errorMessage));
            return;
          }

          schedule(check);
        };

        check();
      });
    }

    async function findAllBy(
      query,
      errorMessage,
      description,
      timeout = DEFAULT_TIMEOUT,
    ) {
      await flushMicrotasks();
      const startedAt = Date.now();
      log(`Finding ${description}…`);

      return new Promise((resolve, reject) => {
        const check = () => {
          const elements = query();

          if (elements.length > 0) {
            log(`[✓] ${description} found`);
            resolve(elements);
            return;
          }

          if (Date.now() - startedAt >= timeout) {
            log(
              `[×] ${description} not found after ${Math.round((Date.now() - startedAt) / 100) / 10} seconds`,
            );
            reject(new Error(errorMessage));
            return;
          }

          schedule(check);
        };

        check();
      });
    }

    return {
      cleanup: () => undefined,
      exports: {
        get container() {
          return getDefaultContainer();
        },
        flushMicrotasks,
        async click(element) {
          element.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window,
            }),
          );
          await flushMicrotasks();
        },
        async clear(element) {
          const ownerWindow =
            element.ownerDocument?.defaultView || window;
          Object.getOwnPropertyDescriptor(
            ownerWindow.HTMLInputElement.prototype,
            'value',
          )?.set?.call(element, '');
          element.dispatchEvent(
            new Event('input', { bubbles: true }),
          );
          await flushMicrotasks();
        },
        async type(element, text) {
          const ownerWindow =
            element.ownerDocument?.defaultView || window;
          let value = element.value || '';

          for (const char of text) {
            value += char;

            if (element.tagName === 'INPUT') {
              Object.getOwnPropertyDescriptor(
                ownerWindow.HTMLInputElement.prototype,
                'value',
              )?.set?.call(element, value);
            } else if (element.tagName === 'TEXTAREA') {
              Object.getOwnPropertyDescriptor(
                ownerWindow.HTMLTextAreaElement.prototype,
                'value',
              )?.set?.call(element, value);
            } else {
              throw new Error(
                `Element type ${element.tagName} is not supported`,
              );
            }

            element.dispatchEvent(
              new Event('input', { bubbles: true }),
            );
            await new Promise((resolve) =>
              setTimeout(resolve, 20),
            );
          }

          await flushMicrotasks();
        },
        async select(element, value) {
          const ownerWindow =
            element.ownerDocument?.defaultView || window;
          Object.getOwnPropertyDescriptor(
            ownerWindow.HTMLSelectElement.prototype,
            'value',
          )?.set?.call(element, value);
          element.dispatchEvent(
            new Event('change', { bubbles: true }),
          );
          await flushMicrotasks();
        },
        queryByText,
        queryAllByText,
        queryByTitle: (title, options) =>
          queryBySelector(`[title="${title}"]`, options),
        queryAllByTitle: (title, options) =>
          queryAllBySelector(`[title="${title}"]`, options),
        queryByRole: (role, options) =>
          queryBySelector(`[role="${role}"]`, options),
        queryAllByRole: (role, options) =>
          queryAllBySelector(`[role="${role}"]`, options),
        queryByLabelText,
        queryByPlaceholderText: (placeholderText, options) =>
          queryBySelector(
            `[placeholder="${placeholderText}"]`,
            options,
          ),
        queryByTestId: (testId, options) =>
          queryBySelector(
            `[data-testid="${testId}"], [data-test-id="${testId}"]`,
            options,
          ),
        queryAllByTestId: (testId, options) =>
          queryAllBySelector(
            `[data-testid="${testId}"], [data-test-id="${testId}"]`,
            options,
          ),
        getByText: (text) =>
          getBy(
            () => queryByText(text),
            `Element with text "${String(text)}" not found`,
          ),
        getAllByText: (text) =>
          getAllBy(
            () => queryAllByText(text),
            `Elements with text "${String(text)}" not found`,
          ),
        getByTitle: (title) =>
          getBy(
            () => queryBySelector(`[title="${title}"]`),
            `Element with title "${title}" not found`,
          ),
        getAllByTitle: (title) =>
          getAllBy(
            () => queryAllBySelector(`[title="${title}"]`),
            `Elements with title "${title}" not found`,
          ),
        getByRole: (role) =>
          getBy(
            () => queryBySelector(`[role="${role}"]`),
            `Element with role "${role}" not found`,
          ),
        getAllByRole: (role) =>
          getAllBy(
            () => queryAllBySelector(`[role="${role}"]`),
            `Elements with role "${role}" not found`,
          ),
        getByLabelText: (labelText) =>
          getBy(
            () => queryByLabelText(labelText),
            `Element with label text "${labelText}" not found`,
          ),
        getByPlaceholderText: (placeholderText) =>
          getBy(
            () =>
              queryBySelector(
                `[placeholder="${placeholderText}"]`,
              ),
            `Element with placeholder "${placeholderText}" not found`,
          ),
        getByTestId: (testId) =>
          getBy(
            () =>
              queryBySelector(
                `[data-testid="${testId}"], [data-test-id="${testId}"]`,
              ),
            `Element with test-id "${testId}" not found`,
          ),
        getAllByTestId: (testId) =>
          getAllBy(
            () =>
              queryAllBySelector(
                `[data-testid="${testId}"], [data-test-id="${testId}"]`,
              ),
            `Elements with test-id "${testId}" not found`,
          ),
        findByText: (text) =>
          findBy(
            () => queryByText(text),
            `Element with text "${String(text)}" not found`,
            `text "${String(text)}" element`,
          ),
        findAllByText: (text) =>
          findAllBy(
            () => queryAllByText(text),
            `Elements with text "${String(text)}" not found`,
            `text "${String(text)}" elements`,
          ),
        findByTitle: (title) =>
          findBy(
            () => queryBySelector(`[title="${title}"]`),
            `Element with title "${title}" not found`,
            `element with title "${title}"`,
          ),
        findByRole: (role) =>
          findBy(
            () => queryBySelector(`[role="${role}"]`),
            `Element with role "${role}" not found`,
            `element with role "${role}"`,
          ),
        findAllByRole: (role) =>
          findAllBy(
            () => queryAllBySelector(`[role="${role}"]`),
            `Elements with role "${role}" not found`,
            `elements with role "${role}"`,
          ),
        findByLabelText: (labelText) =>
          findBy(
            () => queryByLabelText(labelText),
            `Element with label text "${labelText}" not found`,
            `element with label text "${labelText}"`,
          ),
        findByPlaceholderText: (placeholderText) =>
          findBy(
            () =>
              queryBySelector(
                `[placeholder="${placeholderText}"]`,
              ),
            `Element with placeholder "${placeholderText}" not found`,
            `element with placeholder "${placeholderText}"`,
          ),
        findByTestId: (testId) =>
          findBy(
            () =>
              queryBySelector(
                `[data-testid="${testId}"], [data-test-id="${testId}"]`,
              ),
            `Element with test-id "${testId}" not found`,
            `element with test-id "${testId}"`,
          ),
        findAllByTestId: (testId) =>
          findAllBy(
            () =>
              queryAllBySelector(
                `[data-testid="${testId}"], [data-test-id="${testId}"]`,
              ),
            `Elements with test-id "${testId}" not found`,
            `elements with test-id "${testId}"`,
          ),
      },
    };
  };
})(globalThis);
