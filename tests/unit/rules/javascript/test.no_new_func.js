import { VALIDATION_WARNING } from 'const';
import JavaScriptScanner from 'scanners/javascript';
import { DANGEROUS_EVAL } from 'messages';

import { runJsScanner } from '../../helpers';

// These rules were mostly copied and adapted from
// https://github.com/eslint/eslint/blob/master/tests/lib/rules/no-new-func.js
// Please make sure to keep them up-to-date and report upstream errors.
describe('no_new_func', () => {
  const validCodes = [
    'var a = new _function("b", "c", "return b+c");',
    'var a = _function("b", "c", "return b+c");',
    // Known harmless string, used by libraries to get the global object.
    'var a = Function("return this")();',
    "var a = Function('return this')();",
    'var a = new Function("return this")();',
  ];

  validCodes.forEach((code) => {
    it(`should allow the use of new func eval: ${code}`, async () => {
      const jsScanner = new JavaScriptScanner(code, 'badcode.js');

      const { linterMessages } = await runJsScanner(jsScanner);
      expect(linterMessages.length).toEqual(0);
    });
  });

  const invalidCodes = [
    {
      code: 'var a = new Function("b", "c", "return b+c");',
      message: ['The Function constructor is eval.'],
      description: [DANGEROUS_EVAL.description],
    },
    {
      code: 'var a = Function("b", "c", "return b+c");',
      message: ['The Function constructor is eval.'],
      description: [DANGEROUS_EVAL.description],
    },
    ...[
      // Any other string is still reported.
      'var a = Function("return this.b")();',
      'var a = Function("b", "return this")();',
      'var a = Function("return " + "this")();',
      'var a = Function(b)();',
      'var a = Function()();',
      'var a = Function.call(null, "return this")();',
    ].map((code) => ({
      code,
      message: ['The Function constructor is eval.'],
      description: [DANGEROUS_EVAL.description],
    })),
  ];

  invalidCodes.forEach((code) => {
    it(`should not allow the use new func eval: ${code.code}`, async () => {
      const jsScanner = new JavaScriptScanner(code.code, 'badcode.js');

      const { linterMessages } = await runJsScanner(jsScanner);
      linterMessages.sort();

      expect(linterMessages.length).toEqual(code.message.length);

      code.message.forEach((expectedMessage, idx) => {
        expect(linterMessages[idx].code).toEqual(DANGEROUS_EVAL.code);
        expect(linterMessages[idx].message).toEqual(expectedMessage);
        expect(linterMessages[idx].type).toEqual(VALIDATION_WARNING);
      });

      code.description.forEach((expectedDescription, idx) => {
        expect(linterMessages[idx].description).toEqual(expectedDescription);
      });
    });
  });
});
