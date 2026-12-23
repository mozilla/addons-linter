import ESLint from 'eslint';

// Strings that are known to be harmless when passed to the `Function`
// constructor. `Function("return this")` is a common way for libraries to get
// the global object. Only add exact strings here: allowing any fixed string
// would make it easier to hide code from reviewers.
const ALLOWED_FUNCTION_BODIES = ['return this'];

const baseRule = new ESLint.Linter({ configType: 'eslintrc' })
  .getRules()
  .get('no-new-func');

const isAllowed = (node) => {
  return (
    node.callee.type === 'Identifier' &&
    node.arguments.length === 1 &&
    node.arguments[0].type === 'Literal' &&
    ALLOWED_FUNCTION_BODIES.includes(node.arguments[0].value)
  );
};

// This is the `no-new-func` rule from ESLint, except that it doesn't report
// the known harmless strings.
const rule = {
  meta: baseRule.meta,
  create(context) {
    const contextWithFilter = Object.create(context, {
      report: {
        value: (descriptor) => {
          if (!isAllowed(descriptor.node)) {
            context.report(descriptor);
          }
        },
      },
    });

    return baseRule.create(contextWithFilter);
  },
};

export default rule;
export const { create } = rule;
