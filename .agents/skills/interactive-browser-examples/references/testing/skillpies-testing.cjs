(function registerSkillpiesTesting(global) {
  const registry =
    (global.__SP_DEVELOPMENT_ENVIRONMENT_TEST_HELPERS__ ||=
      {});

  registry['skillpies-testing'] = function createSkillpiesTesting({
    register,
  }) {
    function fail(message) {
      throw new Error(message);
    }

    const assert = {
      contains(actual, expected) {
        if (!actual.includes(expected)) {
          fail(
            `Expected ${String(actual)} to contain ${String(expected)}`,
          );
        }
      },
      equal(actual, expected) {
        if (actual !== expected) {
          fail(
            `Expected ${String(actual)} to equal ${String(expected)}`,
          );
        }
      },
      exists(actual) {
        if (actual == null) {
          fail(
            `Expected value to exist, received ${String(actual)}`,
          );
        }
      },
    };

    function expect(actual) {
      return {
        toBe(expected) {
          if (actual !== expected) {
            fail(
              `Expected ${String(actual)} to be ${String(expected)}`,
            );
          }
        },
        toContain(expected) {
          if (
            !(
              typeof actual === 'string' ||
              Array.isArray(actual)
            ) ||
            !actual.includes(expected)
          ) {
            fail(
              `Expected ${String(actual)} to contain ${String(expected)}`,
            );
          }
        },
        toEqual(expected) {
          if (
            JSON.stringify(actual) !==
            JSON.stringify(expected)
          ) {
            fail(
              `Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`,
            );
          }
        },
        toBeDefined() {
          if (typeof actual === 'undefined') {
            fail('Expected value to be defined');
          }
        },
        toBeTruthy() {
          if (!actual) {
            fail(`Expected ${String(actual)} to be truthy`);
          }
        },
        toBeFalsy() {
          if (actual) {
            fail(`Expected ${String(actual)} to be falsy`);
          }
        },
      };
    }

    return {
      exports: {
        afterAll: () => undefined,
        afterEach: () => undefined,
        assert,
        beforeAll: () => undefined,
        beforeEach: () => undefined,
        describe: (_suite, fn) => fn(),
        expect,
        it: (name, fn) => register(name, fn),
        test: (name, fn) => register(name, fn),
      },
    };
  };
})(globalThis);
