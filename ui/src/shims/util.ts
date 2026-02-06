export const inspect = {
  custom: Symbol.for("nodejs.util.inspect.custom"),
};

const util = { inspect };
export default util;
